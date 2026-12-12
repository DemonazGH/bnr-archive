import csv, json, re, html, sys
B='/mnt/project-files/bnr/'
def rd(f): return open(B+f,encoding='utf-8').read()
t1=rd('tom1-rezyume-i-hronologiya.md'); t2=rd('tom2-biografii.md'); t6=rd('tom6-kartochki-ukazateli-epilog.md')
alltext=''.join(rd(f) for f in ['tom1-rezyume-i-hronologiya.md','tom2-biografii.md','tom3-politika-finansy-pasporta.md','tom4-diplomatiya-diaspora-specsluzhby.md','tom5-voennye-syuzhety.md','tom6-kartochki-ukazateli-epilog.md','tom7-bibliografiya-arhivy-voprosy.md'])
# sources
src={}
for line in alltext.splitlines():
    m=re.match(r'^\|\s*(S\d+[a-z]?)\s*\|(.*)$',line)
    if m and m.group(1) not in src:
        cells=[c.strip() for c in m.group(2).split('|')]
        src[m.group(1)]={'t':cells[0],'l':cells[1] if len(cells)>1 else ''}
# chronology
chron=[]; per=None
part2=t1.split('## Часть 2')[1].split('## Часть 3')[0]
for line in part2.splitlines():
    if line.startswith('### '): per=line[4:].strip(); continue
    if line.startswith('|') and not line.startswith('| Дата') and not line.startswith('|---'):
        c=[x.strip() for x in line.strip().strip('|').split('|')]
        if len(c)>=4: chron.append({'p':per,'d':c[0],'e':c[1],'r':c[2],'s':c[3]})
def cat(e):
    s=e.lower()
    if re.search(r'арест|расстрел|смерть|погиб|свб|осужд|репресс|нквд|приговор|ссылк|лагер',s): return 'rep'
    if re.search(r'арми|военн|бригад|бои |бой|отряд|войск|поход|оборон|полк|мобилиз|слуцк|балахович|бкo|бко|разгром|выступлен',s): return 'war'
    if re.search(r'эмигра|остерхофен|торонто|dp|перемещ|пер-лашез|париж|нью-йорк|канад|сша',s) : return 'emi'
    if re.search(r'миссия|признан|договор|нот[аы] |посланник|делегац|мид|консул|меморандум|аккредит|дипломат|мирн|визу|виз[еы]|правительств[ауо]м? (латвии|литвы|эстонии|финлянд)',s): return 'dip'
    return 'pol'
for x in chron: x['c']=cat(x['e'])
# resume
part1=t1.split('## Часть 1. Краткое резюме')[1].split('---')[0].strip()
disp=t1.split('## Часть 3. Спорные узлы, выявленные в томе 1')[1].split('---')[0].split('## Часть 4')[0].strip()
# persons
rows=list(csv.DictReader(open(B+'personalii-v2.csv',encoding='utf-8-sig'),delimiter=';'))
bios={}
secs=re.split(r'^### (\d+)\. ',t2.split('## Г.')[0],flags=re.M)
for i in range(1,len(secs),2):
    n=int(secs[i]); body=secs[i+1]
    head,_,rest=body.partition('\n')
    rest=re.split(r'^## ',rest,flags=re.M)[0]
    bios['P%03d'%n]={'h':head.strip(),'b':rest.strip()}
cards={}
for line in t6.splitlines():
    m=re.match(r'^\|\s*(P\d{3})\s*\|(.*)$',line)
    if m and m.group(1) not in cards:
        c=[x.strip() for x in m.group(2).strip().strip('|').split('|')]
        cards[m.group(1)]=c
for r in rows:
    if r['id'] in bios: r['bio']=bios[r['id']]
    if r['id'] in cards: r['card']=cards[r['id']]
data={'src':src,'chron':chron,'resume':part1,'disp':disp,'persons':rows}
sys.path.insert(0,'/home/user/site')
from passport_data import PASSPORT
data['passport']=PASSPORT
from hymans_data import HYMANS
data['hymans']=HYMANS
json.dump(data,open('/home/user/site/data.json','w',encoding='utf-8'),ensure_ascii=False)
from collections import Counter
print(len(src),len(chron),Counter(x['c'] for x in chron),len(bios),len(cards),sum('bio' in r or 'card' in r for r in rows))
# катэгорыі і пераклады — па тэксце падзеі (be_chron_map.json — зборка да 08.12; be_new.py — новыя радкі)
sys.path.insert(0,'/home/user/site')
import be_new
OLD={x['e']:x for x in json.load(open('/home/user/site/be_chron_map.json',encoding='utf-8'))}
miss=[]
for x in chron:
    o=OLD.get(x['e'])
    if o:
        x['c']=o['c']; x['dB']=o.get('dB'); x['eB']=o.get('eB')
        if o.get('rB'): x['rB']=o['rB']
    else:
        n=next((v for k,v in be_new.NEW.items() if x['e'].startswith(k)),None)
        if not n: miss.append(x['e'][:60]); continue
        x['c'],x['dB'],x['eB'],rb=n
        if rb: x['rB']=rb
assert not miss, miss
for i,x in enumerate(chron):
    m=re.search(r'(19\d\d)',x['d']) or re.search(r'(19\d\d)',x['p'])
    x['y']=int(m.group(1)) if m else None
json.dump(data,open('/home/user/site/data.json','w',encoding='utf-8'),ensure_ascii=False)
print([ (x['y'],x['d']) for x in chron if x['y'] is None or x['p'].startswith('19')][:0], sum(x['y'] is None for x in chron))
t=open('/home/user/site/tmpl.html',encoding='utf-8').read()
js=json.dumps(data,ensure_ascii=False).replace('</','<\\/')
open('/home/user/site/index.html','w',encoding='utf-8').write(t.replace('/*DATA*/',js))
sys.path.insert(0,'/home/user/site')
data['resumeB']=open('/home/user/site/be_resume.md',encoding='utf-8').read()
data['dispB']=open('/home/user/site/be_disp.md',encoding='utf-8').read()
js=json.dumps(data,ensure_ascii=False).replace('</','<\\/')
open('/home/user/site/index.html','w',encoding='utf-8').write(t.replace('/*DATA*/',js))
import be_cards, glob
bb={}
for f in sorted(glob.glob('/home/user/site/be_bios*.md')):
    for part in open(f,encoding='utf-8').read().split('@@ ')[1:]:
        head,_,body=part.partition('\n'); pid,_,h=head.partition(' ')
        bb[pid]={'h':h.strip(),'b':body.strip()}
bf={}
for f in ['be_fields1.json','be_fields2.json']: bf.update(json.load(open('/home/user/site/'+f,encoding='utf-8')))
for r in rows:
    if r['id'] in bb: r['bioB']=bb[r['id']]
    if r['id'] in be_cards.CARDS: r['cardB']=be_cards.CARDS[r['id']]
    if r['id'] in bf: r['be']=bf[r['id']]
print('bios',len(bb),'cards',len(be_cards.CARDS),'fields',len(bf))
js=json.dumps(data,ensure_ascii=False).replace('</','<\\/')
open('/home/user/site/index.html','w',encoding='utf-8').write(t.replace('/*DATA*/',js))
