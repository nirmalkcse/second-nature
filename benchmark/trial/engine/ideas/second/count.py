import json, itertools, random
key=json.load(open('key.json'))
G={"van":[[1],[2],[3,10],[4,8],[5],[6],[7],[9]],"plot":[[1],[2],[3],[4,8],[5,9],[6],[7],[10]],"owls":[[1],[2],[3],[4],[5,6,8],[7],[9],[10]],"knives":[[1,2],[3],[4],[5],[6,7,9],[8],[10]]}
R1={"van":[(4,4),(3,4),(4,3),(5,5),(4,5),(4,3),(5,4),(3,4),(5,2),(2,4)],"plot":[(1,3),(3,4),(4,4),(4,4),(4,5),(5,3),(4,5),(2,3),(3,4),(4,4)],"owls":[(5,4),(2,4),(4,5),(2,4),(3,4),(4,4),(3,3),(3,4),(2,4),(5,5)],"knives":[(3,5),(5,5),(4,5),(3,3),(4,3),(5,4),(4,4),(4,4),(4,3),(2,3)]}
R2={"van":[(3,4),(2,4),(3,3),(5,5),(4,5),(4,3),(4,4),(3,4),(5,2),(2,4)],"plot":[(1,3),(3,4),(4,3),(3,4),(4,5),(5,3),(4,5),(3,4),(2,4),(5,5)],"owls":[(5,4),(2,3),(4,5),(2,4),(3,4),(4,4),(3,3),(4,5),(2,4),(5,5)],"knives":[(3,5),(4,5),(4,5),(3,3),(4,2),(5,4),(4,4),(4,4),(5,3),(2,3)]}
v={k:dict(right=[],own=[],both=[]) for k in 'ab'}; pairs={k:[] for k in 'ab'}
for s,g in G.items():
    gid={key[s][i-1]:n for n,l in enumerate(g) for i in l}
    for k in 'ab': pairs[k].append(sum(gid[x]==gid[y] for x,y in itertools.combinations([w for w in gid if w[0]==k],2)))
    for i in range(10):
        k=key[s][i][0]; r=(R1[s][i][0]+R2[s][i][0])/2; o=(R1[s][i][1]+R2[s][i][1])/2; v[k]['right'].append(r); v[k]['own'].append(o); v[k]['both'].append((r+o)/2)
    print(s,'best by both:',key[s][max(range(10),key=lambda i:sum(R1[s][i])+sum(R2[s][i]))],[[key[s][i-1] for i in l] for l in g if len(l)>1])
m=lambda l:sum(l)/len(l)
print('A = ask, draw; B = one true thing'); 
for q in ('right','own','both'):
    d=m(v['b'][q])-m(v['a'][q]); z=v['a'][q]+v['b'][q]; random.seed(2); c=0
    for _ in range(20000): random.shuffle(z); c+=abs(m(z[:20])-m(z[20:]))>=abs(d)-1e-9
    print(q,'A %.2f B %.2f diff %+.2f p %.3f'%(m(v['a'][q]),m(v['b'][q]),d,c/20000))
print('pairs that met (van, plot, owls, knives) A',pairs['a'],sum(pairs['a']),'of 40  B',pairs['b'],sum(pairs['b']),'of 40')
