import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import puppeteer from '../../tasks/_probe/a11y/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';

const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const template = new URL('./lowerthird.html', import.meta.url);

async function readMarks(clips) {
  const jobs = [];
  for (const name of (await readdir(clips)).sort()) {
    if (!name.endsWith('.json')) continue;
    try {
      const { id, marks = [] } = JSON.parse(await readFile(join(clips, name), 'utf8'));
      if (id !== name.slice(0, -5)) throw new Error('Scene id must match the filename');
      if (!Array.isArray(marks)) throw new Error('Expected an array of marks');
      marks.forEach((mark, index) => {
        if (typeof mark?.title !== 'string' || typeof mark.sub !== 'string') {
          throw new Error(`Mark ${index} needs title and sub strings`);
        }
        jobs.push({ name: `${id}-${index}.png`, mark });
      });
    } catch (error) {
      throw new Error(`${name}: ${error.message}`);
    }
  }
  return jobs;
}

async function main() {
  const { values } = parseArgs({ options: { root: { type: 'string' } } });
  const root = values.root ? resolve(values.root) : resolve(import.meta.dirname, '..');
  const jobs = await readMarks(join(root, 'clips'));
  if (!jobs.length) return console.log('No marks found in', join(root, 'clips'));

  const out = join(root, 'out', 'lt');
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    pipe: true,
    args: ['--allow-file-access-from-files', '--mute-audio'],
    defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 },
  }).catch(error => {
    throw new Error(`Cannot start headless Chrome at ${chrome}. Check the installation and sandbox permissions. ${error.message}`);
  });
  try {
    const page = await browser.newPage();
    await page.goto(template.href);
    await page.evaluate(async () => {
      for (const weight of [400, 780]) {
        const faces = await document.fonts.load(`${weight} 40px "Atkinson Next"`);
        if (!faces.length) throw new Error('Atkinson Next is missing from app/web/base.css');
      }
      await document.fonts.ready;
    });

    await mkdir(out, { recursive: true });
    for (const { name, mark } of jobs) {
      try {
        await page.evaluate(data => window.showMark(data), mark);
        const png = await page.screenshot({ type: 'png', omitBackground: true });
        const file = join(out, name);
        // Preserve mtimes for cached scene renders when the picture is unchanged.
        const previous = await readFile(file).catch(error => {
          if (error.code !== 'ENOENT') throw error;
        });
        if (!previous?.equals(png)) await writeFile(file, png);
      } catch (error) {
        throw new Error(`${name}: ${error.message}`);
      }
    }
    console.log(`Rendered ${jobs.length} lower thirds in ${out}`);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(`lowerthirds: ${error.message}`);
  process.exitCode = 1;
});
