// The warm city: late-afternoon light after rain. Recolours the open map style.
export const W = {
  cream: '#fff7e8', sand: '#f7e9d0', peach: '#ffe6c4', bay: '#a9d8de',
  cocoa: '#3a2a22', cocoaSoft: '#7a665a', line: '#e8d6b8',
  leaf: '#2f8f5b', leafSoft: '#d3ecd9', sky: '#2f74d0', skySoft: '#d8e7fb',
  plum: '#7b5cc9', plumSoft: '#e6defa', sun: '#ffc233', sunSoft: '#ffeaa6',
  persimmon: '#e2562f',
};

export function sunny(style) {
  delete style.sources.ne2_shaded;
  // Liberty normally includes this layer. Preserve the insertion point for
  // zone fills even if the cached style only supplied building footprints.
  if (!style.layers.some(l => l.id === 'building-3d')) {
    const index = style.layers.findIndex(l => l.id === 'building');
    if (index >= 0) {
      const footprint = style.layers[index];
      style.layers.splice(index + 1, 0, {
        id: 'building-3d', type: 'fill-extrusion',
        source: footprint.source, 'source-layer': footprint['source-layer'],
      });
    }
  }
  const keep = [];
  for (const l of style.layers) {
    const id = l.id, t = l.type, paint = l.paint || {};
    l.layout = l.layout || {};
    if (t === 'raster' || /^(boundary|poi|aeroway|airport)/.test(id) || /one_way|shield/.test(id) || id === 'road_area_pattern' || id === 'park_outline' || id === 'building') continue;
    if (t === 'background') l.paint = { 'background-color': W.sand };
    else if (t === 'fill') {
      if (id === 'water') l.paint = { 'fill-color': W.bay };
      else if (id === 'landuse_pitch') l.paint = { 'fill-color': '#8fcb7c' };
      else if (/^(park|landcover)/.test(id)) l.paint = { 'fill-color': '#cfe4b4', 'fill-opacity': 0.9 };
      else l.paint = { 'fill-color': '#f1dfc0', 'fill-opacity': 0.6 };
    } else if (t === 'line') {
      let color = '#fffdf8';
      if (/casing/.test(id)) color = '#e4cfab';
      else if (/rail/.test(id)) color = /hatching/.test(id) ? '#d9c8ac' : '#c4b295';
      else if (/motorway|trunk_primary/.test(id)) color = '#ffe3a8';
      else if (/path_pedestrian/.test(id)) color = '#e9d6b6';
      else if (/^waterway/.test(id)) color = W.bay;
      const next = { 'line-color': color };
      for (const k of ['line-width', 'line-dasharray', 'line-gap-width']) if (paint[k] !== undefined) next[k] = paint[k];
      l.paint = next;
    } else if (t === 'fill-extrusion') {
      const h = ['coalesce', ['get', 'render_height'], 6];
      l.paint = {
        'fill-extrusion-color': ['interpolate', ['linear'], h, 0, '#fbe9cd', 40, '#f3d5a9', 160, '#e8bb88'],
        'fill-extrusion-height': h,
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': 0.97,
      };
      l.minzoom = 13;
    } else if (t === 'symbol') {
      delete l.layout['icon-image'];
      l.paint = { 'text-color': /^water/.test(id) ? '#28555c' : W.cocoaSoft, 'text-halo-color': W.cream, 'text-halo-width': 1.4 };
    }
    keep.push(l);
  }
  style.layers = keep;
  style.light = { anchor: 'viewport', color: '#fff0d8', intensity: 0.38, position: [1.3, 215, 42] };
  return style;
}

export const SKY_WARM = { 'sky-color': '#bcdcf6', 'horizon-color': W.peach, 'fog-color': '#fff3df', 'sky-horizon-blend': 0.75, 'horizon-fog-blend': 0.8, 'fog-ground-blend': 0.5 };
