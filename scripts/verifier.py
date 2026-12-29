# Relit les CSV autrement (par position, via la colonne "ordre croissant") et compare aux JSON.
import csv,json,sys,glob,os,re,io,datetime as D
from collections import Counter
SRC,OUT=sys.argv[1:3]; err=[]; notes=[]
def E(*a): err.append(' '.join(map(str,a)))
J={k:json.load(open(f'{OUT}/{k}.json')) for k in('loto','loto-ancien','euromillions')}
def dt(s):
    f='%Y%m%d' if '/' not in s else('%d/%m/%Y' if len(s)==10 else '%d/%m/%y'); return D.datetime.strptime(s,f).date()
JR=['LU','MA','ME','JE','VE','SA','DI']
src={k:Counter() for k in J}; n=0; vide=0
for p in sorted(glob.glob(SRC+'/*/*.csv')):
    nom=os.path.basename(p)[:-4]; b=open(p,'rb').read()
    try:t=b.decode('utf-8-sig')
    except UnicodeDecodeError:t=b.decode('cp1252')
    R=[r for r in csv.reader(io.StringIO(t),delimiter=';') if any(x.strip() for x in r)]; H=[h.strip() for h in R[0]]
    game='euromillions' if nom.startswith('euro') else 'loto-ancien' if nom in('loto','sloto') else 'loto'
    di=H.index('date_de_tirage'); ji=H.index('jour_de_tirage'); ci=next(i for i,h in enumerate(H) if 'ordre_croissant' in h and 'second' not in h)
    bi=[i for i,h in enumerate(H) if re.fullmatch(r'boule_\d',h)]
    gi=[i for i,h in enumerate(H) if h.startswith('nombre_de_gagnant_au_rang') and 'second' not in h and 'toile' not in h.lower()]
    for r in R[1:]:
        n+=1; d=dt(r[di].strip()); w=f'{nom} {d}'
        if JR[d.weekday()]!=r[ji].strip()[:2].upper(): E('jour/date',w,r[ji])
        nums=[int(x) for x in re.findall(r'\d+',r[ci])]
        balls=sorted(int(r[i]) for i in bi)
        if nums[:len(balls)]!=balls: E('ordre de sortie != ordre croissant',w,balls,r[ci])
        if game=='euromillions':
            ex=[int(x) for x in re.findall(r'\d+',r[ci+1])]
            if ex!=sorted(int(r[H.index(f'etoile_{i}')]) for i in(1,2)): E('etoiles',w)
            fr=[int(r[i]) for i in gi if H[i].endswith('france')]; eu=[int(r[i]) for i in gi if H[i].endswith('europe')]
            bad=any(a<b for a,b in zip(eu,fr)); vide+=bad
            key=(str(d),tuple(balls),tuple(ex),None if bad else tuple(eu),tuple(fr))
        else:
            c=int(r[max(bi)+1]); g=tuple(int(r[i]) for i in gi)
            if game=='loto' and nums[5]!=c: E('chance',w)
            t=int(r[1]) if H[1].startswith('1er') else None
            n2=None
            if 'boule_1_second_tirage' in H and r[H.index('boule_1_second_tirage')].strip():
                n2=tuple(sorted(int(r[H.index(f'boule_{i}_second_tirage')]) for i in range(1,6)))
                cc=next(i for i,h in enumerate(H) if 'ordre_croissant' in h and 'second' in h)
                if tuple(int(x) for x in re.findall(r'\d+',r[cc]))!=n2: E('second tirage',w)
            key=(str(d),tuple(balls),c,g,'superloto' in nom or nom=='sloto',t,n2)
        src[game][key]+=1
tp=lambda x:None if x is None else tuple(x)
corr={}
for k,a in J.items():
    corr[k]=[x for x in a if x.get('x')]; cd={x['d'] for x in corr[k]}
    got=Counter((x['d'],tp(x['n']),tp(x['e']),tp(x['g']),tp(x['gf'])) if k=='euromillions' else (x['d'],tp(x['n']),x['c'] if k=='loto' else x['k'],tp(x['g']),bool(x.get('s')),x.get('t'),tp(x.get('n2'))) for x in a if not x.get('x'))
    for x in (src[k]-got):
        if x[0] not in cd: E(k,'absent ou different du JSON',x)
    for x in (got-src[k]): E(k,'en trop dans le JSON',x)
    dup=[q for q,c in Counter((x['d'],x.get('t')) for x in a).items() if c>1]
    for q in dup: E(k,'doublon de date',q)
    for x in a:
        N,nb=(50,5) if k=='euromillions' else (49,5 if k=='loto' else 6)
        if len(set(x['n']))!=nb or not all(1<=v<=N for v in x['n']): E(k,'numeros hors regle',x['d'],x['n'])
        if k=='loto' and not 1<=x['c']<=10: E('chance hors regle',x['d'])
        if k=='loto-ancien' and (x['k'] in x['n'] or not 1<=x['k']<=49): E('complementaire',x['d'],x)
        if k=='euromillions':
            m=9 if x['d']<'2011-05-10' else 11 if x['d']<'2016-09-24' else 12
            if len(set(x['e']))!=2 or not all(1<=v<=m for v in x['e']): E('etoile hors regle',x['d'],x['e'])
# corrections : doivent etre identiques a corrections.json et respecter les donnees FDJ existantes
C=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'corrections.json')))
for k in J:
    att=[c['tirage'] for c in C.get(k,[])]
    if sorted(corr[k],key=str)!=sorted(att,key=str): E(k,'corrections differentes de corrections.json')
    for x in att:
        for y in [y for y in src[k] if y[0]==x['d']]:
            if k!='euromillions' or y[3] is not None or y[1:3]!=(tp(x['n']),tp(x['e'])) or y[4]!=tp(x['gf']) or any(a<b for a,b in zip(x['g'],x['gf'])): E(k,'correction incompatible avec la FDJ',x['d'])
# calendrier
def cal(a,jours,d0,d1):
    s={x['d'] for x in a}; d=D.date.fromisoformat(d0); m=[]
    while str(d)<=d1:
        if d.weekday() in jours and str(d) not in s: m.append(str(d))
        d+=D.timedelta(1)
    return m
L=[x for x in J['loto'] if 's' not in x]
notes.append(('Loto lun/mer/sam sans tirage',cal(L,(0,2,5),L[0]['d'],L[-1]['d'])))
e=J['euromillions']; notes.append(('EuroMillions ven. sans tirage 2004-11',cal(e,(4,),e[0]['d'],'2011-05-09')))
notes.append(('EuroMillions mar/ven sans tirage 2011+',cal(e,(1,4),'2011-05-10',e[-1]['d'])))
o=[D.date.fromisoformat(x['d']) for x in J['loto-ancien'] if 's' not in x]; notes.append(('Ancien Loto, plus grand trou (jours)',max((b-a).days for a,b in zip(o,o[1:]))))
notes.append(('EuroMillions, gagnants Europe absents a la source',vide))
print(n,'lignes sources ;',sum(map(len,J.values())),'tirages JSON dont',sum(map(len,corr.values())),'corriges ;',len(err),'erreur(s)')
for x in err[:15]: print('  ERREUR',x[:260])
if '-q' not in sys.argv:
    for x in notes: print('  note',*x)
sys.exit(bool(err))
