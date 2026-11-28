// Second-tier tables brief §16: the saint lists (real saints only), written into src/data/people.json by scripts/make-saints.mjs.
// A row is [name, weight, first era, "?"]: the first era is when a place could first be named after the saint (beatification or an established local cult);
// "?" flags a name that isn't confirmed (it is never drawn and doesn't count towards twenty). Drafts: see docs/people-tables.md.

/** Universal saints: together at most half of a culture's saint weight, unless the culture claims one as its own. */
export const UNIVERSAL = ["Mary", "Joseph", "Anne", "Hanna", "Mary Magdalene", "John the Baptist", "Michael", "Gabriel", "Raphael", "Peter", "Paul", "James", "Andrew", "Matthew", "Bartholomew", "Thomas", "Philip", "Simon", "Jude", "Matthias", "Mark", "Luke", "Stephen", "Lawrence", "Sebastian", "George", "Nicholas", "Martin", "Francis", "Anthony", "Benedict", "Dominic", "Christopher", "Catherine", "Margaret", "Agnes", "Cecilia", "Lucy", "Barbara", "Helena"];

/** For New Spain and Peru only these are universal. */
export const COLONIAL_UNIVERSAL = ["Mary", "John the Baptist", "Michael", "Gabriel", "Raphael", "Peter", "Paul", "James", "Andrew", "Matthew", "Bartholomew", "Thomas", "Philip", "Simon", "Jude", "Matthias"];

export const CLAIMS = {"norman-british": ["George"], "scottish": ["Andrew", "Margaret"], "french": ["Martin"], "spanish": ["James"], "portuguese": ["Anthony"], "italian": ["Francis", "Benedict", "Anthony", "Lucy"], "slavic": ["Nicholas"], "egyptian": ["Mark"], "ethiopian": ["George"]};

/** The mixes, and the keys that read another culture's list. */
export const MIXES = {"general": ["norman-british"], "english": ["norman-british"], "celtic": ["welsh", "scottish", "irish", "cornish"], "iberian": ["spanish", "portuguese"], "greek-byzantine": ["byzantine"], "germanic": ["anglo-saxon", "norman-british", "scandinavian", "german", "dutch"], "mediterranean": ["byzantine", "italian"]};

export const LISTS = {
  "welsh": [
    ["David", 10, "MD"], ["Teilo", 10, "MD"], ["Dyfrig", 10, "MD"], ["Illtyd", 10, "MD"], ["Padarn", 10, "MD"],
    ["Beuno", 7, "MD"], ["Deiniol", 7, "MD"], ["Cadog", 7, "MD"], ["Winifred", 7, "MD"], ["Dwynwen", 7, "MD"],
    ["Melangell", 5, "MD"], ["Non", 5, "MD"], ["Cybi", 5, "MD"], ["Seiriol", 5, "MD"], ["Tydfil", 5, "MD"],
    ["Asaph", 5, "MD"], ["Dyfnog", 3, "MD"], ["Elian", 3, "MD"], ["Collen", 3, "MD"], ["Brynach", 3, "MD"],
    ["Cynog", 3, "MD"], ["Tysilio", 3, "MD"], ["Cadfan", 3, "MD"], ["Mary", 5, "MD"]
  ],
  "scottish": [
    ["Columba", 10, "MD"], ["Kentigern", 10, "MD"], ["Ninian", 10, "MD"], ["Moluag", 10, "MD"], ["Adomnan", 10, "MD"],
    ["Margaret", 10, "MD"], ["Machar", 7, "MD"], ["Serf", 7, "MD"], ["Cuthbert", 7, "MD"], ["Drostan", 7, "MD"],
    ["Fillan", 5, "MD"], ["Maelrubha", 5, "MD"], ["Brendan", 5, "MD"], ["Donnan", 5, "MD"], ["Bride", 5, "MD"],
    ["Mungo", 5, "MD"], ["Ethernan", 3, "MD"], ["Kessog", 3, "MD"], ["Blane", 3, "MD"], ["Comgall", 3, "MD"],
    ["Magnus", 3, "MD"], ["Duthac", 3, "MD"], ["Baithene", 3, "MD"], ["Bega", 3, "MD"], ["Andrew", 10, "MD"]
  ],
  "irish": [
    ["Patrick", 10, "MD"], ["Brigid", 10, "MD"], ["Columba", 10, "MD"], ["Brendan", 10, "MD"], ["Kevin", 10, "MD"],
    ["Declan", 7, "MD"], ["Finbar", 7, "MD"], ["Malachy", 7, "MD"], ["Laurence O'Toole", 7, "MD"], ["Comgall", 7, "MD"],
    ["Aidan", 5, "MD"], ["Senan", 5, "MD"], ["Enda", 5, "MD"], ["Ita", 5, "MD"], ["Dympna", 5, "MD"],
    ["Gobnait", 5, "MD"], ["Attracta", 3, "MD"], ["Fintan", 3, "MD"], ["Colman", 3, "MD"], ["Kieran", 3, "MD"],
    ["Molaise", 3, "MD"], ["Mochua", 3, "MD"], ["Canice", 3, "MD"], ["Fursey", 3, "MD"], ["Fiacre", 3, "MD"]
  ],
  "cornish": [
    ["Piran", 10, "MD"], ["Petroc", 10, "MD"], ["Constantine", 10, "MD"], ["Mawgan", 10, "MD"], ["Ruan", 10, "MD"],
    ["Tudy", 7, "MD"], ["Budoc", 7, "MD"], ["Cadoc", 7, "MD"], ["Kea", 7, "MD"], ["Germoe", 7, "MD"],
    ["Gluvias", 5, "MD"], ["Neot", 5, "MD"], ["Samson", 5, "MD"], ["Winnoc", 5, "MD"], ["Cleer", 5, "MD"],
    ["Morwenna", 5, "MD"], ["Wenna", 3, "MD"], ["Newlina", 3, "MD"], ["Ia", 3, "MD"], ["Keyne", 3, "MD"],
    ["Breaca", 3, "MD"], ["Endelienta", 3, "MD"], ["Elwyn", 3, "MD"], ["Mabena", 3, "MD"], ["Meriadoc", 3, "MD"]
  ],
  "anglo-saxon": [
    ["Aidan", 10, "MD"], ["Bede", 10, "MD"], ["Cuthbert", 10, "MD"], ["Wilfrid", 10, "MD"], ["Oswald", 10, "MD"],
    ["Chad", 7, "MD"], ["Dunstan", 7, "MD"], ["Swithun", 7, "MD"], ["Aldhelm", 7, "MD"], ["Botolph", 7, "MD"],
    ["Guthlac", 5, "MD"], ["Edmund", 5, "MD"], ["Alphege", 5, "MD"], ["Cedd", 5, "MD"], ["Etheldreda", 5, "MD"],
    ["Hilda", 5, "MD"], ["Ebba", 3, "MD"], ["Frideswide", 3, "MD"], ["Ethelburga", 3, "MD"], ["Werburga", 3, "MD"],
    ["Mildred", 3, "MD"], ["Kenelm", 3, "MD"], ["Birinus", 3, "MD"], ["Edith", 3, "MD"]
  ],
  "norman-british": [
    ["Thomas Becket", 10, "MD"], ["Edmund", 10, "MD"], ["Dunstan", 10, "MD"], ["Cuthbert", 10, "MD"], ["Alban", 10, "MD"],
    ["Botolph", 7, "MD"], ["Swithun", 7, "MD"], ["Chad", 7, "MD"], ["Aidan", 7, "MD"], ["Hugh", 7, "MD"],
    ["Anselm", 5, "MD"], ["Wilfrid", 5, "MD"], ["Oswald", 5, "MD"], ["Edward", 5, "MD"], ["Etheldreda", 5, "MD"],
    ["Frideswide", 5, "MD"], ["Hilda", 3, "MD"], ["Mildred", 3, "MD"], ["Werburga", 3, "MD"], ["Bede", 3, "MD"],
    ["Columba", 3, "MD"], ["Margaret", 5, "MD"], ["Katherine", 3, "MD"], ["Agnes", 5, "MD"], ["Ursula", 3, "MD"],
    ["George", 10, "MD"], ["Cecilia", 5, "MD"], ["Helena", 5, "MD"], ["John the Baptist", 5, "MD"]
  ],
  "french": [
    ["Martin", 10, "MD"], ["Denis", 10, "MD"], ["Hilaire", 10, "MD"], ["Genevieve", 10, "MD"], ["Radegonde", 10, "MD"],
    ["Louis", 7, "MD"], ["Remi", 7, "MD"], ["Germain", 7, "MD"], ["Bernard", 7, "MD"], ["Eloi", 7, "MD"],
    ["Medard", 5, "MD"], ["Aignan", 5, "MD"], ["Loup", 5, "MD"], ["Honorat", 5, "MD"], ["Cesaire", 5, "MD"],
    ["Yves", 5, "MD"], ["Maclou", 3, "MD"], ["Wandrille", 3, "MD"], ["Philibert", 3, "MD"], ["Leger", 3, "MD"],
    ["Odile", 3, "MD"], ["Foy", 3, "MD"], ["Quentin", 3, "MD"], ["Sernin", 3, "MD"], ["Joan", 3, "ST"],
    ["Therese", 3, "MO"], ["Bernadette", 3, "MO"], ["Francis", 5, "MD"], ["Vincent", 3, "MD"], ["Benedict", 5, "MD"],
    ["Dominic", 5, "MD"], ["Joseph", 5, "MD"], ["John the Baptist", 5, "MD"]
  ],
  "german": [
    ["Boniface", 10, "MD"], ["Elisabeth", 10, "MD"], ["Hildegard", 10, "MD"], ["Ulrich", 10, "MD"], ["Willibald", 10, "MD"],
    ["Kilian", 7, "MD"], ["Gall", 7, "MD"], ["Otmar", 7, "MD"], ["Wolfgang", 7, "MD"], ["Bruno", 7, "MD"],
    ["Norbert", 5, "MD"], ["Konrad", 5, "MD"], ["Bernward", 5, "MD"], ["Adalbert", 5, "MD"], ["Ansgar", 5, "MD"],
    ["Lambert", 5, "MD"], ["Gertrud", 3, "MD"], ["Hedwig", 3, "MD"], ["Kunigunde", 3, "MD"], ["Walburga", 3, "MD"],
    ["Ottilie", 3, "MD"], ["Corbinian", 3, "MD"], ["Emmeram", 3, "MD"], ["Liborius", 3, "MD"], ["Sebaldus", 3, "MD"],
    ["Heribert", 3, "MD"], ["Albert", 3, "MD"], ["Edith Stein", 3, "MO"]
  ],
  "dutch": [
    ["Willibrord", 10, "MD"], ["Servatius", 10, "MD"], ["Lebuin", 10, "MD"], ["Ludger", 10, "MD"], ["Bavo", 10, "MD"],
    ["Lambert", 7, "MD"], ["Gertrude", 7, "MD"], ["Amand", 7, "MD"], ["Remaclus", 7, "MD"], ["Odulf", 7, "MD"],
    ["Boniface", 5, "MD"], ["Plechelm", 5, "MD"], ["Wiro", 5, "MD"], ["Otger", 5, "MD"], ["Adalbert", 5, "MD"],
    ["Jeron", 5, "MD"], ["Werenfried", 3, "MD"], ["Engelmund", 3, "MD"], ["Radboud", 3, "MD"], ["Frederick", 3, "MD"],
    ["Wulfram", 3, "MD"], ["Hubert", 3, "MD"], ["Marchelm", 3, "MD"], ["Liduina", 3, "MD"], ["Titus", 3, "MO"],
    ["Ursula", 3, "MD"], ["Peter", 5, "MD"]
  ],
  "italian": [
    ["Catherine of Siena", 10, "MD"], ["Clare", 10, "MD"], ["Ambrose", 10, "MD"], ["Januarius", 10, "MD"], ["Rosalia", 10, "EM"],
    ["Zeno", 7, "MD"], ["Petronius", 7, "MD"], ["Gaudentius", 7, "MD"], ["Frediano", 7, "MD"], ["Geminianus", 7, "MD"],
    ["Ubaldus", 5, "MD"], ["Agatha", 5, "MD"], ["Syrus", 5, "MD"], ["Prosdocimus", 5, "MD"], ["Romuald", 5, "MD"],
    ["John Gualbert", 5, "MD"], ["Ranieri", 3, "MD"], ["Bernardine", 3, "MD"], ["Apollinaris", 3, "MD"], ["Vigilius", 3, "MD"],
    ["Ansanus", 3, "MD"], ["Charles Borromeo", 3, "EM"], ["Philip Neri", 3, "EM"], ["Frances of Rome", 3, "MD"], ["Rita", 3, "MD"],
    ["John Bosco", 3, "MO"], ["Gianna", 3, "MO"], ["Pio", 3, "MO"], ["Francis", 10, "MD"], ["Benedict", 10, "MD"],
    ["Anthony", 10, "MD"], ["Bernard", 3, "MD"], ["Dominic", 5, "MD"], ["Bonaventure", 3, "MD"], ["Thomas Aquinas", 3, "MD"],
    ["Lucy", 10, "MD"], ["Joseph", 5, "MD"]
  ],
  "spanish": [
    ["Isidore", 10, "MD"], ["Ildefonsus", 10, "MD"], ["Vincent", 10, "MD"], ["Eulalia", 10, "MD"], ["Leander", 10, "MD"],
    ["Fructuosus", 7, "MD"], ["Millan", 7, "MD"], ["Braulio", 7, "MD"], ["Eugene", 7, "MD"], ["Justa", 7, "MD"],
    ["Rufina", 5, "MD"], ["Emeterius", 5, "MD"], ["Celedonius", 5, "MD"], ["Casilda", 5, "MD"], ["Dominic of Silos", 5, "MD"],
    ["Orosia", 5, "MD"], ["Leocadia", 3, "MD"], ["Torquatus", 3, "MD"], ["Pelagius", 3, "MD"], ["Eulogius", 3, "MD"],
    ["Froilan", 3, "MD"], ["Atilanus", 3, "MD"], ["Julian", 3, "MD"], ["Teresa", 3, "EM"], ["Ignatius", 3, "EM"],
    ["Ferdinand", 3, "EM"], ["Peter of Alcantara", 3, "EM"], ["Thomas of Villanova", 3, "EM"], ["Josemaria", 3, "MO"], ["Dominic", 5, "MD"],
    ["Francis", 5, "MD"], ["Joseph", 5, "MD"], ["Anthony", 5, "MD"], ["John the Baptist", 5, "MD"], ["James", 10, "MD"],
    ["Mary", 5, "MD"]
  ],
  "portuguese": [
    ["Vincent", 10, "MD"], ["Teotonius", 10, "MD"], ["Fructuosus", 10, "MD"], ["Martin", 5, "MD"], ["Rudesind", 10, "MD"],
    ["Mamede", 10, "MD"], ["Gerald", 7, "MD"], ["Victor", 7, "MD"], ["Iria", 7, "MD"], ["Quiteria", 7, "MD"],
    ["Senhorinha", 7, "MD"], ["Verissimus", 5, "MD"], ["Maxima", 5, "MD"], ["Julia", 5, "MD"], ["Peter of Rates", 5, "MD"],
    ["Ovidius", 5, "MD"], ["Torpes", 5, "MD"], ["Mantius", 3, "MD"], ["Sisenandus", 3, "MD"], ["Isabel", 3, "MD"],
    ["John of God", 3, "EM"], ["Nuno", 3, "MD"], ["Beatriz", 3, "MO"], ["John de Brito", 3, "ST"], ["Anthony", 10, "MD"],
    ["Francis", 5, "MD"], ["Teresa", 3, "EM"], ["Joseph", 5, "MD"],
    ["Mary", 5, "MD"]
  ],
  "slavic": [
    ["Cyril", 10, "MD"], ["Methodius", 10, "MD"], ["Wenceslas", 10, "MD"], ["Vladimir", 10, "MD"], ["Stanislaus", 10, "MD"],
    ["Adalbert", 7, "MD"], ["Sava", 7, "MD"], ["Olga", 7, "MD"], ["Sergius", 7, "MD"], ["Boris", 7, "MD"],
    ["Gleb", 5, "MD"], ["Ludmila", 5, "MD"], ["Theodosius", 5, "MD"], ["Anthony of the Caves", 5, "MD"], ["Clement of Ohrid", 5, "MD"],
    ["Naum", 5, "MD"], ["John of Rila", 3, "MD"], ["Procopius", 3, "MD"], ["Gorazd", 3, "MD"], ["Simeon", 3, "MD"],
    ["Cyril of Turov", 3, "MD"], ["Alexander Nevsky", 3, "MD"], ["Stephen of Perm", 3, "MD"], ["Parascheva", 3, "MD"], ["Casimir", 3, "MD"],
    ["Hyacinth", 3, "MD"], ["Dmitry", 3, "ST"], ["Josaphat", 3, "EM"], ["Seraphim", 3, "ST"], ["Maximilian", 3, "MO"],
    ["Faustina", 3, "MO"], ["John of Kronstadt", 3, "MO"], ["Matrona", 3, "MO"], ["Jadwiga", 3, "MD"], ["Nicholas", 10, "MD"],
    ["Barbara", 5, "MD"]
  ],
  "scandinavian": [
    ["Olaf", 10, "MD"], ["Knut", 10, "MD"], ["Erik", 10, "MD"], ["Magnus", 10, "MD"], ["Sunniva", 10, "MD"],
    ["Anskar", 7, "MD"], ["Birgitta", 7, "MD"], ["Henrik", 7, "MD"], ["Sigfrid", 7, "MD"], ["Thorlak", 7, "MD"],
    ["Hallvard", 5, "MD"], ["Eskil", 5, "MD"], ["Rimbert", 5, "MD"], ["Willibrord", 5, "MD"], ["Elin", 5, "MD"],
    ["Gudmund", 5, "MD"], ["Thorfinn", 3, "MD"], ["Botolph", 3, "MD"], ["Ragnhild", 3, "MD"], ["Kjeld", 3, "MD"],
    ["Katarina of Vadstena", 3, "MD"], ["Nicholas", 5, "MD"],
    ["Lucy", 5, "MD"]
  ],
  "byzantine": [
    ["Basil", 10, "AN"], ["Gregory", 10, "MD"], ["Athanasius", 10, "MD"], ["Demetrius", 10, "AN"], ["Spyridon", 10, "AN"],
    ["Helena", 5, "AN"], ["John Chrysostom", 7, "AN"], ["Eleftherios", 7, "MD"], ["Paraskevi", 7, "MD"], ["Marina", 7, "MD"],
    ["Theodore", 7, "AN"], ["Panteleimon", 5, "MD"], ["Charalambos", 5, "MD"], ["Tryphon", 5, "MD"], ["Cosmas", 5, "AN"],
    ["Damian", 5, "AN"], ["Euphemia", 5, "AN"], ["Symeon Stylites", 3, "AN"], ["Euthymius", 3, "AN"], ["Polycarp", 3, "AN"],
    ["Eustathius", 3, "MD"], ["Sabbas", 3, "MD"], ["Romanos", 3, "MD"], ["Maximus", 3, "MD"], ["John of Damascus", 3, "MD"],
    ["Andrew of Crete", 3, "MD"], ["Phanourios", 3, "EM"], ["Gerasimus", 3, "EM"], ["Dionysios", 3, "EM"], ["Nektarios", 3, "MO"],
    ["Porphyrios", 3, "MO"], ["Paisios", 3, "MO"], ["Silouan", 3, "MO"], ["Ignatius", 3, "AN"], ["Thekla", 3, "AN"],
    ["Menas", 3, "AN"], ["Sergius", 3, "AN"], ["Mamas", 3, "AN"], ["Phocas", 3, "AN"],
    ["Babylas", 3, "AN"], ["Anthony", 5, "AN"], ["Nicholas", 5, "MD"], ["George", 5, "AN"], ["Catherine", 5, "MD"],
    ["Barbara", 5, "MD"], ["Photini", 3, "MD"]
  ],
  "ethiopian": [
    ["Frumentius", 10, "MD"], ["Aregawi", 10, "MD"], ["Pantelewon", 10, "MD"], ["Garima", 10, "MD"], ["Aftse", 10, "MD"],
    ["Alef", 7, "MD"], ["Sehma", 7, "MD"], ["Guba", 7, "MD"], ["Liqanos", 7, "MD"], ["Yimata", 7, "MD"],
    ["Abreha", 5, "MD", "?"], ["Atsbeha", 5, "MD", "?"], ["Yared", 5, "MD"], ["Kaleb", 5, "MD"], ["Lalibela", 5, "MD"],
    ["Tekle Haymanot", 5, "MD"], ["Gebre Menfes Kidus", 3, "MD"], ["Ewostatewos", 3, "MD"], ["Iyasus Moa", 3, "MD"], ["Samuel of Waldebba", 3, "MD"],
    ["Zena Marqos", 3, "MD"], ["Kristos Samra", 3, "MD"], ["Walatta Petros", 3, "EM"], ["George", 10, "MD"], ["Hanna", 5, "MD"],
    ["Mary", 5, "MD"], ["Michael", 5, "MD"], ["Gabriel", 5, "MD"], ["John the Baptist", 5, "MD"], ["Peter", 5, "MD"],
    ["Paul", 5, "MD"]
  ],
  "egyptian": [
    ["Pachomius", 10, "MD"], ["Shenouda", 10, "MD"], ["Antony", 10, "MD"], ["Macarius", 10, "MD"], ["Athanasius", 10, "MD"],
    ["Paul the Hermit", 7, "MD"], ["Cyril", 7, "MD"], ["Dioscorus", 7, "MD"], ["Menas", 7, "MD"], ["Peter of Alexandria", 7, "MD"],
    ["Demiana", 5, "MD"], ["Bishoy", 5, "MD"], ["John the Short", 5, "MD"], ["Moses the Black", 5, "MD"], ["Arsenius", 5, "MD"],
    ["Sisoes", 5, "MD"], ["Poemen", 3, "MD"], ["Barsum", 3, "MD"], ["Verena", 3, "MD"], ["Maurice", 3, "MD"],
    ["Abanoub", 3, "MD"], ["Mark", 10, "MD"], ["George", 5, "MD"], ["Mary", 5, "MD"], ["Michael", 5, "MD"]
  ],
};

/** The saints colonial towns of New Spain and Peru were commonly dedicated to: one base, shared by the three. */
export const COLONIAL_BASE = [
    ["Mary", 5, "EM"], ["John the Baptist", 5, "EM"], ["Michael", 5, "EM"], ["Gabriel", 5, "EM"], ["Peter", 5, "EM"],
    ["Paul", 5, "EM"], ["James", 5, "EM"], ["Andrew", 5, "EM"], ["Matthew", 5, "EM"], ["Bartholomew", 5, "EM"],
    ["Thomas", 5, "EM"], ["Philip", 5, "EM"], ["Sebastian", 7, "EM"], ["Lawrence", 7, "EM"], ["Louis", 7, "EM"],
    ["Anthony of Padua", 7, "EM"], ["Francis", 7, "EM"], ["Dominic", 7, "EM"], ["Augustine", 7, "EM"], ["Bernardino", 7, "EM"],
    ["Joseph", 4, "EM"], ["Anne", 4, "EM"], ["Catherine", 4, "EM"], ["Barbara", 4, "EM"], ["Nicholas", 4, "EM"],
    ["Martin", 4, "EM"], ["Christopher", 4, "EM"], ["Jerome", 4, "EM"], ["Clare", 4, "EM"], ["Lucy", 4, "EM"],
    ["Monica", 4, "EM"], ["Isidore the Farmer", 4, "EM"], ["Teresa", 4, "EM"], ["Ignatius", 4, "EM"], ["Francis Xavier", 4, "EM"]
  ];

/** Each colonial culture's regional saints, on top of the base. */
export const COLONIAL_REGIONAL = {
  "aztec": [
    ["Hippolytus", 10, "EM"], ["Philip of Jesus", 10, "EM"], ["Juan Diego", 10, "MO"]
  ],
  "maya": [
    ["Ildefonsus", 10, "EM"], ["Peter of Betancur", 10, "MO"]
  ],
  "andean": [
    ["Rose of Lima", 10, "EM"], ["Francis Solano", 10, "EM"], ["Toribius", 10, "EM"], ["Martin de Porres", 10, "ST"], ["Juan Macias", 10, "ST"]
  ],
};
