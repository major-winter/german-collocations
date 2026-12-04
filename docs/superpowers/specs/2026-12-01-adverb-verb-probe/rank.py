import pickle,sys,math
from collections import Counter,defaultdict
sys.path.insert(0,'/Users/tuanchu/Projekte/collocation-lab/src')
from colloc.measures import llr,pmi,log_dice
D={g:pickle.load(open(g+'.pkl','rb')) for g in('news','wiki','web')}
P={k:sum((D[g][0][k] for g in D),Counter()) for k in('v','a')}
adjd=sum((D[g][3] for g in D),Counter())
def ex(k,a,h):
    r=[]
    for g in('news','web','wiki'): r+=D[g][1].get((k,a,h),[])
    return r
M={}
for k in P:
    fa,fh=Counter(),Counter()
    for (a,h),c in P[k].items(): fa[a]+=c; fh[h]+=c
    M[k]=(fa,fh,sum(fh.values()))
def rank(k,h,n=12,minc=5,minpmi=0,side=1):
    fa,fh,N=M[k]; out=[]
    for (a,x),c in IDX[k][side].get(h,[]):
        if c<minc: continue
        p=pmi(c,fh[x],fa[a],N)
        if p<minpmi: continue
        out.append((llr(c,fh[x],fa[a],N),p,c,a,x,log_dice(c,fh[x],fa[a])))
    return sorted(out,reverse=True)
IDX={k:[defaultdict(list),defaultdict(list)] for k in P}
for k in P:
    for (a,h),c in P[k].items(): IDX[k][1][h].append(((a,h),c)); IDX[k][0][a].append(((a,h),c))
