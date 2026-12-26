import json,os,sys,time,urllib.request as u
B='https://site.api.espn.com/apis/site/v2/sports/soccer/';S='/tmp/boot.json';T0=time.time()
def g(p):
    with u.urlopen(B+p,timeout=20) as r: return json.load(r)
def ts(d): return time.mktime(time.strptime(d[:16],'%Y-%m-%dT%H:%M'))-time.timezone
if os.path.exists(S): s=json.load(open(S))
else:
    s=None
    for l in ['eng.1','uefa.champions','eng.fa','eng.league_cup','uefa.europa']:
        try: E=g(l+'/teams/364/schedule?fixture=true').get('events',[])
        except Exception: continue
        for e in E:
            if -10800<ts(e['date'])-time.time()<2700: s=dict(l=l,id=e['id'],name=e['name'],ko=e['date'],seen=[],bad=0)
    if not s: sys.exit('NO MATCH')
BIG=('goal','red card','penalty','halftime','end regular','end extra','var','shootout')
def save(): json.dump(s,open(S,'w'))
while 1:
    try: d=g(f"{s['l']}/summary?event={s['id']}");s['bad']=0
    except Exception as x:
        s['bad']+=1;d=None
        if s['bad']>=8: save();sys.exit(f'FEED DOWN {x}')
    if d:
        c=d['header']['competitions'][0];st=c['status']['type']
        new=[k for k in d.get('keyEvents',[]) if k['id'] not in s['seen']]
        big=[k for k in new if any(b in k['type']['text'].lower() for b in BIG)]
        over=st['state']=='post'
        if big or over or time.time()-T0>520:
            s['seen']+=[k['id'] for k in new];save()
            print('IMPORTANT' if big else 'OVER' if over else 'QUIET',s['name'],'kick-off',s['ko'],'| now',time.strftime('%Y-%m-%dT%H:%MZ',time.gmtime()))
            print('STATUS',st['description'],st.get('detail'),' '.join(f"{t['team']['displayName']} {t.get('score')}" for t in c['competitors']))
            z={t['homeAway']:int(t.get('score') or 0) for t in c['competitors']}
            if st['state']=='in' or st.get('completed'): print('MATCH',json.dumps(dict(id=str(s['id']),hs=z['home'],**{'as':z['away']},state='ft' if over else 'ht' if 'half' in st['description'].lower() and 'time' in st['description'].lower() else 'live')))
            for k in new: print('NEW',k['clock'].get('displayValue'),k['type']['text'],'|',k.get('text',''))
            for x in d.get('commentary',[])[-15:]: print('TEXT',x['time'].get('displayValue'),x['text'])
            for t in d.get('boxscore',{}).get('teams',[]): print('STATS',t['team']['displayName'],', '.join(f"{a['name']}={a['displayValue']}" for a in t.get('statistics',[]) if a['name'] in('possessionPct','totalShots','shotsOnTarget','wonCorners')))
            for r in d.get('rosters',[]): print('SHAPE',r['team']['displayName'],r.get('formation'))
            if over: print('MATCH OVER')
            break
    save();time.sleep(40)
