import json, glob, sys, collections
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data') + '/'
town=json.load(open(R+'town.json')); bl=json.load(open(R+'buildings.json')); qs=json.load(open(R+'quests.json'))
U=town['carpenter']['upgrades']
items={}  # id -> dict(cost, requires, group, needClear)
for q in ('workshop','jobboard'):
    g=qs[q]['goal']; items['Q:'+q]=dict(cost={g['supply']:g['count']},requires='Q:workshop' if q=='jobboard' else None,group='quest')
for k,u in U.items():
    req=u.get('requires'); items[k]=dict(cost=u['cost'],requires=req,group=u['group'])
for k,b in bl['buildings'].items():
    n=b.get('max') or 2   # unlimited small buildings: assume a player puts up two
    for i in range(n): items[f'B:{k}{i or ""}']=dict(cost=b['cost'],requires=None,group='building',clear=b.get('requires'))
for k,c in bl['townClasses'].items(): items['C:'+k]=dict(cost=c['cost'],requires=c.get('at'),group='class')
for k,it in items.items():
    if it['group'] in ('adventure','cottage','town','landmark','building','class') and not it['requires'] and k not in ('Q:workshop',) and it['group']!='quest':
        it['requires']=it['requires'] or 'Q:workshop'   # nothing at Tobin's before his workshop
items['Q:jobboard']['requires']='Q:workshop'
LV=lambda k: 3 if k.endswith('3') else 2 if k.endswith('2') else 1
def order(name):
    adv=['auto','autoab','potrules','idle','journal','autocond','repeat']
    ids=list(items)
    land1=[k for k in ids if items[k]['group']=='landmark' and LV(k)==1 and k!='forge']
    land2=[k for k in ids if items[k]['group']=='landmark' and LV(k)==2]
    land3=[k for k in ids if items[k]['group']=='landmark' and LV(k)==3]
    bld=[k for k in ids if items[k]['group']=='building']
    cot=[k for k in ids if items[k]['group']=='cottage']
    town_=['ledger','enchanter']; deeds=['deed1','deed2','deed3','deed4']; cls=[k for k in ids if items[k]['group']=='class']
    q=['Q:workshop','Q:jobboard']
    if name=='idle_first': return q+adv+['forge']+land1+bld+cot+town_+land2+cls+deeds+land3
    if name=='town_first': return q+['forge']+land1+bld+adv+cot+town_+land2+cls+deeds+land3
    if name=='gear_first': return q+['forge']+cot+['enchanter']+adv+land1+bld+['ledger']+land2+cls+deeds+land3
    if name=='classes_first': return q+['forge']+land1+adv+land2+cls+bld+cot+town_+deeds+land3
def sim(runs, strat):
    stock=collections.Counter(); got=set(); log=[]; cleared=set(); everGot=collections.Counter()
    pr=order(strat); stage_end={}
    def avail(k):
        it=items[k]
        if k in got: return False
        if it['requires'] and it['requires'] not in got: return False
        if it.get('clear') and it['clear'] not in cleared: return False
        return True
    for r in runs:
        stock['gold']+=r['found']+r['sold']; everGot['gold']+=r['found']+r['sold']
        if r['sup'] and r['supType']: stock[r['supType']]+=r['sup']; everGot[r['supType']]+=r['sup']
        if r['won']: cleared.add(r['dun'])
        # buy down the list; gold is held back for the first thing you want but can't afford yet
        reserve=0
        for k in pr:
            if not avail(k): continue
            c=items[k]['cost']
            ok=all(stock[x]>=n for x,n in c.items() if x!='gold') and stock['gold']-c.get('gold',0)>=reserve
            if ok:
                for x,n in c.items(): stock[x]-=n
                got.add(k); log.append((r['h'],r['stage'],k))
            elif not reserve and all(stock[x]>=n for x,n in c.items() if x!='gold'):
                reserve=c.get('gold',0)
        stage_end[r['stage']]=(r['h'],dict(stock),r['lvl'])
    return log,stage_end,got,everGot
runs_by_c=collections.defaultdict(list)
for f in sorted(glob.glob(sys.argv[1])):
    for line in open(f): r=json.loads(line); runs_by_c[f].append(r)
strats=['idle_first','town_first','gear_first','classes_first']
for f,runs in runs_by_c.items():
    print('=====',f.split('/')[-1],'runs',len(runs),'hours',runs[-1]['h'])
    for st in strats:
        log,se,got,ever=sim(runs,st)
        key={k:None for k in ['Q:workshop','Q:jobboard','auto','idle','repeat','forge','chest','rack','guildhall','C:apothecary','deed1','deed4','enchanter']}
        for h,stg,k in log:
            if k in key and key[k] is None: key[k]=f'{h:.1f}h/{stg}'
        print(f'  [{st}] bought {len(got)}/{len(items)} · ' + ' '.join(f'{k}={v or "never"}' for k,v in key.items()))
        if st==strats[0] or True:
            # leftover stock at the end of each stage (unspent; a big pile = glut)
            row=[]
            for stg,(h,stock,lvl) in se.items():
                top=sorted(((v,k) for k,v in stock.items() if v>0), reverse=True)[:4]
                row.append(f'{stg}@{h:.1f}h L{lvl}: '+', '.join(f'{k} {v}' for v,k in top))
            print('     '+'\n     '.join(row))
    # what never gets spent at all, whatever you buy: earned vs total demand
    demand=collections.Counter()
    for k,it in items.items():
        for x,n in it['cost'].items(): demand[x]+=n
    _,_,_,ever=sim(runs,'idle_first')
    print('  earned vs everything costs:', ', '.join(f'{k} {ever[k]}/{demand[k]}' for k in sorted(set(ever)|set(demand), key=lambda k:-ever[k])))
