# python ai-routes/tools/southItaly.py <folder of PDFs> <tables.json>      (needs PyMuPDF: pip install pymupdf)
#
# Adds the trains of three railways of Puglia and Basilicata to the tables that inTreno.py read, for
# inTreno.mts. They have no feed, and publish posters: Ferrotramviaria (ftv_*.pdf), Ferrovie Appulo
# Lucane (fal_*.pdf) and Ferrovie del Gargano (garg.pdf, lucera.pdf). See ITALY.md for where they are.
# A column is a train: each time belongs to the nearest number above it and the nearest name on its
# left. Running days are symbols drawn in the PDF, so they are written down here, as are the buses.
# Numbers get digits of their own in front, as the railways' are used elsewhere too.
import json,re,sys
import pymupdf
DIR,OUT=sys.argv[1:3]
TIME=re.compile(r'^(\d\d?)[:.,](\d\d)[:*]*$')
def words(f,page=0,clip=None):
    p=pymupdf.open(f'{DIR}/{f}.pdf')[page]
    return [(w[0],(w[1]+w[3])/2,w[2],w[4]) for w in p.get_text('words') if not clip or clip[0]<=(w[0]+w[2])/2<clip[1]]
def read(f,number,page=0,clip=None,names=None):
    """The columns of every table on a page: (number as printed, [[station, time], …])."""
    W=words(f,page,clip); heads=[]
    for w in sorted(W,key=lambda w:w[1]):
        if not re.match(number,w[3]): continue
        if heads and w[1]-heads[-1][0]<6: heads[-1][1].append(w)
        else: heads.append([w[1],[w]])
    heads=[h for h in heads if len(h[1])>=8]; out=[]
    for i,(y,cols) in enumerate(heads):
        end=heads[i+1][0]-3 if i+1<len(heads) else 1e9
        cols=sorted(cols); mid=[(c[0]+c[2])/2 for c in cols]
        T=[w for w in W if TIME.match(w[3]) and y+3<w[1]<end]
        left=min(w[0] for w in T)
        given,names=names,{}
        for w in sorted(W):
            if w[2]<left-1 and y+3<w[1]<end and not TIME.match(w[3]):
                k=next((k for k in names if abs(k-w[1])<3),w[1]); names.setdefault(k,[]).append(w[3])
        names={k:n for k,v in names.items() if (n:=' '.join(x for x in v if x not in ('a.','p.','a','p','si','no','-')).strip())}
        if given:
            top,bottom=min(w[1] for w in T),max(w[1] for w in T)
            row=(bottom-top)/(len(given[i])-1); names={top+row*k:n for k,n in enumerate(given[i])}
        got=[[] for _ in cols]
        for w in sorted(T,key=lambda w:w[1]):
            c=min(range(len(mid)),key=lambda c:abs(mid[c]-(w[0]+w[2])/2))
            if abs(mid[c]-(w[0]+w[2])/2)>14*(mid[-1]-mid[0])/len(mid)/20: print('beside',f,w[3],cols[c][3])
            k=min(names,key=lambda k:abs(k-w[1])); h,m=TIME.match(w[3]).groups()
            got[c].append([names[k],f'{int(h):02}.{m}'])
        names=given
        out.append([(c[3],s) for c,s in zip(cols,got)])
    return out
tables=[]
def add(name,trains,prefix,days=lambda n:['Y'],rename=lambda s:s):
    cols=[{'train':prefix+n.split('/')[0],'sym':days(n),'notes':[],'stops':[[rename(a),b] for a,b in s]} for n,s in trains if len(s)>1]
    tables.append({'page':0,'table':name,'cols':cols,'notes':{}})
    print(name,len(cols),'trains',sorted({s[0] for c in cols for s in c['stops']}))

FT={'BARI C.LE':'Bari Centrale (FT)','PALESE':'Bari Palese','MACCHIE':'Bari Macchie','BITONTO':'Bitonto Centrale','SANTI MEDICI':'Bitonto SS Medici'}
# Ferrotramviaria. AS is a bus. The numbers of a feast day's trains are their own
n=0
for f,day in (('ftv_fd','Y'),('ftv_fp','Y'),('ftv_dd','Z'),('ftv_dp','Z')):
    for t in read(f,r'^(9\d{4}|AS|RV)$'):
        trains=[]
        for a,s in t:
            if a=='AS': continue
            if a=='RV': n+=1; a=f'99{n:03}'
            trains.append((a,s))
        add('FTV '+f,trains,'81',lambda _:[day],lambda s:FT.get(s,s))
W=words('ftv_ce'); half=min(w[0] for w in W if w[3]=='Numero' and w[0]>300)-12
for clip in ((0,half),(half,1e9)):
    for i,t in enumerate(read('ftv_ce',r'^9\d{4}$',clip=clip)):
        add('FTV Cecilia',t,'81',lambda _,i=i:['Y' if i<2 else 'Z'],lambda s:FT.get(s,s))

# Ferrovie Appulo Lucane: none on Sundays and feast days. 1 and 6 are buses, and so are all between
# Gravina and Potenza, whose times are left out
FAL={'Grumo Appula':'Grumo Appula (FAL)','Bari C.le':'Bari Centrale (FAL)','San Rocco':'Potenza San Rocco','Rione Mancusi':'Potenza Rione Mancusi','Altamura (arrivo)':'Altamura','Altamura (partenza)':'Altamura','Gravina (arrivo)':'Gravina','Gravina (partenza)':'Gravina','Villa Longo':'Matera Villa Longo',
    'Potenza Inf. Scalo':'Potenza Inferiore Scalo','TERMINAL Gallitello':'Terminal Gallitello','POTENZA Macchia Romana':'Potenza Macchia Romana'}
away=('Gravina (partenza per PZ)','Gravina (arrivo da PZ)','Potenza Inferiore Sc.')
for page in (0,1):
    for t in read('fal_ba',r'^\d{1,3}(/\d{3})?$',page):
        trains=[]
        for a,s in t:
            a=next((x for x in a.split('/') if int(x)<150),a)
            if a not in ('1','6'): trains.append((a,[x for x in s if x[0] not in away]))
        add('FAL Bari',trains,'83',rename=lambda s:FAL.get(s,s))
for f in ('fal_mt','fal_avi','fal_ptn'):
    for t in read(f,r'^\d{1,3}$'): add(f,[x for x in t if x[0] not in ('1','6')],'83',rename=lambda s:FAL.get(s,s))

# Ferrovie del Gargano, whose names of stations are drawings: the rows in their order. Some numbers stand twice, once for the bus that goes on from the train
ROWS='Foggia,S. Severo,Apricena Città,Portone Perrone,S. Nicandro Garganico,Cagnano Varano,Carpino,Ischitella,Guardiola,Baia S. Barbara,Sotto la Costa,Rodi Porto,Rodi Garganico,Mulino di Mare,Murge Nere,Vico S. Menaio,Bellariva,Peschici Calenella'.split(',')
for t,first in zip(read('garg',r'^(9\d{4}|A\d\d)$',names=(ROWS,ROWS[::-1])),(True,False)):
    trains={}
    for a,s in t:
        if a[0]!='A' and not (first and a in trains): trains[a]=s
    add('Gargano',list(trains.items()),'84',lambda a:['V'] if a in '92526 92530 92534 92538 92529 92533 92535 92541'.split() else ['Y'])
DAILY='406 410 414 422 426 438 444 452 454 456 407 411 415 423 427 439 445 453 455 457'.split()
for t in read('lucera',r'^4\d\d$'): add('Lucera',t,'84',lambda a:[] if a in DAILY else ['Y'])
old=[t for t in json.load(open(OUT,encoding='utf8')) if t['page']]
json.dump(old+tables,open(OUT,'w',encoding='utf8'),ensure_ascii=False)
