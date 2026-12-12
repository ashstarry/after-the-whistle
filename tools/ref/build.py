import json,math,heapq
exec(open("route.py").read().split("G=graph(stepfree)")[0])
d=json.load(open("osm.json"))["elements"]
ND={}
for e in d:
    if e["type"]=="node" and (e["id"] not in ND or e.get("tags")): ND[e["id"]]=e
G=graph(stepfree); GA=graph(anyfoot)
def sp_nodes(G,s,t):
    D={s:0};P={};Q=[(0,s)]
    while Q:
        dd,u=heapq.heappop(Q)
        if u==t: break
        if dd>D.get(u,1e18): continue
        for v,L,wid in G.get(u,[]):
            nd=dd+L
            if nd<D.get(v,1e18): D[v]=nd;P[v]=u;heapq.heappush(Q,(nd,v))
    if t not in D: return None,None
    path=[t]
    while path[-1]!=s: path.append(P[path[-1]])
    return D[t],list(reversed(path))
r5=lambda p:[round(p[0],6),round(p[1],6)]
st=[w for w in W if w["id"]==4725281][0]; spts=[N[n] for n in st["nodes"]]
sw=(min(p[0] for p in spts),min(p[1] for p in spts))
gate=(-122.33074,47.59625)
L,nodes=sp_nodes(G,nearest(G,gate),nearest(G,sw))
print("gap length",round(L),"nodes",len(nodes))
kerbs=[(n,ND[n]["tags"]) for n in nodes if ND[n].get("tags")]
for n,t in kerbs: print("  node tags on route:",{k:t[k] for k in t if k in("kerb","tactile_paving","crossing","highway","barrier","crossing:markings","crossing:signals")})
gap=[r5(N[n]) for n in nodes]
# rail: follow from near the platform southwards
def pred_rail(t): return t.get("railway")=="rail"
GR=graph(pred_rail)
plat=(-122.32966,47.59773)
start=nearest(GR,plat); print("rail start dist",round(hav(N[start],plat),1))
south=min(GR,key=lambda n:N[n][1]); 
# choose southern-most node reachable
D={start:0};P={};Q=[(0,start)]
while Q:
    dd,u=heapq.heappop(Q)
    if dd>D[u]: continue
    for v,Lx,_ in GR[u]:
        if dd+Lx<D.get(v,1e18): D[v]=dd+Lx;P[v]=u;heapq.heappush(Q,(dd+Lx,v))
tgt=min(D,key=lambda n:N[n][1]); path=[tgt]
while path[-1]!=start: path.append(P[path[-1]])
rail=[r5(N[n]) for n in reversed(path)]; print("rail south len",round(D[tgt]),"m pts",len(rail),"southmost lat",N[tgt][1])
# platform polygon nearest & its centre line
pw=[w for w in W if w["id"]==55752446][0]; ppts=[r5(N[n]) for n in pw["nodes"]]
# crowd paths (any foot incl. steps/bridges/streets)
sinks={"north":(-122.3330,47.5992),"east":(-122.3283,47.5975),"south":(-122.3331,47.5942),"west":(-122.3345,47.5968),"station":(sw[0],sw[1])}
gates={"g1":(-122.33074,47.59625),"g3":(-122.33224,47.59653),"gn":(-122.33157,47.59668),"gs":(-122.33391,47.59508)}
crowd=[]
for gk,gp in gates.items():
    for sk,spnt in sinks.items():
        Lc,nc=sp_nodes(GA,nearest(GA,gp),nearest(GA,spnt))
        if Lc and 80<Lc<700: crowd.append({"from":gk,"to":sk,"len":round(Lc),"path":[r5(N[n]) for n in nc]})
print("crowd paths",[(c["from"],c["to"],c["len"]) for c in crowd])
# stadium outline: leisure=stadium not fetched; approximate ellipse from Nominatim bbox
cx,cy=(-122.3331625-122.3301161)/2,(47.5939768+47.5967008)/2; rx,ry=(122.3331625-122.3301161)/2,(47.5967008-47.5939768)/2
stad=[r5((cx+rx*math.cos(a*math.pi/24),cy+ry*math.sin(a*math.pi/24))) for a in range(49)]
elev=[{"name":ND[i]["tags"].get("name"),"p":r5(N[i])} for i in (4401932587,11300787522)]
kerbpts=[{"p":r5(N[n]),"kind":("lowered" if t.get("kerb")=="lowered" else "unknown")} for n,t in kerbs if t.get("barrier")=="kerb"]
out={"kerbs":kerbpts,"gate":r5(gate),"seat":[-122.33085,47.59545],"gap":gap,"gapLen":round(L),"depot":gap[-1],"stationPoly":[r5(p) for p in spts],"platformPoly":ppts,"platform":[-122.32966,47.59773],"rail":rail,"crowd":crowd,"stadium":stad,"osmElevators":elev}
open("data.js","w").write("// Geometry from OpenStreetMap contributors (ODbL), fetched 2026-12-11. Step-free means: no steps, no bridges, per OSM tags. Not surveyed.\nexport const GEO = "+json.dumps(out,separators=(",",":"))+";\n")
print("data.js bytes",len(open("data.js").read()))
print("gap first/last",gap[0],gap[-1])
