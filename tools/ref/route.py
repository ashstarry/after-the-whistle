import json,math,heapq,sys
d=json.load(open("osm.json"))["elements"]
N={e["id"]:(e["lon"],e["lat"]) for e in d if e["type"]=="node"}
W=[e for e in d if e["type"]=="way"]
def hav(a,b):
    R=6371000; x=math.radians(b[0]-a[0])*math.cos(math.radians((a[1]+b[1])/2)); y=math.radians(b[1]-a[1]); return R*math.hypot(x,y)
def graph(pred):
    G={}
    for w in W:
        t=w.get("tags",{})
        if not pred(t): continue
        ns=w["nodes"]
        for a,b in zip(ns,ns[1:]):
            L=hav(N[a],N[b]); G.setdefault(a,[]).append((b,L,w["id"])); G.setdefault(b,[]).append((a,L,w["id"]))
    return G
FOOT=("footway","pedestrian","path","cycleway")
def stepfree(t): return t.get("highway") in FOOT and t.get("layer","0") in("0",) and t.get("bridge")!="yes" and t.get("access") not in("private","no")
def anyfoot(t): return t.get("highway") in FOOT+("steps","service","residential","tertiary","secondary","unclassified")
def nearest(G,p): return min(G,key=lambda n:hav(N[n],p))
def sp(G,s,t):
    D={s:0};P={};Q=[(0,s)]
    while Q:
        dd,u=heapq.heappop(Q)
        if u==t: break
        if dd>D.get(u,1e18): continue
        for v,L,wid in G.get(u,[]):
            nd=dd+L
            if nd<D.get(v,1e18): D[v]=nd;P[v]=(u,wid);heapq.heappush(Q,(nd,v))
    if t not in D: return None,None,None
    path=[t];ways=[]
    while path[-1]!=s: u,wid=P[path[-1]];path.append(u);ways.append(wid)
    return D[t],[N[n] for n in reversed(path)],list(dict.fromkeys(reversed(ways)))
G=graph(stepfree); GA=graph(anyfoot)
st=[w for w in W if w["id"]==4725281][0]; pts=[N[n] for n in st["nodes"]]
sw=(min(p[0] for p in pts),min(p[1] for p in pts)); print("station bbox sw corner",sw)
gates={"NE gate 1":(-122.33074,47.59625),"NW gate 3":(-122.33224,47.59653),"N gate":(-122.33157,47.59668)}
tgt=nearest(G,sw); print("target node dist to corner m",round(hav(N[tgt],sw),1),N[tgt])
wt={w["id"]:w.get("tags",{}) for w in W}
res={}
for k,p in gates.items():
    s=nearest(G,p); L,path,ways=sp(G,s,tgt)
    print(k,"snap",round(hav(N[s],p),1),"m; step-free length", None if L is None else round(L),"m; ways",len(ways or []))
    if L: 
        res[k]=(L,path,ways)
        tags={}
        for wid in ways:
            t=wt[wid]
            for kk in("surface","wheelchair","footway","crossing","kerb","incline","smoothness","tactile_paving","name","highway"):
                if kk in t: tags.setdefault(kk,{}); tags[kk][t[kk]]=tags[kk].get(t[kk],0)+1
        print("   tags:",tags)
# platforms
plats=[]
for w in W:
    t=w.get("tags",{})
    if t.get("railway")=="platform":
        c=[N[n] for n in w["nodes"]]; cx=sum(p[0] for p in c)/len(c); cy=sum(p[1] for p in c)/len(c)
        plats.append((w["id"],round(cx,5),round(cy,5),len(c),round(hav(c[0],c[len(c)//2])),t))
for p in plats: print("platform",p)
json.dump({k:{"len":v[0],"path":v[1]} for k,v in res.items()},open("routes.json","w"))
# kerb / crossing nodes along data
kn=[e for e in d if e["type"]=="node" and e.get("tags",{}).get("kerb")]; print("kerb-tagged nodes in area:",len(kn))
