# Premier League player and team numbers for the chat, from the league's public fantasy feed.
import json,math,sys,time,urllib.request as u
def g(p):
    r=u.Request('https://fantasy.premierleague.com/api/'+p+'/',headers={'User-Agent':'Mozilla/5.0'})
    with u.urlopen(r,timeout=40) as f: return json.load(f)
b=g('bootstrap-static');F=g('fixtures')
T={t['id']:dict(n=t['name'],s=t['short_name'],h=[0]*5,a=[0]*5,f='',xg=0,xga=0) for t in b['teams']}
for m in sorted((m for m in F if m['finished_provisional']),key=lambda m:m['kickoff_time']):
    x,y=m['team_h_score'],m['team_a_score']
    for t,k,p,q in((m['team_h'],'h',x,y),(m['team_a'],'a',y,x)):
        r=T[t][k];r[0 if p>q else 1 if p==q else 2]+=1;r[3]+=p;r[4]+=q;T[t]['f']+='W' if p>q else 'D' if p==q else 'L'
P=[]
for e in b['elements']:
    t=T[e['team']];t['xg']+=float(e['expected_goals'])
    if e['element_type']==1: t['xga']+=float(e['expected_goals_conceded'])
    if e['minutes'] or (e['news'] and not e['removed']):
        P.append([e['web_name'],e['first_name']+' '+e['second_name'],t['s'],'?GDMF'[e['element_type']] if e['element_type']<5 else '?',e['minutes'],e['starts'],e['goals_scored'],e['assists'],float(e['expected_goals']),float(e['expected_assists']),e['clean_sheets'],e['saves'],e['defensive_contribution'],e['yellow_cards'],e['red_cards'],e['news'][:90]])
def tot(t,i): return t['h'][i]+t['a'][i]
def pl(t): return sum(t['h'][:3])+sum(t['a'][:3])
L=list(T.values());N=sum(map(pl,L)) or 1;H=2*sum(t['h'][3] for t in L)/N;A=2*sum(t['a'][3] for t in L)/N;M=(H+A)/2
MX=sum(t['xg'] for t in L)/N;MA=sum(t['xga'] for t in L)/N
# Strength against the average side: two parts expected goals to one part goals, pulled towards average early in a season.
def k(t,x,mx,i): return (4+pl(t)*(.65*x/max(pl(t),1)/mx+.35*tot(t,i)/max(pl(t),1)/M))/(4+pl(t))
def model(m):
    h,a=T[m['team_h']],T[m['team_a']];x=H*k(h,h['xg'],MX,3)*k(a,a['xga'],MA,4);y=A*k(a,a['xg'],MX,3)*k(h,h['xga'],MA,4)
    q=lambda l,n:math.exp(-l)*l**n/math.factorial(n);c={(i,j):q(x,i)*q(y,j) for i in range(10) for j in range(10)};s=lambda f:round(100*sum(v for (i,j),v in c.items() if f(i,j)))
    top=sorted(c,key=c.get,reverse=True)[:3]
    return dict(h=h['s'],a=a['s'],ko=m['kickoff_time'],xh=round(x,2),xa=round(y,2),win=s(lambda i,j:i>j),draw=s(lambda i,j:i==j),lose=s(lambda i,j:i<j),top=[f'{i}-{j} {round(100*c[i,j])}%' for i,j in top],btts=s(lambda i,j:i and j))
now=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime());up=sorted((m for m in F if m['kickoff_time'] and not m['started'] and m['kickoff_time']>now),key=lambda m:m['kickoff_time'])
liv=next(i for i,t in T.items() if t['s']=='LIV');mine=[m for m in up if liv in(m['team_h'],m['team_a'])][:4];nx=[m for m in up[:10] if m not in mine]
L.sort(key=lambda t:(-(3*tot(t,0)+tot(t,1)),tot(t,4)-tot(t,3),-tot(t,3)))
out=dict(at=int(time.time()*1000),live=any(m['started'] and not m['finished_provisional'] for m in F),teams=[[t['n'],t['s'],pl(t),tot(t,0),tot(t,1),tot(t,2),tot(t,3),tot(t,4),round(t['xg'],1),round(t['xga'],1),3*tot(t,0)+tot(t,1),'-'.join(map(str,t['h'][:3])),'-'.join(map(str,t['a'][:3])),t['f'][-5:]] for t in L],games=[model(m) for m in mine+nx],players=P)
if len(P)<300 or len(L)!=20: sys.exit('STATS LOOK WRONG, not saved')
# Kept as one string, because the page's database is happier without lists inside lists.
json.dump(dict(at=out['at'],data=json.dumps(out,ensure_ascii=False,separators=(',',':'))),open(sys.argv[1],'w'),ensure_ascii=False)
print('saved',len(P),'players; table top 5:',[(x[1],x[10]) for x in out['teams'][:5]],'Liverpool:',next(x for x in out['teams'] if x[1]=='LIV'));print('next Liverpool league game, model:',out['games'][0])
print('Liverpool, name mins G A xG xA:',[[p[0],p[4],p[6],p[7],p[8],p[9]] for p in sorted((p for p in P if p[2]=='LIV'),key=lambda p:-p[8]-p[9])[:9]])
