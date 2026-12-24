import json, itertools
key=json.load(open('key.json'))
G={"choir":[[1,11,12,15],[2,5],[3],[4,7],[6],[8,13,14],[9],[10]],"car":[[1,6],[2],[3,10],[4],[5,11,13],[7,12],[8],[9],[14],[15]],"repair":[[1],[2,7],[3],[4],[5,9],[6],[8],[10],[11],[12],[13],[14],[15]]}
S1={"choir":[4,5,2,4,4,3,2,5,1,2,3,3,4,5,4],"car":[2,4,4,5,2,2,1,5,4,5,1,3,3,4,3],"repair":[5,4,2,5,3,4,3,3,2,3,1,4,3,5,5]}
S2={"choir":[4,4,3,4,4,4,2,5,1,2,3,3,4,5,4],"car":[2,4,4,4,3,2,1,5,5,5,2,2,4,3,4],"repair":[5,3,2,4,3,3,3,4,3,3,1,4,3,5,5]}
N=dict(o='ask, draw',n='hands of two and a way',m='one true thing'); pairs={k:[0,0,0] for k in N}; sc={k:[[],[]] for k in N}
for j,(s,g) in enumerate(G.items()):
    gid={key[s][i-1]:k for k,l in enumerate(g) for i in l}
    for a,b in itertools.combinations(sorted(gid),2):
        if gid[a]==gid[b] and a[0]==b[0]: pairs[a[0]][j]+=1
    print(s,[[key[s][i-1] for i in l] for l in g if len(l)>1])
    for i in range(15):
        k=key[s][i][0]; sc[k][0].append(S1[s][i]); sc[k][1].append(S2[s][i])
for k in N: print(N[k],'| pairs met choir/car/repair',pairs[k],sum(pairs[k]),'of 30 | scorer 1 %.2f scorer 2 %.2f mean %.2f'%(sum(sc[k][0])/15,sum(sc[k][1])/15,(sum(sc[k][0])+sum(sc[k][1]))/30),'| rated 4+ by both',sum(a>=4 and b>=4 for a,b in zip(*sc[k])),'of 15')
al=[(x,y) for s in S1 for x,y in zip(S1[s],S2[s])]; print('scorers same',sum(a==b for a,b in al),'within 1',sum(abs(a-b)<=1 for a,b in al),'of',len(al))
# paired by subject: do makers of m beat o?
import random
o=[(a+b)/2 for a,b in zip(*sc['o'])]; m=[(a+b)/2 for a,b in zip(*sc['m'])]; n=[(a+b)/2 for a,b in zip(*sc['n'])]
def perm(a,b,T=20000):
    d=sum(a)/len(a)-sum(b)/len(b); z=a+b; c=0; random.seed(1)
    for _ in range(T):
        random.shuffle(z); c+=abs(sum(z[:len(a)])/len(a)-sum(z[len(a):])/len(b))>=abs(d)-1e-9
    return d,c/T
print('one thing minus ask',perm(m,o)); print('hands minus ask',perm(n,o)); print('one thing minus hands',perm(m,n))
