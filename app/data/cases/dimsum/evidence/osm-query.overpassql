[out:json][timeout:90];
(
  way["highway"~"^(footway|path|pedestrian|steps|service|living_street|residential|crossing|tertiary|secondary|primary|unclassified|corridor|elevator)$"](47.5958,-122.3305,47.6008,-122.3200);
  node["kerb"](47.5958,-122.3305,47.6008,-122.3200);
  node["barrier"](47.5958,-122.3305,47.6008,-122.3200);
  node["highway"~"^(elevator|crossing|bus_stop)$"](47.5958,-122.3305,47.6008,-122.3200);
  node["entrance"](47.5958,-122.3305,47.6008,-122.3200);
  node["railway"~"^(tram_stop|stop|subway_entrance|station)$"](47.5958,-122.3305,47.6008,-122.3200);
  node["public_transport"](47.5958,-122.3305,47.6008,-122.3200);
  nwr["name"~"Wing Luke|International District|Union Station|Hing Hay"](47.5958,-122.3305,47.6008,-122.3200);
  way["railway"~"^(light_rail|tram|subway|platform)$"](47.5940,-122.3320,47.6020,-122.3180);
  way["public_transport"="platform"](47.5958,-122.3305,47.6008,-122.3200);
  nwr["amenity"="restaurant"](47.5958,-122.3305,47.6008,-122.3200);
  way["building"](47.5975,-122.3240,47.5988,-122.3220);
)->.a;
.a out geom; node(w.a); out skel qt;
