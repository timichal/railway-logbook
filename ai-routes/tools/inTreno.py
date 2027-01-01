# python ai-routes/tools/inTreno.py <timetable.pdf> <out.json>      (needs PyMuPDF: pip install pymupdf)
#
# Every table of Trenitalia's "In Treno Tutt'Italia" timetable as JSON, for inTreno.mts: a column
# is a train with its number, the symbols and note numbers above it, and its stops with their times.
# It goes by position and font, as the text of the PDF alone mixes the lines up:
# - The digits of note numbers are a font of their own (Infotra2), where the two digits of 12 are
#   written with other characters: "!" is 0, '"' is 1 and so on.
# - The days of a train stand beside its first and last time, in the font LogoFS: ':' is the hammers
#   (workdays), ';' the cross (Sundays and holidays), '7' to '9' the letters A, B and C in a circle.
# - Rows in bold italics are connections, not stops of the train, and are left out.
import pymupdf,re,json,sys,collections
from multiprocessing import Pool
PDF,OUT=sys.argv[1:3]
DAYS={':':'Y',';':'Z','7':'V','8':'W','9':'X'} # beside the times, as the letters of the header
def clean(t): return re.sub(r'(\w)-+(?=[a-z])',r'\1',t)
def num(t): return t if not all(33<=ord(c)<=42 for c in t) else str(int(''.join(str(ord(c)-33) for c in t)))
def page(d,n):
    sp=[]
    for b in d[n].get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            for s in l['spans']:
                t=s['text'].strip()
                if t: sp.append((s['bbox'][0],s['bbox'][1],s['bbox'][2],s['size'],s['font'].split('+')[-1],t))
    kms=[s for s in sp if s[5]=='Km' and s[3]<6]
    titles=[s for s in sp if s[3]>12 and s[4].startswith('Arial') and re.match(r'^(M?\d+[a-z]?)$',s[5])]
    # Ferrovie del Sud Est's tables have no column of km. The sign above their names stands in for its
    # heading, moved to where the first times begin.
    if not kms:
        marks=[s for s in sp if s[3]>13 and s[4]=='Infotra2' and not any(abs(s[1]-t[1])<3 and (abs(s[0]-t[2])<3 or abs(s[2]-t[0])<3) for t in titles)]
        for s in marks:
            below=[t[1] for t in sp if re.match(r'^\d\d\.\d\d$',t[5]) and t[1]>s[1]+10]
            if below: kms.append((s[0]-2,min(below)-3,s[0]-1,5,'','Km'))
    out=[]
    for km in kms:
        trains=[s for s in sp if 4.9<s[3]<6 and s[4].startswith('Arial') and re.match(r'^[A-Z]{0,3}\d{1,6}[A-Z]?\d?$',s[5]) and s[1]<km[1]+1 and km[1]-s[1]<34 and s[0]>km[2]+20]
        # The number stands in the first line of the column, or the second below its category. Two
        # numbers above each other are one train that changes its number.
        if not trains: continue
        y0=min(s[1] for s in trains); top=[]
        for s in sorted(trains,key=lambda s:s[1]):
            if s[1]-y0<8 and all(abs(s[0]-t[0])>9 for t in top): top.append(s)
        trains=top
        nxt=[k[1] for k in kms if k[1]>km[1]+5]; y1=min(nxt)-26 if nxt else 385
        ti=[t for t in titles if t[1]<y0+3 and t[1]>y0-40]
        # the title of this table: closest above
        ti.sort(key=lambda t:-t[1]); table=ti[0][5] if ti else '?'
        x0=min(t[0] for t in trains)
        cs=sorted(((t[0]+t[2])/2,re.sub(r'(?<=\d)[A-Z]$','',t[5])) for t in trains)
        def col(s):
            c=(s[0]+s[2])/2; i=min(range(len(cs)),key=lambda i:abs(cs[i][0]-c)); 
            return i if abs(cs[i][0]-c)<18 else None
        names=[s for s in sp if km[2]<s[0]<x0-2 and km[1]+2<s[1]<y1 and s[3]<6 and s[4].startswith('Arial')]
        rows=[]
        for s in sorted(names,key=lambda s:(s[1],s[0])):
            if re.match(r'^[\d\-,M ]+$',s[5]) or (s[5]=='a' and 'Italic' in s[4]) or re.match(r'^\d\d\.\d\d$',s[5]) or s[5] in '/·|' or re.match(r'^[A-Z]$',s[5]): continue
            if rows and abs(rows[-1][0]-s[1])<1.5: rows[-1][1]+=' '+s[5]
            else: rows.append([s[1],s[5],'BoldItalic' in s[4]])
        times=[s for s in sp if re.match(r'^\d\d\.\d\d$',s[5]) and s[0]>x0-8 and km[1]-2<s[1]<y1 and s[3]<6]
        first=min([t[1] for t in times] or [km[1]+10])
        C=[{'train':t,'sym':[],'notes':[],'stops':[],'beside':[]} for _,t in cs]
        for s in sp:
            if s[0]<x0-12 or s[3]>6: continue
            i=None
            if s[4].lower()=='infotra1' and y0-9<s[1]<first+80 or s[4].lower()=='infotra2' and y0<s[1]<y1:
                i=col(s)
            if i is None: continue
            # header only: above the column's first time
            ft=min([t[1] for t in times if col(t)==i] or [first])
            if s[1]>=ft-1 or s[1]>=(rows[0][0]+60 if rows else 999): continue
            if s[4].lower()=='infotra1': C[i]['sym'].append(s[5])
            elif s[5]!='.': C[i]['notes'].append(num(s[5].strip('. ')))
        for s in sorted(times,key=lambda s:s[1]):
            i=col(s); r=min(rows,key=lambda r:abs(r[0]-s[1]),default=None)
            if i is None or not r or abs(r[0]-s[1])>2: continue
            if r[2] or 'Italic' in s[4] or r[1].startswith(('Proven','Destin')): continue
            C[i]['stops'].append([r[1],s[5]])
            # The days of the whole train stand beside its first time and its last: hammers, a cross
            # or a letter in a circle, with a wavy line between them. They stand at the left edge of the
            # column, whose width differs, so each belongs to the nearest time on its right.
            for k in sp:
                if abs(k[1]-s[1])<2 and k[2]<=s[0]+1 and s[0]-k[2]<45 and not any(k[2]<=t[0]+1 and t[0]<s[0]-1 and abs(t[1]-s[1])<2 for t in times) and (k[4]=='LogoFS' or k[4].lower()=='infotra1'):
                    C[i]['beside'].append([len(C[i]['stops'])-1,DAYS.get(k[5],k[5])])
        for c in C:
            ends={x for i,x in c.pop('beside') if i in (0,len(c['stops'])-1) and x in DAYS.values()}
            c['sym']+=sorted(ends-set(c['sym']))
        out.append({'page':n+1,'table':table,'y':y0,'cols':C,'nrows':len(rows)})
    # notes: a column of 5.2 text outside the tables
    nt=[s for s in sp if 5.0<=s[3]<=5.5 and (s[4].startswith('ArialMT') and abs(s[3]-5.4)>.1 or s[4].lower()=='infotra2' and s[5] not in '., +')]
    lefts=collections.Counter(round(s[0]) for s in nt if s[4].startswith('Arial'))
    notes=[]
    if lefts:
        L=[x for x,c in lefts.items() if c>=1]
        cur=None
        marks=[s for s in nt if s[4].lower()=='infotra2']
        text=[s for s in nt if s[4].startswith('Arial')]
        # The notes can stand in two columns side by side: each is read to its end.
        starts=[]
        for x in sorted(k[0] for k in marks if any(abs(k[1]-s[1])<1.5 and 0<=s[0]-k[2]<6 for s in text)):
            if not starts or x-starts[-1]>60: starts.append(x)
        def column(s): return max((i for i,x in enumerate(starts) if x<=s[0]+2),default=-1)
        texts=sorted([s for s in text if column(s)>=0 and s[0]<starts[column(s)]+100],key=lambda s:(column(s),round(s[1]),s[0]))
        for s in texts:
            m=[k for k in marks if abs(k[1]-s[1])<1.5 and 0<=s[0]-k[2]<6]
            if m: cur=[m[0][1],num(m[0][5]),s[5]]; notes.append(cur)
            elif re.match(r'^[A-Z] ?$',s[5]) or s[3]<5: cur=None
            elif cur: cur[2]+=('' if cur[2].endswith('-') else ' ')+s[5]
    for t in out: 
        ys=sorted(o['y'] for o in out); i=ys.index(t['y']); a=t['y']-15 if i else 0; b=ys[i+1]-15 if i+1<len(ys) else 999
        own={k:clean(x) for y,k,x in notes if a<=y<b}
        t['notes']={**{k:clean(x) for y,k,x in notes},**own}
    return out
def f(r):
    d=pymupdf.open(PDF); return [x for n in range(*r) for x in page(d,n)]
if __name__=='__main__':
    N=len(pymupdf.open(PDF))
    with Pool(10) as p: res=[x for r in p.map(f,[(i,min(N,i+60)) for i in range(0,N,60)]) for x in r]
    json.dump(res,open(OUT,'w',encoding='utf8'),ensure_ascii=False)
    print(len(res),sum(len(t['cols']) for t in res),sum(1 for t in res for c in t['cols'] if len(c['stops'])<2),sum(1 for t in res if t['table']=='?'))
    miss=sum(1 for t in res for c in t['cols'] for k in c['notes'] if k not in t['notes']); print('notes missing',miss,'of',sum(len(c['notes']) for t in res for c in t['cols']))
