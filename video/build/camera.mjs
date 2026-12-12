// In screen coordinates a camera maps u to scale*u - shift. Interpolating
// scale and shift together keeps a zoom directed at its subject. Every point
// on the path remains inside the source because 0 <= shift <= scale - 1.
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const decimal = n => String(+n.toFixed(9));

function movesFor(keys) {
  const moves = [];
  for (const { t, ms, x, y, scale } of keys) {
    const shift = v => clamp(v * scale - 0.5, 0, scale - 1);
    const to = [scale, shift(x), shift(y)];
    const prev = moves.at(-1);
    let from = [1, 0, 0];
    if (prev) {
      // If interrupted, begin at the view already reached by this instant.
      const u = prev.duration ? clamp((t - prev.t) / prev.duration, 0, 1) : 1;
      const ease = u * u * (3 - 2 * u);
      from = prev.from.map((a, i) => a + (prev.to[i] - a) * ease);
    }
    moves.push({ t, duration: ms / 1000, from, to });
  }
  return moves;
}

export function cameraFilter(keys, fps) {
  if (!keys.some(k => k.scale !== 1)) return 'null';
  const moves = movesFor(keys);
  // perspective evaluates "in" starting at 1, even across disabled frames.
  // Unlike crop or zoompan, it accepts fractional source corners and samples
  // the source directly with subpixel cubic interpolation.
  function curve(i) {
    let expr = i === 0 ? '1' : '0';
    for (const { t, duration, from, to } of moves) {
      const start = decimal(t * fps);
      const p = `clip((in-1-${start})/${decimal(duration * fps)},0,1)`;
      const value = duration && from[i] !== to[i]
        ? `${decimal(from[i])}+(${decimal(to[i] - from[i])})*${p}*${p}*(3-2*${p})`
        : decimal(to[i]);
      expr = `if(lt(in-1,${start}),${expr},${value})`;
    }
    return expr;
  }
  const [scale, left, top] = [0, 1, 2].map(curve);
  const corners = [0, 1, 2, 3].map(i =>
    `x${i}='W*(${left}+${i % 2})/${scale}':y${i}='H*(${top}+${i >> 1})/${scale}'`);
  const active = moves.flatMap(({ t, duration, from, to }, i) => {
    if (to[0] === 1 && from[0] === 1) return [];
    const end = Math.min(to[0] === 1 ? t + duration : Infinity, moves[i + 1]?.t ?? Infinity);
    return [Number.isFinite(end) ? `between(t,${decimal(t)},${decimal(end)})` : `gte(t,${decimal(t)})`];
  });
  return `perspective=sense=source:eval=frame:interpolation=cubic:${corners.join(':')}:enable='${active.join('+')}'`;
}
