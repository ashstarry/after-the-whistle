// The dusk city: recolours the open map style. Shared by every screen.
export const C = { night: '#0b1730', venue: '#56c07a', rail: '#6aa5ff', amber: '#f2a93b', ink: '#14274a' };

export function dusk(style) {
  delete style.sources.ne2_shaded;
  const keep = [];
  for (const l of style.layers) {
    const id = l.id, t = l.type, paint = l.paint || {};
    l.layout = l.layout || {};
    if (t === 'raster' || /^(boundary|poi|aeroway|airport)/.test(id) || /one_way|shield/.test(id) || id === 'road_area_pattern' || id === 'park_outline' || id === 'building') continue;
    if (t === 'background') l.paint = { 'background-color': C.night };
    else if (t === 'fill') {
      if (id === 'water') l.paint = { 'fill-color': '#070f22' };
      else if (id === 'landuse_pitch') l.paint = { 'fill-color': '#1f6a43', 'fill-opacity': 0.9 };
      else if (/^(park|landcover)/.test(id)) l.paint = { 'fill-color': '#11302a', 'fill-opacity': 0.7 };
      else l.paint = { 'fill-color': '#122447', 'fill-opacity': 0.6 };
    } else if (t === 'line') {
      let color = '#2a3f6b';
      if (/casing/.test(id)) color = C.night;
      else if (/rail/.test(id)) color = /hatching/.test(id) ? '#3d5078' : '#51648f';
      else if (/motorway|trunk_primary/.test(id)) color = '#3d5590';
      else if (/secondary_tertiary/.test(id)) color = '#34497c';
      else if (/path_pedestrian/.test(id)) color = '#42578a';
      else if (/^waterway/.test(id)) color = '#070f22';
      const next = { 'line-color': color };
      for (const k of ['line-width', 'line-dasharray', 'line-gap-width']) if (paint[k] !== undefined) next[k] = paint[k];
      l.paint = next;
    } else if (t === 'fill-extrusion') {
      const h = ['coalesce', ['get', 'render_height'], 6];
      l.paint = {
        'fill-extrusion-color': ['interpolate', ['linear'], h, 0, '#1f335c', 40, '#2c4373', 160, '#3e5892'],
        'fill-extrusion-height': h,
        'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
        'fill-extrusion-opacity': 0.95,
      };
      l.minzoom = 13;
    } else if (t === 'symbol') {
      delete l.layout['icon-image'];
      l.paint = {
        'text-color': /^highway-name/.test(id) ? '#8091b8' : /^water/.test(id) ? '#42547e' : '#c9d2e6',
        'text-halo-color': C.night, 'text-halo-width': 1.3,
      };
    }
    keep.push(l);
  }
  style.layers = keep;
  style.light = { anchor: 'viewport', color: '#ffd9a6', intensity: 0.45, position: [1.3, 215, 35] };
  return style;
}

export const SKY = { 'sky-color': '#0a1429', 'horizon-color': '#2b4170', 'fog-color': '#14274a', 'sky-horizon-blend': 0.7, 'horizon-fog-blend': 0.8, 'fog-ground-blend': 0.55 };
