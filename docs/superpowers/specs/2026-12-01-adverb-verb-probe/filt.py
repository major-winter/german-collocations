from rank import *
cls={}
for (a,c),n in adjd.items(): cls.setdefault(a,Counter())[c]+=n
dom=lambda a: cls[a].most_common(1)[0][0]
KV=set('''sehr gern gerne anders miteinander zusammen voneinander bestens gegeneinander aufeinander untereinander einander zueinander nebeneinander ineinander hintereinander beieinander aneinander auswärts vergebens umsonst viel wenig kaum quer rundum genug'''.split())
KA=set('''sehr besonders äußerst äusserst überaus höchst nahezu fast beinahe kaum wenig etwas viel weitaus vergleichsweise allzu bestens rundum durchweg weithin allseits geradezu schlichtweg überall minder halbwegs einigermaßen voneinander aufeinander miteinander ausnahmslos derart gänzlich zutiefst'''.split())
DJ=set('''natürlich gleichzeitig tatsächlich wahrscheinlich angeblich ursprünglich später früher spät früh lange lang länger zusätzlich anschließend abschließend wirklich einfach ebenfalls regelrecht offensichtlich offenbar eigentlich bekannt bekanntlich entsprechend folgend laut täglich wöchentlich jährlich monatlich häufig selten weiter weitere zeitgleich endlich plötzlich nachträglich erneut damalig ganz ständig nächste letzte erste möglich nötig anscheinend scheinbar vergangen eventuell gegebenenfalls gleich sicher bestimmt klar übrig teilweise wiederholt voraussichtlich'''.split())
def keep(k,a):
    c=dom(a)
    if not a.isalpha(): return False
    if c=='P': return False
    if c=='ADV': return a in (KV if k=='v' else KA)
    if c!='J': return False
    return a not in DJ
def top(k,h,n=10,minc=5,minpmi=2):
    if k=='v':
        out=[]
        for v in(h,'sich '+h): out+=[(*x,v) for x in rank('v',v,0,minc,minpmi)]
        best={}
        for x in sorted(out,reverse=True):
            if keep(k,x[3]) and x[3] not in best: best[x[3]]=x
        return list(best.values())[:n]
    return [(*x,h) for x in rank('a',h,0,minc,minpmi) if keep(k,x[3])][:n]
