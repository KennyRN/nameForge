# Stage 1 working draft (not yet in the repo). Per culture: U = universal, L = local; each entry Name:FirstEra (the earliest era in which a place could be named for the saint).
# "*" = new draft addition (not in the old people.json table). Left out when not sure: see LEFT_OUT.
def p(s): return [(n.rstrip('*').rsplit(':',1)[0], n.rstrip('*').rsplit(':',1)[1], n.endswith('*')) for n in s.split('|')]
L = {}; U = {}
L['welsh']=p("David:MD|Teilo:MD|Dyfrig:MD|Illtyd:MD|Padarn:MD|Beuno:MD|Deiniol:MD|Cadog:MD|Winifred:MD|Dwynwen:MD|Melangell:MD|Non:MD|Cybi:MD|Seiriol:MD|Tydfil:MD|Asaph:MD|Dyfnog:MD|Elian:MD|Collen:MD|Brynach:MD|Cynog:MD|Tysilio:MD|Cadfan:MD"); U['welsh']=p("Mary:MD")
L['scottish']=p("Columba:MD|Kentigern:MD|Ninian:MD|Moluag:MD|Adomnan:MD|Margaret:MD|Machar:MD|Serf:MD|Cuthbert:MD|Drostan:MD|Fillan:MD|Maelrubha:MD|Brendan:MD|Donnan:MD|Bride:MD|Mungo:MD|Ethernan:MD|Kessog:MD|Blane:MD|Comgall:MD|Magnus:MD|Duthac:MD|Baithene:MD|Bega:MD"); U['scottish']=p("Andrew:MD")
L['irish']=p("Patrick:MD|Brigid:MD|Columba:MD|Brendan:MD|Kevin:MD|Declan:MD|Finbar:MD|Malachy:MD|Laurence:MD|Comgall:MD|Aidan:MD|Senan:MD|Enda:MD|Ita:MD|Dympna:MD|Gobnait:MD|Attracta:MD|Fintan:MD|Colman:MD|Kieran:MD|Molaise:MD|Mochua:MD|Canice:MD|Fursey:MD|Fiacre:MD"); U['irish']=[]
L['cornish']=p("Piran:MD|Petroc:MD|Constantine:MD|Mawgan:MD|Ruan:MD|Tudy:MD|Budoc:MD|Cadoc:MD|Kea:MD|Germoe:MD|Gluvias:MD|Neot:MD|Samson:MD|Winnoc:MD|Cleer:MD|Morwenna:MD|Wenna:MD|Newlina:MD|Ia:MD|Keyne:MD|Breaca:MD|Endelienta:MD|Elwyn:MD|Mabena:MD|Meriadoc:MD"); U['cornish']=[]
L['anglo-saxon']=p("Aidan:MD|Bede:MD|Cuthbert:MD|Wilfrid:MD|Oswald:MD|Chad:MD|Dunstan:MD|Swithun:MD|Aldhelm:MD|Botolph:MD|Guthlac:MD|Edmund:MD|Alphege:MD|Cedd:MD|Etheldreda:MD|Hilda:MD|Ebba:MD|Frideswide:MD|Ethelburga:MD|Werburga:MD|Mildred:MD|Kenelm:MD|Birinus:MD|Edith:MD"); U['anglo-saxon']=[]
L['norman-british']=p("Thomas:MD|Edmund:MD|Dunstan:MD|Cuthbert:MD|Alban:MD|Botolph:MD|Swithun:MD|Chad:MD|Aidan:MD|Hugh:MD|Anselm:MD|Wilfrid:MD|Oswald:MD|Edward:MD|Etheldreda:MD|Frideswide:MD|Hilda:MD|Mildred:MD|Werburga:MD|Bede:MD|Columba:MD"); U['norman-british']=p("Margaret:MD|Katherine:MD|Agnes:MD|Ursula:MD|George:MD|Cecilia:MD|Helena:MD|John:MD")
L['french']=p("Martin:MD|Denis:MD|Hilaire:MD|Genevieve:MD|Radegonde:MD|Louis:MD|Remi:MD|Germain:MD|Bernard:MD|Eloi:MD*|Medard:MD*|Aignan:MD*|Loup:MD*|Honorat:MD*|Cesaire:MD*|Yves:MD*|Maclou:MD*|Wandrille:MD*|Philibert:MD*|Leger:MD*|Odile:MD*|Foy:MD*|Quentin:MD*|Sernin:MD*|Joan:MO|Therese:MO|Bernadette:MO"); U['french']=p("Francis:MD|Vincent:MD|Benedict:MD|Dominic:MD|Joseph:MD|Jean:MD")
L['german']=p("Boniface:MD|Elisabeth:MD|Hildegard:MD|Ulrich:MD|Willibald:MD|Kilian:MD|Gall:MD|Otmar:MD|Wolfgang:MD|Bruno:MD|Norbert:MD|Konrad:MD|Bernward:MD|Adalbert:MD|Ansgar:MD|Lambert:MD|Gertrud:MD|Hedwig:MD|Kunigunde:MD|Walburga:MD|Ottilie:MD|Corbinian:MD*|Emmeram:MD*|Liborius:MD*|Sebaldus:MD*|Heribert:MD*|Albert:MO|Edith:MO"); U['german']=[]
L['dutch']=p("Willibrord:MD|Servatius:MD|Lebuin:MD|Ludger:MD|Bavo:MD|Lambert:MD|Gertrude:MD|Amand:MD|Remaclus:MD|Odulf:MD|Boniface:MD|Plechelm:MD*|Wiro:MD*|Otger:MD*|Adalbert:MD*|Jeron:MD*|Werenfried:MD*|Engelmund:MD*|Radboud:MD*|Frederick:MD*|Wulfram:MD*|Hubert:MD*|Marchelm:MD*|Liduina:ST|Titus:MO"); U['dutch']=p("Peter:MD|Ursula:MD")
L['italian']=p("Catherine:MD|Clare:MD|Ambrose:MD|Januarius:MD*|Rosalia:EM*|Zeno:MD*|Petronius:MD*|Gaudentius:MD*|Frediano:MD*|Geminianus:MD*|Ubaldus:MD*|Agatha:MD*|Syrus:MD*|Prosdocimus:MD*|Romuald:MD*|John Gualbert:MD*|Ranieri:MD*|Bernardine:MD*|Apollinaris:MD*|Vigilius:MD*|Ansanus:MD*|Charles:EM|Philip Neri:EM*|Frances of Rome:EM*|Rita:MO|John Bosco:MO|Gianna:MO|Pio:MO"); U['italian']=p("Francis:MD|Benedict:MD|Anthony:MD|Bernard:MD|Dominic:MD|Bonaventure:MD|Thomas:MD|Lucy:MD|Joseph:MD")
L['spanish']=p("Isidore:MD|Ildefonsus:MD|Vincent:MD|Eulalia:MD|Leander:MD|Fructuosus:MD|Millan:MD|Braulio:MD*|Eugene:MD*|Justa:MD*|Rufina:MD*|Emeterius:MD*|Celedonius:MD*|Casilda:MD*|Dominic of Silos:MD*|Orosia:MD*|Leocadia:MD*|Torquatus:MD*|Pelagius:MD*|Eulogius:MD*|Froilan:MD*|Atilanus:MD*|Julian:MD*|Teresa:EM|Ignatius:EM|Ferdinand:EM|Peter of Alcantara:EM*|Thomas of Villanova:EM*|Josemaria:MO"); U['spanish']=p("Dominic:MD|James:MD|John:MD|Francis:MD|Joseph:MD|Anthony:MD")
L['portuguese']=p("Vincent:MD|Teotonius:MD|Fructuosus:MD|Martin:MD|Rudesind:MD|Mamede:MD|Gerald:MD*|Victor:MD*|Iria:MD*|Quiteria:MD*|Senhorinha:MD*|Verissimus:MD*|Maxima:MD*|Julia:MD*|Peter of Rates:MD*|Ovidius:MD*|Torpes:MD*|Mantius:MD*|Sisenand:MD*|Isabel:EM|John of God:EM|Nuno:MO|Beatriz:MO|John de Brito:MO*"); U['portuguese']=p("Anthony:MD|Francis:MD|Teresa:EM|Joseph:MD")
L['slavic']=p("Cyril:MD|Methodius:MD|Wenceslas:MD|Vladimir:MD|Stanislaus:MD|Adalbert:MD|Sava:MD|Olga:MD|Sergius:MD|Boris:MD*|Gleb:MD*|Ludmila:MD*|Theodosius:MD*|Anthony of the Caves:MD*|Clement of Ohrid:MD*|Naum:MD*|John of Rila:MD*|Procopius:MD*|Gorazd:MD*|Simeon:MD*|Cyril of Turov:MD*|Alexander Nevsky:MD*|Stephen of Perm:MD*|Parascheva:MD*|Casimir:EM*|Hyacinth:EM*|Dmitry:EM*|Josaphat:ST|Seraphim:MO|Maximilian:MO|Faustina:MO|John of Kronstadt:MO|Matrona:MO|Jadwiga:MO*"); U['slavic']=p("Nicholas:MD|Barbara:MD")
L['scandinavian']=p("Olaf:MD|Knut:MD|Erik:MD|Magnus:MD|Sunniva:MD|Anskar:MD|Birgitta:MD|Henrik:MD|Sigfrid:MD|Thorlak:MD|Hallvard:MD|Eskil:MD|Rimbert:MD|Willibrord:MD|Elin:MD|Gudmund:MD|Thorfinn:MD|Botolph:MD|Ragnhild:MD|Kjeld:MD|Margit:MD|Katarina:MD"); U['scandinavian']=p("Nicholas:MD|Helena:MD")
L['byzantine']=p("Basil:AN|Gregory:AN|Athanasius:AN|Demetrius:AN|Spyridon:AN|Helena:AN|Chrysostom:AN|Eleftherios:AN*|Paraskevi:AN*|Marina:AN*|Theodore:AN*|Panteleimon:AN*|Charalambos:AN*|Tryphon:AN*|Cosmas:AN*|Damian:AN*|Euphemia:AN*|Symeon Stylites:AN*|Euthymius:AN*|Polycarp:AN*|Eustathius:AN*|Sabbas:MD*|Romanos:MD*|Maximus:MD*|John of Damascus:MD*|Andrew of Crete:MD*|Phanourios:EM*|Gerasimus:EM*|Dionysios:EM*|Nektarios:MO|Porphyrios:MO|Paisios:MO|Silouan:MO"); U['byzantine']=p("Nicholas:AN|George:AN|Catherine:AN|Barbara:AN|Photini:AN")
L['ethiopian']=p("Frumentius:AN|Aregawi:AN|Pantelewon:AN*|Garima:AN*|Aftse:AN*|Alef:AN*|Sehma:AN*|Guba:AN*|Liqanos:AN*|Yimata:AN*|Abreha:AN*|Atsbeha:AN*|Yared:MD|Kaleb:MD*|Lalibela:MD|Tekle Haymanot:MD|Gebre Menfes Kidus:MD|Ewostatewos:MD|Iyasus Moa:MD*|Samuel of Waldebba:MD*|Zena Marqos:MD*|Kristos Samra:MD*|Walatta Petros:EM*"); U['ethiopian']=p("Mary:AN|Michael:AN|Gabriel:AN|George:AN|Hanna:AN|John:AN|Peter:AN|Paul:AN")
L['egyptian']=p("Pachomius:MD|Shenouda:MD|Antony:MD|Macarius:MD|Athanasius:MD|Paul the Hermit:MD*|Cyril:MD*|Dioscorus:MD*|Menas:MD*|Peter of Alexandria:MD*|Demiana:MD*|Bishoy:MD*|John the Short:MD*|Moses the Black:MD*|Arsenius:MD*|Sisoes:MD*|Poemen:MD*|Barsum:MD*|Verena:MD*|Maurice:MD*|Abanoub:MD*"); U['egyptian']=p("Mary:MD|Mark:MD|Michael:MD|George:MD")
# Aztec, Maya, Andean: see COLONIAL below. Only these saints local to New Spain or Peru are canonised:
COLONIAL_UNIVERSAL = "Mary, Joseph, Michael, John, Peter, Paul, James, Andrew, Matthew, Anne, Francis, Dominic, Augustine, Anthony (all from EM)"
LOCAL_NEW_SPAIN = {"Philip of Jesus": "canonised 1862: ST at the earliest", "Juan Diego": "canonised 2002: MO", "Christopher Magallanes": "canonised 2000: MO"}
LOCAL_PERU = {"Rose": "canonised 1671: EM", "Toribius": "canonised 1726: EM", "Francis Solano": "canonised 1726: EM", "Martin de Porres": "canonised 1962: MO", "Juan Macias": "canonised 1975: MO"}

# ---- Rulings of decisions 3 and 4 applied (newest). Eras (lens.json): AN to c.500, MD c.500-1500, EM c.1500-1750, ST c.1750-1914, MO c.1914-now.
ORDER=["AN","MD","EM","ST","MO"]
def retag(c, era, *names):
    for group in (L, U):
        group[c]=[(n, era if n in names else e, d) for n,e,d in group[c]]
def add(group, c, text): group[c] = group[c] + p(text)
def drop(c, *names):
    for group in (L, U): group[c]=[x for x in group[c] if x[0] not in names]
# beatification or established local cult, not canonisation
retag('french','ST','Joan'); retag('french','MO','Therese','Bernadette')
retag('german','EM','Albert')            # beatified 1622, older local cult: earliest era not yet verified
retag('dutch','MD','Liduina')
retag('italian','EM','Rita')
retag('portuguese','MD','Nuno'); retag('portuguese','EM','John of God'); retag('portuguese','ST','John de Brito')
retag('slavic','EM','Josaphat'); retag('slavic','MD','Jadwiga'); retag('slavic','ST','Dmitry','Seraphim')
# Byzantine: ancient only where an early cult is well attested
retag('byzantine','MD','Catherine','Barbara','Paraskevi','Photini','Charalambos','Eleftherios','Marina','Eustathius','Panteleimon','Tryphon','Nicholas')
add(L,'byzantine',"Ignatius:AN*|Thekla:AN*|Menas:AN*|Sergius:AN*|Bacchus:AN*|Mamas:AN*|Phocas:AN*|Babylas:AN*|Anthony:AN*")
# Ethiopian saints start in the medieval era (decisions 4)
for g in (L,U): g['ethiopian']=[(n,'MD' if e=='AN' else e,d) for n,e,d in g['ethiopian']]
# narrow universal definition: apostles, Mary, John the Baptist, the archangels
UNIVERSAL_NAMES={"Mary","John","Michael","Gabriel","Raphael","Peter","Paul","James","Andrew","Matthew","Bartholomew","Thomas","Philip","Simon","Jude","Matthias"}
NOT_THE_APOSTLE={('norman-british','Thomas'),('italian','Thomas')}  # Becket; Aquinas
for c in L:
    both=L[c]+U[c]
    U[c]=[x for x in both if x[0] in UNIVERSAL_NAMES and (c,x[0]) not in NOT_THE_APOSTLE]
    L[c]=[x for x in both if x not in U[c]]
# New Spain and Peru: one shared base of colonial dedications, then each culture's own
BASE_U=p("Mary:EM|John:EM|Michael:EM|Gabriel:EM|Peter:EM|Paul:EM|James:EM|Andrew:EM|Matthew:EM|Bartholomew:EM|Thomas:EM|Philip:EM")
BASE_L=p("Sebastian:EM*|Lawrence:EM*|Louis:EM*|Anthony:EM*|Francis:EM*|Dominic:EM*|Augustine:EM*|Bernardino:EM*|Joseph:EM*|Anne:EM*|Catherine:EM*|Barbara:EM*|Nicholas:EM*|Martin:EM*|Christopher:EM*|Jerome:EM*|Clare:EM*|Lucy:EM*|Monica:EM*|Isidore:EM*|Teresa:EM*|Ignatius:EM*|Francis Xavier:EM*")
for c, extra in (('aztec',"Hippolytus:EM*|Philip of Jesus:EM*|Juan Diego:MO*"),('maya',"Ildefonsus:EM*|Peter of Betancur:MO*"),('andean',"Rose:EM*|Francis Solano:EM*|Toribius:EM*|Martin de Porres:ST*|Juan Macias:ST*")):
    U[c]=list(BASE_U); L[c]=BASE_L+p(extra)
# Names not yet verified: shown, and not counted towards twenty
FLAGGED={('ethiopian','Abreha'),('ethiopian','Atsbeha'),('ethiopian','George'),('german','Albert'),('maya','Peter of Betancur'),('italian','Rita')}
START={'ethiopian':'MD','byzantine':'AN','aztec':'EM','maya':'EM','andean':'EM'}
CHECKED_DROPS="Peter of Betancur counts from MO only and is flagged"
LEFT_OUT = "not sure, or not saints: Welsh Brychan, Gwenfrewi (= Winifred); Irish Cainnech (= Canice); German Notker, Mechthild; Dutch Gerard, Damien, Odilia; Portuguese Gonzalo, Rose; Ethiopian Zara Yaqob, Estifanos, Abune Basilios, Takla (= Tekle) Haymanot"
# ---- Stage 1 verification (decisions 4 + coordinator): ancient Byzantine names looked up one by one
retag('byzantine','MD','Gregory','Athanasius')   # no early-cult evidence found by search: counted from MD
# "John"/"Jean": the people tables give a bare name, so which John cannot be told: not universal, and flagged (not counted)
for c, n in (('norman-british','John'),('french','Jean'),('spanish','John')):
    moved=[x for x in U[c] if x[0]==n]; U[c]=[x for x in U[c] if x[0]!=n]; L[c]=L[c]+[x for x in moved if x not in L[c]]; FLAGGED.add((c,n))
# In my own additions the John meant is the Baptist: say so
for c in ('ethiopian','aztec','maya','andean'):
    U[c]=[("John the Baptist" if n=="John" else n,e,d) for n,e,d in U[c]]

if __name__ == "__main__":
    short=[]
    for c in L:
        for era in ORDER[ORDER.index(START.get(c,'MD')):]:
            ok=lambda g:[x for x in g[c] if ORDER.index(x[1])<=ORDER.index(era) and (c,x[0]) not in FLAGGED]
            l,u=len(ok(L)),len(ok(U)); dup=[n for n in set(x[0] for x in L[c]+U[c]) if [x[0] for x in L[c]+U[c]].count(n)>1]
            print(f"{c:16} {era}: local {l:3} universal {u:2} total {l+u:3}"+("  <20" if l+u<20 else "")+(f"  DUPLICATE {dup}" if dup else ""))
            if l+u<20: short.append((c,era,l+u))
    print("SHORT:",short)
