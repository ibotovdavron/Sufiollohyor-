/* Milliy sertifikat · Ona tili va adabiyot — variant generatori.
   Savollar sayt uchun mualliflik asosida tuzilgan: imlo qoidalari, faol sinonim/paronim ro‘yxatlari,
   o‘zlashma so‘zlar lug‘ati va adabiyot faktlari asosida har bir variant tasodifiy yig‘iladi.
   Tuzilish (agentlik spetsifikatsiyasi bo‘yicha):
     1–12  Tilshunoslik nazariyasi (yopiq)      13–17  Adabiyot nazariyasi va tarixi (yopiq)
     18–32 O‘qish savodxonligi (yopiq, matnlar)  33–44  Lingvistik va badiiy tahlil (ochiq, yozma)
     45    Yozish savodxonligi — esse */
(() => {
  "use strict";
  function rng(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  let R = Math.random;
  const pick = (a) => a[Math.floor(R() * a.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (a, k) => shuffle(a).slice(0, k);
  /** Yopiq test: wrongs — massiv yoki chalg‘ituvchi yasovchi funksiya (takrorlanmaguncha chaqiriladi) */
  function mc(right, wrongs) {
    const seen = new Set([right]), ws = [];
    const add = (w) => { if (w && !seen.has(w) && ws.length < 3) { seen.add(w); ws.push(w); } };
    if (typeof wrongs === "function") for (let i = 0; i < 60 && ws.length < 3; i++) add(wrongs());
    else wrongs.forEach(add);
    const opts = shuffle([right, ...ws]); return { opts, a: opts.indexOf(right) };
  }
  const U = (s) => `<u>${s}</u>`;

  // ============================ MA’LUMOTLAR ============================
  // Imlo: [to‘g‘ri, xato, xato turi]
  const IMLO = [
    ["ta’sir", "tasir", "tutuq"], ["mas’ul", "masul", "tutuq"], ["san’at", "sanat", "tutuq"], ["jur’at", "jurat", "tutuq"], ["ta’lim", "talim", "tutuq"],
    ["ma’no", "mano", "tutuq"], ["e’tibor", "etibor", "tutuq"], ["she’riyat", "sheriyat", "tutuq"], ["sun’iy", "suniy", "tutuq"], ["ma’rifat", "marifat", "tutuq"],
    ["hayot", "xayot", "hx"], ["xursand", "hursand", "hx"], ["harakat", "xarakat", "hx"], ["mehnat", "mexnat", "hx"], ["hikoya", "xikoya", "hx"],
    ["shahar", "shaxar", "hx"], ["ahamiyat", "axamiyat", "hx"], ["mahalla", "maxalla", "hx"], ["mustahkam", "mustaxkam", "hx"], ["sahifa", "saxifa", "hx"],
    ["muhabbat", "muxabbat", "hx"], ["xotira", "hotira", "hx"], ["xizmat", "hizmat", "hx"], ["xabar", "habar", "hx"], ["qahramon", "qaxramon", "hx"],
    ["tahlil", "taxlil", "hx"], ["ehtiyot", "extiyot", "hx"], ["hurmat", "xurmat", "hx"],
    ["kitob", "kitop", "undosh"], ["maktab", "maktap", "undosh"], ["javob", "javop", "undosh"], ["sabab", "sabap", "undosh"], ["hisob", "hisop", "undosh"], ["savob", "savop", "undosh"],
    ["muhim", "muhum", "unli"], ["fikr", "fikir", "unli"], ["ilm", "ilim", "unli"], ["nasr", "nasir", "unli"], ["sabr", "sabir", "unli"], ["aql", "aqil", "unli"], ["shukr", "shukur", "unli"], ["jamiyat", "jamiat", "unli"],
    ["qabulxona", "qabul xona", "qoshib"], ["xushxabar", "xush xabar", "qoshib"], ["birpas", "bir pas", "qoshib"], ["ommabop", "omma bop", "qoshib"], ["kinoteatr", "kino teatr", "qoshib"],
    ["hamkasb", "ham kasb", "qoshib"], ["qayerda", "qay yerda", "qoshib"], ["Mirzacho‘l", "Mirza cho‘l", "qoshib"], ["keldimi", "keldi mi", "qoshib"],
    ["hech kim", "hechkim", "ajratib"], ["har kuni", "harkuni", "ajratib"], ["sotib oldi", "sotiboldi", "ajratib"], ["nuqtayi nazar", "nuqtayinazar", "ajratib"], ["shu bilan", "shubilan", "ajratib"], ["yildan yilga", "yildanyilga", "ajratib"],
    ["el-yurt", "el yurt", "chiziqcha"], ["qip-qizil", "qipqizil", "chiziqcha"], ["9-sinf", "9 sinf", "chiziqcha"], ["sen-chi", "senchi", "chiziqcha"], ["do‘st-u dushman", "do‘stu dushman", "chiziqcha"], ["uyma-uy", "uymauy", "chiziqcha"], ["kecha-kunduz", "kecha kunduz", "chiziqcha"],
  ];
  const IMLO_TUR = { tutuq: "Tutuq belgisi bilan bog‘liq xato", hx: "H va x undoshlari bilan bog‘liq xato", undosh: "Jarangli-jarangsiz undosh bilan bog‘liq xato", unli: "Unli tovush orttirilishi bilan bog‘liq xato",
    qoshib: "Qo‘shib yozish bilan bog‘liq xato", ajratib: "Ajratib yozish bilan bog‘liq xato", chiziqcha: "Chiziqcha bilan bog‘liq xato" };
  const IMLO_RULE = { tutuq: "arabcha so‘zlarda ayn/hamza o‘rnida tutuq belgisi (’) yoziladi", hx: "so‘zning asl talaffuzi bo‘yicha h yoki x yoziladi", undosh: "so‘z oxirida jarangli undosh (b, d, g) yozuvda saqlanadi",
    unli: "fikr, ilm, sabr kabi so‘zlarga ortiqcha unli qo‘shilmaydi", qoshib: "-xona, -bop, xush-, ham- bilan yasalgan so‘zlar, -mi yuklamasi qo‘shib yoziladi", ajratib: "hech, har so‘zlari, qo‘shma fe’l qismlari, ko‘makchilar ajratib yoziladi", chiziqcha: "juft so‘zlar, kuchaytirma so‘zlar, -chi, -u yuklamalari, arab raqamli tartib son chiziqcha bilan yoziladi" };

  // Faol sinonimlar (berilgan ro‘yxatdan)
  const SIN = [
    ["avvalgi", "oldingi", "ilgarigi", "burungi", "sobiq"], ["ayon", "ravshan", "ma’lum"], ["ayriliq", "judolik", "hijron", "hajr", "firoq"], ["ayyor", "mug‘ombir", "hiylagar", "quv"],
    ["azim", "ulkan", "haybatli", "bahaybat"], ["azob", "aziyat", "jafo", "zahmat", "uqubat", "iztirob"], ["ataylab", "atayin", "jo‘rttaga", "qasddan"], ["atigi", "bor-yo‘g‘i"],
    ["attang", "afsus", "nadomat", "taassuf"], ["arang", "zo‘rg‘a", "bazo‘r"], ["arg‘imchoq", "halinchak"], ["anqov", "merov", "ovsar", "laqma"], ["bahs", "tortishuv", "munozara", "mubohasa"],
    ["bajarmoq", "ado etmoq", "bitirmoq", "o‘rinlamoq"], ["usta", "ustamon", "bilag‘on", "epchil", "chaqqon"], ["baxt", "iqbol", "tole", "saodat"], ["bayroq", "yalov", "tug‘"],
    ["bechora", "sho‘rlik", "notavon", "ojiz"], ["erka", "arzanda", "tantiq"], ["fahm", "farosat", "zehn", "idrok"], ["foyda", "naf", "manfaat"], ["gangimoq", "dovdiramoq", "esankiramoq"],
    ["gapdon", "so‘zamol", "notiq"], ["gavdali", "jussali", "barvasta", "norg‘ul"], ["guvoh", "shohid"], ["hassa", "aso"], ["husn", "chiroy", "ko‘rk"], ["in", "uya", "oshyon"],
    ["kasal", "betob", "bemor", "xasta"], ["kechirim", "uzr", "afv"], ["maosh", "oylik", "moyana"], ["odat", "rasm", "taomil", "udum"], ["oson", "yengil", "o‘ng‘ay"], ["ozod", "erkin", "hur"],
    ["qamal", "qurshov", "musohara"], ["soya", "ko‘lanka", "ko‘laga"], ["tarjimon", "tilmoch"], ["tayyor", "muhayyo", "shay"], ["tomchi", "qatra", "chakka"], ["urush", "jang", "muhoraba"],
    ["xalq", "xaloyiq", "el", "ulus"], ["xavf", "xatar", "tahlika"], ["o‘jar", "qaysar", "tixir"], ["o‘ch", "qasos", "intiqom"], ["shamol", "shabada", "yel", "sabo"], ["chang", "gard", "g‘ubor", "to‘zon"],
  ];
  // Faol paronimlar: [so‘z, ma’no] juftliklari
  const PAR = [
    [["obro‘", "e’tibor, hurmat"], ["abro‘", "qosh"]], [["abzal", "otning egar-jabdug‘i"], ["afzal", "a’lo, yaxshiroq"]], [["adib", "yozuvchi"], ["adip", "to‘n mag‘zi (chetiga tikiladigan jiyak)"]],
    [["ahl", "bir soha odamlari"], ["ahil", "totuv, inoq"]], [["amr", "buyruq"], ["amir", "podsho, hukmdor"]], [["asl", "haqiqiy"], ["asil", "a’lo sifatli"]], [["ayon", "ma’lum, ravshan"], ["a’yon", "amaldorlar"]],
    [["azm", "qat’iy qaror"], ["azim", "ulkan, g‘oyat katta"]], [["bob", "kitob qismi"], ["bop", "munosib, mos"]], [["burj", "yulduz turkumi"], ["burch", "majburiyat"]], [["darz", "yoriq"], ["dars", "mashg‘ulot"]],
    [["devon", "she’rlar to‘plami"], ["divan", "mebel turi"]], [["ganj", "boylik, xazina"], ["ganch", "suvoq materiali"]], [["kaft", "qo‘lning ichki tomoni"], ["kift", "yelka"]],
    [["nufuz", "obro‘, e’tibor"], ["nufus", "aholi"]], [["qal’a", "mudofaa devori bilan o‘ralgan shahar"], ["qala", "o‘tinni taxla"]], [["qari", "keksa"], ["qa’ri", "chuqur yeri, osti"]],
    [["surat", "rasm"], ["sur’at", "tezlik"]], [["qurt", "hasharot"], ["qurut", "suzmaning quritilgani"]], [["tanbur", "cholg‘u asbobi"], ["tambur", "vagon bo‘lmasi"]], [["tana", "gavda"], ["ta’na", "gina, kudurat"]],
    [["tarif", "baholar ko‘rsatkichi"], ["ta’rif", "tavsif, tasvir"]], [["tub", "tag, ost"], ["tup", "o‘simlikning har donasi"]], [["uzuk", "taqinchoq"], ["uzik", "uzilgan"]], [["xiyla", "ancha"], ["hiyla", "makr"]],
    [["xush", "yaxshi"], ["hush", "ong, aql"]], [["sher", "yirtqich hayvon"], ["she’r", "vazn va qofiyali badiiy asar"]], [["shox", "daraxt shoxi"], ["shoh", "podsho"]], [["hol", "ahvol"], ["xol", "badandagi tug‘ma dog‘"]],
  ];
  // Paronim gaplar: [gap, javob, juftlik]
  const PARGAP = [
    ["Kitobning uchinchi ___i ayniqsa qiziqarli yozilgan.", "bob", "bob / bop"], ["Bu ko‘ylak to‘yga ayni ___ ekan.", "bop", "bob / bop"],
    ["Bog‘dagi olmalarni ___ yeb qo‘yibdi.", "qurt", "qurt / qurut"], ["Buvim ___ tayyorlab, qishga g‘amlab qo‘ydi.", "qurut", "qurt / qurut"],
    ["Poyezd katta ___ bilan yelib borardi.", "sur’at", "surat / sur’at"], ["Devorga oilaviy ___ ilib qo‘yildi.", "surat", "surat / sur’at"],
    ["Shoirning yangi ___i nashrdan chiqdi.", "devon", "devon / divan"], ["Mehmonxonaga yangi yumshoq ___ qo‘yildi.", "divan", "devon / divan"],
    ["U sinfdoshlari orasida katta ___ga ega.", "obro‘", "obro‘ / abro‘"], ["Shahar ___i yildan yilga ko‘paymoqda.", "nufus", "nufuz / nufus"],
    ["Olimning xalqaro miqyosdagi ___i baland.", "nufuz", "nufuz / nufus"], ["Qadimiy ___ning devorlari hamon mustahkam turibdi.", "qal’a", "qal’a / qala"],
    ["Bu oila juda ___ yashaydi, hech qachon janjal qilmaydi.", "ahil", "ahl / ahil"], ["Ilm ___i xalqaro anjumanga yig‘ildi.", "ahl", "ahl / ahil"],
    ["Ota-onani hurmat qilish har bir farzandning ___idir.", "burch", "burj / burch"], ["Devorga ___ ketibdi, uni tezda tuzatish kerak.", "darz", "darz / dars"],
    ["Tilla ___ barmog‘imga kichiklik qildi.", "uzuk", "uzik / uzuk"], ["Bu ishni bajarishning eng ___ yo‘lini tanladik.", "afzal", "abzal / afzal"],
    ["Hovlida uch ___ olma ko‘chati o‘sib turibdi.", "tup", "tub / tup"], ["Yozuvchi qahramon qiyofasining ___ini mahorat bilan bergan.", "ta’rif", "tarif / ta’rif"],
    ["Elektr energiyasining yangi ___lari e’lon qilindi.", "tarif", "tarif / ta’rif"], ["Ustoz mohir ___chi sifatida tanilgan, uning kuylari elga manzur.", "tanbur", "tanbur / tambur"],
  ];
  // O‘zlashma so‘zlar va muqobillari (berilgan lug‘atdan saralangan)
  const EKV = [
    ["advokat", ["himoyachi"]], ["agressiya", ["tajovuz"]], ["armiya", ["qo‘shin"]], ["dokument", ["hujjat"]], ["ekspert", ["mutaxassis"]], ["garantiya", ["kafolat"]], ["granitsa", ["chegara"]],
    ["instruksiya", ["yo‘riqnoma"]], ["kontrakt", ["shartnoma"]], ["konsultatsiya", ["maslahat"]], ["komitet", ["qo‘mita"]], ["lider", ["yetakchi", "rahbar"]], ["ministr", ["vazir"]],
    ["neytralitet", ["betaraflik"]], ["ofitser", ["zobit"]], ["protokol", ["bayonnoma"]], ["respublika", ["jumhuriyat"]], ["rezolyutsiya", ["qaror"]], ["soldat", ["askar"]], ["suverenitet", ["mustaqillik"]],
    ["yurist", ["huquqshunos"]], ["avtor", ["muallif"]], ["analiz", ["tahlil"]], ["argument", ["dalil"]], ["dialog", ["suhbat"]], ["effektiv", ["samarali"]], ["eksperiment", ["tajriba"]],
    ["entsiklopediya", ["qomus"]], ["epilog", ["xotima"]], ["faktor", ["omil"]], ["funksiya", ["vazifa"]], ["gipoteza", ["taxmin"]], ["kategoriya", ["turkum"]], ["kommentariy", ["sharh"]],
    ["konferensiya", ["anjuman"]], ["konflikt", ["to‘qnashuv"]], ["korrespondent", ["muxbir"]], ["kritika", ["tanqid"]], ["lektsiya", ["ma’ruza"]], ["metod", ["usul"]], ["norma", ["me’yor"]],
    ["omonim", ["shakldosh"]], ["orfografiya", ["imlo"]], ["personaj", ["qahramon"]], ["plan", ["reja"]], ["poeziya", ["she’riyat"]], ["praktika", ["amaliyot"]], ["prinsip", ["tamoyil"]],
    ["programma", ["dastur"]], ["proses", ["jarayon"]], ["protsent", ["foiz"]], ["proyekt", ["loyiha"]], ["proza", ["nasr"]], ["redaktor", ["muharrir"]], ["resenziya", ["taqriz"]],
    ["rezultat", ["natija"]], ["satira", ["hajviya"]], ["sinonim", ["ma’nodosh"]], ["sistema", ["tizim"]], ["stil", ["uslub"]], ["student", ["talaba"]], ["teoriya", ["nazariya"]], ["tragediya", ["fojia"]],
    ["aktual", ["dolzarb"]], ["biznesmen", ["tadbirkor"]], ["buxgalter", ["hisobchi"]], ["defitsit", ["tanqislik"]], ["filial", ["tarmoq"]], ["investor", ["sarmoyador"]], ["kliyent", ["mijoz"]],
    ["konkurensiya", ["raqobat"]], ["magazin", ["do‘kon"]], ["patriot", ["vatanparvar"]], ["pensiya", ["nafaqa"]], ["perspektiva", ["istiqbol"]], ["prognoz", ["bashorat"]], ["progress", ["taraqqiyot"]],
    ["reforma", ["isloh"]], ["sklad", ["ombor"]], ["sponsor", ["homiy"]], ["toleransiya", ["bag‘rikenglik"]], ["apteka", ["dorixona"]], ["diagnoz", ["tashxis"]], ["dieta", ["parhez"]],
    ["komanda", ["jamoa"]], ["pasiyent", ["bemor"]], ["psixolog", ["ruhshunos"]], ["sudya", ["hakam"]], ["trener", ["murabbiy"]], ["vaksinatsiya", ["emlash"]], ["vrach", ["shifokor"]], ["xirurg", ["jarroh"]],
    ["arxitektor", ["me’mor"]], ["injener", ["muhandis"]], ["kompozitor", ["bastakor"]], ["kosmos", ["koinot"]], ["melodiya", ["kuy"]], ["pilot", ["uchuvchi"]], ["remont", ["ta’mir"]],
    ["stansiya", ["bekat"]], ["shofyor", ["haydovchi"]], ["bilet", ["chipta"]], ["gostinitsa", ["mehmonxona"]], ["kolleksiya", ["to‘plam"]], ["kvalifikatsiya", ["malaka"]], ["menyu", ["taomnoma"]],
    ["parikmaxer", ["sartarosh"]], ["profesiya", ["kasb"]], ["suvenir", ["esdalik"]], ["tradisiya", ["an’ana"]], ["turist", ["sayyoh"]], ["kalendar", ["taqvim"]], ["karta", ["xarita"]],
    ["klimat", ["iqlim"]], ["planeta", ["sayyora"]], ["temperatura", ["harorat"]], ["fundament", ["poydevor"]], ["dialekt", ["sheva"]], ["distansiya", ["masofa"]], ["etika", ["axloq"]],
    ["fragment", ["parcha"]], ["global", ["umumjahon"]], ["gumanizm", ["insonparvarlik"]], ["konkret", ["aniq"]], ["lokal", ["mahalliy"]], ["verbal", ["og‘zaki"]], ["epizod", ["lavha"]],
  ];
  // Fe’l nisbatlari
  const NIS = {
    aniq: ["yozdi", "o‘qidi", "keldi", "ko‘rdi", "ishladi", "yugurdi", "bordi", "kuldi"],
    orttirma: ["o‘qitdi", "yozdirdi", "kuldirdi", "ichirdi", "kiydirdi", "tushirdi", "oqizdi", "yotqizdi", "keltirdi", "bildirdi"],
    majhul: ["yozildi", "o‘qildi", "qurildi", "berildi", "aytildi", "ekildi", "sotildi", "olindi"],
    "o‘zlik": ["yuvindi", "kiyindi", "cho‘mildi", "yasandi", "maqtandi", "bezandi"],
    birgalik: ["yozishdi", "kulishdi", "quchoqlashdi", "gaplashdi", "uchrashdi", "bahslashdi", "yordamlashdi", "ko‘rishdi"],
  };
  const NIS_SUF = { aniq: "maxsus qo‘shimchasiz", orttirma: "-t, -dir, -tir, -ir, -iz, -qiz qo‘shimchalari", majhul: "-il, -in qo‘shimchalari (harakat bajaruvchisi noma’lum)", "o‘zlik": "-in, -il, -n qo‘shimchalari (harakat bajaruvchining o‘ziga qaytadi)", birgalik: "-sh, -ish qo‘shimchalari" };
  // So‘z turkumlari
  const TUR = {
    ot: ["kitob", "daryo", "maktab", "shamol", "do‘stlik", "Toshkent", "bilim"], sifat: ["chiroyli", "qizil", "aqlli", "shirin", "mehnatkash", "keng", "tiniq"],
    ravish: ["ertaga", "piyoda", "atayin", "hozir", "asta-sekin", "yayov", "kechqurun"], olmosh: ["biz", "kim", "hamma", "o‘sha", "nima", "o‘zim", "kimdir"],
    son: ["yettinchi", "o‘nta", "yuz", "ming", "beshovlon", "uchinchi"], "fe’l": ["yugurmoq", "o‘qidi", "yozyapti", "kel", "ishlamoq", "bordi"],
    "bog‘lovchi": ["va", "lekin", "biroq", "chunki", "yoki", "hamda", "ammo"], "ko‘makchi": ["uchun", "bilan", "kabi", "sari", "haqida", "bo‘ylab", "singari"],
    yuklama: ["faqat", "hatto", "axir", "xuddi", "nahotki"], undov: ["voy", "ura", "ofarin", "hoy", "attang"], modal: ["albatta", "ehtimol", "shekilli", "aftidan", "darhaqiqat", "afsuski"],
  };
  const TUR_KO = { ot: "otlar", sifat: "sifatlar", ravish: "ravishlar", olmosh: "olmoshlar", son: "sonlar", "fe’l": "fe’llar", "bog‘lovchi": "bog‘lovchilar", "ko‘makchi": "ko‘makchilar", yuklama: "yuklamalar", undov: "undov so‘zlar", modal: "modal so‘zlar" };
  const YASAMA = ["ishchi", "bilimdon", "paxtakor", "kitobxon", "gulzor", "ishla", "aqlli", "sershovqin", "bemaza", "o‘quvchi", "bog‘bon", "sinfdosh", "temirchi", "tuzsiz", "kulgili", "qishloqdosh"];
  const TUB = ["kitob", "gul", "tosh", "qo‘l", "yer", "oq", "ko‘z", "suv", "non", "tog‘", "qor", "yo‘l", "bor", "kel"];
  const ANT = [["issiq", "sovuq"], ["katta", "kichik"], ["do‘st", "dushman"], ["kirmoq", "chiqmoq"], ["baland", "past"], ["keng", "tor"], ["yorug‘", "qorong‘i"], ["boy", "kambag‘al"], ["rost", "yolg‘on"],
    ["yaxshi", "yomon"], ["erta", "kech"], ["ko‘p", "oz"], ["eski", "yangi"], ["shirin", "achchiq"], ["quvonch", "qayg‘u"], ["kun", "tun"], ["aqlli", "nodon"], ["yaqin", "uzoq"], ["og‘ir", "yengil"], ["qattiq", "yumshoq"]];
  const FRAZ = [["qo‘li ochiq", "saxiy"], ["og‘zi qulog‘ida", "juda xursand"], ["tarvuzi qo‘ltig‘idan tushdi", "hafsalasi pir bo‘ldi"], ["qovun tushirdi", "noo‘rin ish qilib, uyatga qoldi"],
    ["ko‘z ochib yumguncha", "juda tez, bir lahzada"], ["ko‘zi to‘rt bo‘ldi", "intizor bo‘lib kutdi"], ["dumini tugdi", "qochib qoldi"], ["ipidan ignasigacha", "mayda-chuydasigacha, batafsil"],
    ["og‘zidan bol tomadi", "shirinso‘z"], ["qo‘li gul", "mohir, usta"], ["chakagi tinmaydi", "ko‘p gapiradi"], ["boshi qotdi", "nima qilishini bilmay qoldi"], ["ko‘kka ko‘tardi", "haddan tashqari maqtadi"],
    ["suv qilib ichib yuborgan", "juda puxta biladi"], ["ko‘ngli bo‘sh", "rahmdil, ta’sirchan"], ["yuragi so‘ndi", "umidi uzildi"], ["qulog‘iga quydi", "qayta-qayta uqtirdi"], ["tili qisiq", "aybi borligi uchun gapira olmaydi"]];
  const BOLAK = [
    ["Bolalar " + U("hovlida") + " to‘p o‘ynashdi.", "hol"], [U("Oqil") + " bola ota-onasini xursand qiladi.", "aniqlovchi"], ["Men " + U("kitobni") + " oxirigacha o‘qib chiqdim.", "to‘ldiruvchi"],
    [U("Shamol") + " tun bo‘yi tinmay esdi.", "ega"], ["Kecha havo juda " + U("sovuq edi") + ".", "kesim"], ["U musobaqada " + U("tez") + " yugurdi.", "hol"], ["Do‘stim menga uzun " + U("xat") + " yozdi.", "to‘ldiruvchi"],
    [U("Bizning") + " maktabimiz shahar markazida joylashgan.", "aniqlovchi"], ["Sayyohlar " + U("ertalab") + " yo‘lga chiqishdi.", "hol"], [U("Ukam") + " rasm chizishni yaxshi ko‘radi.", "ega"],
    ["Mening akam — " + U("shifokor") + ".", "kesim"], ["Ustoz " + U("o‘quvchilarga") + " yangi mavzuni tushuntirdi.", "to‘ldiruvchi"],
  ];
  const SODDA = ["Bolalar hovlida to‘p o‘ynashdi.", "Ertalab biz bog‘ga borib, ko‘chat ekdik.", "Kitob o‘qish insonni dono qiladi.", "Qishloqning chetida katta ko‘l bor.", "Sinfimiz o‘quvchilari tanlovda faol qatnashdi.", "Daryo bo‘yida qushlar tinmay sayrardi.", "Bobom har kuni tongda bog‘ni aylanib chiqadi."];
  const QOSHMA = ["Quyosh botdi, osmonda yulduzlar charaqlay boshladi.", "Men uni chaqirdim, lekin u eshitmadi.", "Agar havo ochiq bo‘lsa, biz tog‘ga chiqamiz.", "Shamol kuchaydi va daraxtlar chayqala boshladi.", "U shunday ishladiki, hamma hayron qoldi.", "Qor yog‘di, ko‘chalar oppoq bo‘ldi."];
  // Adabiyot
  const ASAR = [
    ["O‘tkan kunlar", "Abdulla Qodiriy", "roman"], ["Mehrobdan chayon", "Abdulla Qodiriy", "roman"], ["Kecha va kunduz", "Cho‘lpon", "roman"], ["Sarob", "Abdulla Qahhor", "roman"],
    ["Shum bola", "G‘afur G‘ulom", "qissa"], ["Navoiy", "Oybek", "roman"], ["Qutlug‘ qon", "Oybek", "roman"], ["Dunyoning ishlari", "O‘tkir Hoshimov", "qissa"], ["Ikki eshik orasi", "O‘tkir Hoshimov", "roman"],
    ["Padarkush", "Mahmudxo‘ja Behbudiy", "drama"], ["Oygul bilan Baxtiyor", "Hamid Olimjon", "doston"], ["Zaynab va Omon", "Hamid Olimjon", "doston"], ["Yulduzli tunlar", "Pirimqul Qodirov", "roman"],
    ["Ulug‘bek xazinasi", "Odil Yoqubov", "roman"], ["Sariq devni minib", "Xudoyberdi To‘xtaboyev", "roman"], ["Shaytanat", "Tohir Malik", "roman"], ["Chinor", "Asqad Muxtor", "roman"],
    ["Kelinlar qo‘zg‘oloni", "Said Ahmad", "komediya"], ["Abulfayzxon", "Abdurauf Fitrat", "tragediya"], ["Boburnoma", "Zahiriddin Muhammad Bobur", "memuar"], ["Qutadg‘u bilig", "Yusuf Xos Hojib", "doston"],
    ["Devonu lug‘atit turk", "Mahmud Koshg‘ariy", "lug‘at"], ["Hibat ul-haqoyiq", "Ahmad Yugnakiy", "doston"], ["Mahbub ul-qulub", "Alisher Navoiy", "nasriy asar"], ["Lison ut-tayr", "Alisher Navoiy", "doston"],
    ["Turkiy guliston yoxud axloq", "Abdulla Avloniy", "darslik"], ["Gul va Navro‘z", "Lutfiy", "doston"], ["Tanobchilar", "Muqimiy", "hajviy she’r"],
  ];
  const JANR_ACC = { roman: ["roman"], qissa: ["qissa", "povest"], drama: ["drama", "dramatik asar"], doston: ["doston"], komediya: ["komediya", "drama"], tragediya: ["tragediya", "fojia", "drama"] };
  const MUALLIF_ACC = (m) => { const p = m.split(" "); return [m, p[p.length - 1], ...(m === "Cho‘lpon" ? ["Abdulhamid Cho‘lpon", "Abdulhamid Sulaymon o‘g‘li Cho‘lpon"] : []), ...(m === "Oybek" ? ["Muso Toshmuhammad o‘g‘li Oybek"] : [])]; };
  const ATAMA = [
    ["Narsa yoki hodisani boshqasiga o‘xshatish asosida tasvirlash san’ati", ["tashbeh", "o‘xshatish"]], ["Narsa-hodisa belgisini haddan tashqari oshirib tasvirlash san’ati", ["mubolag‘a"]],
    ["Zid ma’noli so‘z va tushunchalarni qarama-qarshi qo‘yish san’ati", ["tazod", "zidlash"]], ["Jonsiz narsalarga inson xususiyatlarini ko‘chirib tasvirlash", ["tashxis", "jonlantirish"]],
    ["Jonsiz narsa yoki hayvonni gapirtirish san’ati", ["intoq"]], ["Mashhur tarixiy voqea, asar yoki afsonaga ishora qilish san’ati", ["talmeh"]], ["Shakldosh so‘zlar asosida so‘z o‘yini yaratish san’ati", ["tajnis"]],
    ["Qofiyadan keyin har baytda aynan takrorlanadigan so‘z yoki so‘zlar", ["radif"]], ["G‘azalning birinchi bayti", ["matla’", "matla"]], ["G‘azalning shoir taxallusi keltiriladigan so‘nggi bayti", ["maqta’", "maqta"]],
    ["To‘rt misradan iborat, a-a-b-a tarzida qofiyalanadigan, aruz vaznidagi falsafiy she’r", ["ruboiy"]], ["To‘rt misrali, qofiyasi tajnis asosida quriladigan turkiy she’riy shakl", ["tuyuq"]],
    ["Ikki misradan iborat mustaqil she’r", ["fard"]], ["Har bir bayti o‘zaro qofiyalanadigan (aa, bb, vv) yirik she’riy shakl", ["masnaviy"]], ["Har bir bandi besh misradan iborat she’riy shakl", ["muxammas"]],
    ["Misralardagi bo‘g‘inlar sonining tengligiga asoslangan she’r tizimi", ["barmoq", "barmoq vazni"]], ["Bo‘g‘inlarning cho‘ziq-qisqaligiga asoslangan mumtoz she’r tizimi", ["aruz", "aruz vazni"]],
    ["Asardagi ziddiyat boshlanadigan, voqealar chigallasha boshlaydigan qism", ["tugun"]], ["Asarda voqealar eng yuqori nuqtaga chiqadigan qism", ["kulminatsiya", "avj nuqta", "avj"]],
    ["Asardagi ziddiyat hal bo‘ladigan qism", ["yechim"]], ["Insonning ichki kechinmalari, his-tuyg‘ularini ifodalovchi adabiy tur", ["lirika", "lirik tur"]],
    ["Sahnada ijro etish uchun dialoglar asosida yoziladigan adabiy tur", ["drama", "dramatik tur"]], ["Voqealarni hikoya qilish orqali tasvirlovchi adabiy tur", ["epos", "epik tur", "epika"]],
  ];
  // Gap tahlili: [gap, ega, kesim]
  const GAPT = [
    ["Bahorda bog‘lardagi daraxtlar oppoq gulga burkandi.", ["daraxtlar"], ["burkandi", "gulga burkandi"]], ["Kecha kutubxonaga yangi kitoblar keltirildi.", ["kitoblar", "yangi kitoblar"], ["keltirildi"]],
    ["Quyosh tog‘lar ortidan sekin ko‘tarildi.", ["quyosh"], ["ko‘tarildi"]], ["Oqil inson har bir so‘zini o‘ylab gapiradi.", ["inson", "oqil inson"], ["gapiradi"]],
    ["Daryo bo‘yidagi qishloq juda go‘zal edi.", ["qishloq"], ["go‘zal edi", "juda go‘zal edi"]], ["Bizning sinfimiz tuman tanlovida g‘olib bo‘ldi.", ["sinfimiz"], ["g‘olib bo‘ldi"]],
    ["Ertalabdan beri mayda yomg‘ir yog‘yapti.", ["yomg‘ir", "mayda yomg‘ir"], ["yog‘yapti"]], ["Ustozning maslahatlari menga juda foydali bo‘ldi.", ["maslahatlari", "ustozning maslahatlari"], ["foydali bo‘ldi", "juda foydali bo‘ldi"]],
    ["Bog‘bon bobom har kuni tongda daraxtlarni sug‘oradi.", ["bobom", "bog‘bon bobom"], ["sug‘oradi"]], ["Sinfdoshlarim bayram kechasiga puxta tayyorlanishdi.", ["sinfdoshlarim"], ["tayyorlanishdi", "puxta tayyorlanishdi"]],
  ];
  // Morfem tahlili: [so‘z, o‘zak, qo‘shimchalar soni, izoh]
  const MORF = [
    ["uylarimizga", "uy", 3, "uy + lar + imiz + ga"], ["daftarlaringni", "daftar", 3, "daftar + lar + ing + ni"], ["gulzorlardagi", "gul", 4, "gul + zor + lar + da + gi"],
    ["ishchilarimiz", "ish", 3, "ish + chi + lar + imiz"], ["kitobxonlarga", "kitob", 3, "kitob + xon + lar + ga"], ["bog‘bonlarning", "bog‘", 3, "bog‘ + bon + lar + ning"],
    ["qishloqdoshlarimiz", "qishloq", 3, "qishloq + dosh + lar + imiz"], ["tog‘larimizdan", "tog‘", 3, "tog‘ + lar + imiz + dan"], ["shaharliklar", "shahar", 2, "shahar + lik + lar"],
    ["aqllilardan", "aql", 3, "aql + li + lar + dan"], ["temirchilarga", "temir", 3, "temir + chi + lar + ga"], ["do‘stlarimning", "do‘st", 3, "do‘st + lar + im + ning"],
  ];
  // O‘qish savodxonligi matnlari (sayt uchun yozilgan)
  const MATN = [
    { t: "Orol fojiasi", p: `Bir paytlar Orol dengizi dunyodagi eng katta ko‘llardan biri hisoblangan. Uning suvi baliqqa boy, sohillari esa gavjum qishloqlar bilan o‘ralgan edi. XX asrning ikkinchi yarmida Amudaryo va Sirdaryo suvlarining katta qismi paxta dalalarini sug‘orishga yo‘naltirildi. Natijada dengizga quyiladigan suv keskin kamaydi, qirg‘oq chizig‘i o‘nlab kilometrga chekindi. Dengiz tubi ochilib qolgan joyda Orolqum deb ataluvchi yangi cho‘l paydo bo‘ldi. Bu yerdan ko‘tarilgan tuzli chang bo‘ronlari yuzlab kilometr uzoqlikdagi ekinlar va odamlar salomatligiga zarar yetkazmoqda. Bugun mutaxassislar qurigan tubda saksovul kabi cho‘lga chidamli o‘simliklarni ekib, tuproqni mustahkamlashga harakat qilmoqda. Orol fojiasi tabiat boyliklaridan o‘ylamay foydalanish qanday oqibatlarga olib kelishini ko‘rsatuvchi achchiq saboqdir.`,
      qs: [
        ["Matnning asosiy g‘oyasini aniqlang.", "Tabiat boyliklaridan o‘ylamay foydalanish og‘ir oqibatlarga olib keladi.", ["Orol dengizi hozir ham dunyodagi eng katta ko‘l.", "Paxta yetishtirish – eng foydali soha.", "Saksovul faqat Orol bo‘yida o‘sadi."]],
        ["Matnga ko‘ra Orol dengizining qurishiga asosiy sabab nima?", "Daryolar suvining katta qismi sug‘orishga yo‘naltirilgani", ["Iqlimning keskin sovib ketgani", "Dengizdagi baliqlarning ko‘payib ketgani", "Qirg‘oqdagi qishloqlar ko‘chib ketgani"]],
        ["Matndagi «Orolqum» deb nima ataladi?", "Dengiz tubi ochilgan joyda paydo bo‘lgan cho‘l", ["Orol bo‘yidagi qadimiy qishloq", "Saksovul o‘rmoni", "Amudaryoning irmog‘i"]],
        ["Qaysi fikr matn mazmuniga mos EMAS?", "Tuzli chang bo‘ronlari faqat dengiz bo‘yidagi hududlarga ta’sir qiladi.", ["Qirg‘oq chizig‘i o‘nlab kilometrga chekingan.", "Mutaxassislar qurigan tubda o‘simlik ekmoqda.", "Ilgari Orolning suvi baliqqa boy bo‘lgan."]],
        ["Matndagi «saboq» so‘zi qaysi ma’noda qo‘llangan?", "ibrat, xulosa chiqariladigan hodisa", ["maktabdagi dars soati", "tabiiy ofat", "qadimiy rivoyat"]],
      ] },
    { t: "Asalarilar tili", p: `Asalarilar oilasida har bir ari o‘z vazifasini biladi: biri uyani tozalaydi, boshqasi lichinkalarni boqadi, uchinchisi esa gul izlab dalaga uchadi. Olimlarni azaldan bir savol qiziqtirgan: gulzorni topgan ari bu haqda sheriklariga qanday xabar beradi? Kuzatishlar natijasida ma’lum bo‘ldiki, asalarilar o‘ziga xos «raqs» orqali so‘zlashar ekan. Ari uyaga qaytib, sakkiz raqamiga o‘xshash yo‘l bo‘ylab aylanadi va tanasini tebratadi. Raqsning yo‘nalishi gulzor qaysi tomonda ekanini, davomiyligi esa unga qancha masofa borligini bildiradi. Shu tarzda bir arining topilmasi butun oila uchun ozuqaga aylanadi. Asalarilar faqat asal yig‘ish bilan cheklanmaydi: ular gullarni changlatib, mevali daraxtlar va ko‘plab ekinlarning hosil berishiga yordam beradi. Shuning uchun asalarilarni asrash insoniyatning oziq-ovqat xavfsizligi bilan bevosita bog‘liq.`,
      qs: [
        ["Matnga ko‘ra asalarilar gulzor haqidagi xabarni qanday yetkazadi?", "Maxsus harakatlar – «raqs» orqali", ["Uyaga gul olib kelib", "Ovoz chiqarib g‘uvillab", "Hid qoldirib ketib"]],
        ["Raqsning davomiyligi nimani bildiradi?", "Gulzorgacha bo‘lgan masofani", ["Gulzor qaysi tomonda ekanini", "Gullarning rangini", "Uyadagi asal miqdorini"]],
        ["Matnga mos sarlavhalardan qaysi biri eng aniq?", "Kichik arilarning katta siri", ["Asal qanday tayyorlanadi?", "Mevali daraxtlarni parvarishlash", "Hasharotlarning zararli turlari"]],
        ["Qaysi fikr matnda ifodalangan?", "Asalarilar ko‘plab ekinlarning hosil berishiga yordam beradi.", ["Har bir ari barcha vazifalarni navbat bilan bajaradi.", "Asalarilar faqat bahorda asal yig‘adi.", "Olimlar arilar tilini hali ham bilmaydi."]],
        ["Matn qaysi uslubga xos?", "ilmiy-ommabop", ["rasmiy-idoraviy", "so‘zlashuv", "publitsistik-chaqiriq"]],
      ] },
    { t: "Buyuk ipak yo‘li", p: `Qadimda Xitoydan O‘rta yer dengizi sohillarigacha cho‘zilgan savdo yo‘llari tarmog‘i keyinchalik «Buyuk ipak yo‘li» deb ataldi. Bu yo‘l orqali faqat ipak emas, balki ziravorlar, qimmatbaho toshlar, chinni va boshqa mollar tashilgan. Samarqand, Buxoro, Marv kabi shaharlar karvonlar to‘xtaydigan yirik savdo markazlariga aylangan. Biroq Ipak yo‘lining eng katta boyligi mollar emas, balki g‘oyalar edi. Karvonlar bilan birga turli xalqlarning tillari, urf-odatlari, ilm-fani ham bir yurtdan ikkinchisiga ko‘chgan. Masalan, qog‘oz tayyorlash sirlari Samarqandga yetib kelgach, bu shahar qog‘ozi uzoq yillar mashhur bo‘lgan. Shu tariqa Ipak yo‘li xalqlarni bir-biriga yaqinlashtirgan, madaniyatlar almashinuviga keng yo‘l ochgan ko‘prik vazifasini o‘tagan.`,
      qs: [
        ["Muallif fikricha, Ipak yo‘lining eng katta boyligi nima bo‘lgan?", "G‘oyalar, bilim va madaniyat almashinuvi", ["Ipak matolari", "Qimmatbaho toshlar", "Chinni idishlar"]],
        ["Matnda Samarqand qaysi jihati bilan alohida tilga olingan?", "Qog‘ozi uzoq yillar mashhur bo‘lgani bilan", ["Ipak yo‘lining boshlang‘ich nuqtasi bo‘lgani bilan", "Dengiz bo‘yida joylashgani bilan", "Chinni ishlab chiqargani bilan"]],
        ["Matnning so‘nggi gapida Ipak yo‘li nimaga o‘xshatilgan?", "ko‘prikka", ["karvonga", "daryoga", "bozorga"]],
        ["Qaysi fikr matnga zid?", "Ipak yo‘li orqali faqat ipak matolari tashilgan.", ["Buxoro yirik savdo markazi bo‘lgan.", "Karvonlar bilan urf-odatlar ham tarqalgan.", "Yo‘l Xitoydan O‘rta yer dengizigacha cho‘zilgan."]],
        ["Matndagi «tarmoq» so‘zining ma’nosiga eng yaqin javobni toping.", "bir-biriga tutashgan yo‘llar majmui", ["daraxtning shoxi", "baliq tutish asbobi", "korxona bo‘limi"]],
      ] },
    { t: "Chol va nihol", p: `Qishloq chetida yashovchi Rahim bobo kuz kunlarining birida hovlisiga yong‘oq nihollarini o‘tqazayotgan edi. Yo‘ldan o‘tib borayotgan yosh yigit to‘xtab, kulimsiradi: «Bobojon, yong‘oq o‘n-o‘n besh yildan keyin hosilga kiradi. Siz uning mevasini yeyishga ulgurarmikansiz?» Bobo ishini to‘xtatmay, yerni yumshatishda davom etdi. So‘ng qaddini rostlab, yigitga mehr bilan qaradi: «O‘g‘lim, men bolaligimda bobom ekkan daraxtning yong‘og‘ini terganman. Uning soyasida dam olib, katta bo‘lganman. Endi navbat menga keldi. Men ekkan daraxt nevaralarimga, ularning bolalariga xizmat qiladi». Yigit uyalib, boshini egdi va bir zum o‘ylanib qoldi. Ertasiga u boboning hovlisiga ketmon ko‘tarib keldi: «Bobo, menga ham daraxt ekishni o‘rgating».`,
      qs: [
        ["Hikoyaning asosiy g‘oyasini aniqlang.", "Inson faqat o‘zi uchun emas, kelajak avlod uchun ham mehnat qilishi kerak.", ["Yong‘oq tez hosilga kiradigan daraxt.", "Keksalar yoshlarning gapiga quloq solmaydi.", "Kuzda daraxt ekish mumkin emas."]],
        ["Yigit nima uchun kulimsiradi?", "Bobo daraxt mevasini ko‘rishga ulgurmaydi, deb o‘ylagani uchun", ["Boboning noto‘g‘ri ekayotganini ko‘rgani uchun", "Bobo uni ishga taklif qilgani uchun", "Yong‘oq daraxtini yoqtirmagani uchun"]],
        ["«Qaddini rostlab» birikmasining ma’nosini toping.", "egilib turgan holatidan tik turib", ["xafa bo‘lib", "tez yurib", "qo‘lini ko‘tarib"]],
        ["Hikoya oxirida yigitning qanday o‘zgargani ko‘rsatilgan?", "Boboning so‘zlaridan ta’sirlanib, o‘zi ham daraxt ekishga ahd qildi.", ["Boboni masxara qilishda davom etdi.", "Qishloqdan ko‘chib ketdi.", "Boboga yong‘oq sotishni taklif qildi."]],
        ["Matnda qo‘llangan tasviriy vositani aniqlang: «Men ekkan daraxt nevaralarimga xizmat qiladi».", "jonlantirish (tashxis)", ["mubolag‘a", "tazod", "talmeh"]],
      ] },
    { t: "Uyqu va xotira", p: `Ko‘pchilik o‘quvchilar imtihon oldidan tunni bedor o‘tkazib, ko‘proq ma’lumot yodlashga harakat qiladi. Biroq olimlarning kuzatishlariga ko‘ra, bunday usul ko‘pincha teskari natija beradi. Uyqu paytida miya kun davomida olingan ma’lumotlarni saralaydi, keraklilarini uzoq muddatli xotiraga «joylaydi». Uyqusiz qolgan odamning diqqati tarqoq bo‘ladi, u oddiy masalalarda ham adashadi. Mutaxassislar o‘smirlarga sutkasiga sakkiz-o‘n soat uxlashni tavsiya qiladi. Bundan tashqari, uxlashdan oldin telefon ekraniga uzoq tikilish uyquni qochiradi, chunki ekran yorug‘ligi miyaga hali kunduz ekanligi haqida «xabar» beradi. Demak, yaxshi o‘qish uchun nafaqat kitob, balki to‘yib uxlash ham zarur ekan. Imtihonga tayyorgarlikni oldindan rejalashtirgan o‘quvchi tunni bedor o‘tkazishga majbur bo‘lmaydi.`,
      qs: [
        ["Matnga ko‘ra uyqu paytida miyada qanday jarayon kechadi?", "Kun davomida olingan ma’lumotlar saralanib, xotiraga joylanadi.", ["Miya butunlay faoliyatini to‘xtatadi.", "Yangi ma’lumotlar o‘z-o‘zidan paydo bo‘ladi.", "Eski xotiralar o‘chirib tashlanadi."]],
        ["Mutaxassislar o‘smirlarga sutkasiga necha soat uxlashni tavsiya qiladi?", "8–10 soat", ["5–6 soat", "6–7 soat", "11–12 soat"]],
        ["Nima uchun uxlashdan oldin telefonga uzoq tikilish zararli?", "Ekran yorug‘ligi uyquni qochiradi.", ["Telefon tez qiziydi.", "Ko‘z rangi o‘zgaradi.", "Telefon zaryadi tugaydi."]],
        ["Muallifning asosiy maqsadi nima?", "Imtihonga tayyorlanishda uyquning ahamiyatini tushuntirish", ["Telefondan butunlay voz kechishga chaqirish", "Imtihonlarni bekor qilishni taklif etish", "Kechasi o‘qish afzalligini isbotlash"]],
        ["«Bedor» so‘zining ma’nosini aniqlang.", "uxlamay, uyg‘oq holda", ["charchagan holda", "xavotirli", "yolg‘iz"]],
      ] },
    { t: "Ona tili — millat ko‘zgusi", p: `Til – xalqning eng qimmatli boyligi. Unda ajdodlarimizning ming yillik tajribasi, dunyoqarashi, urf-odatlari mujassam. Masalan, o‘zbek tilida qarindoshlikni ifodalovchi so‘zlarning ko‘pligi xalqimizning oilaga, qarindosh-urug‘ga bo‘lgan alohida hurmatidan dalolat beradi. Maqol va matallarimiz esa butun boshli hayot maktabidir. Bugungi globallashuv davrida chet tillarini o‘rganish zarurat, lekin bu ona tilini unutish evaziga bo‘lmasligi kerak. Afsuski, ba’zan nutqimizda o‘zbekcha muqobili bo‘la turib, o‘zlashma so‘zlarni ortiqcha qo‘llaymiz: «muallif» o‘rniga «avtor», «natija» o‘rniga «rezultat» deymiz. Tilga e’tibor – elga e’tibor. Har birimiz ona tilimizning sofligini asrasak, uni kelajak avlodga boy va go‘zal holda yetkaza olamiz.`,
      qs: [
        ["Matnda ilgari surilgan asosiy fikrni toping.", "Ona tilining sofligini asrash har birimizning burchimiz.", ["Chet tillarini o‘rganish shart emas.", "O‘zlashma so‘zlarsiz til rivojlanmaydi.", "Maqollar faqat bolalar uchun yaratilgan."]],
        ["Muallif fikricha, qarindoshlik so‘zlarining ko‘pligi nimadan dalolat beradi?", "Xalqning oilaga alohida hurmatidan", ["Tilning qadimiyligidan", "Chet tillar ta’siridan", "So‘z boyligining kamligidan"]],
        ["Matnda «rezultat» so‘zining qaysi muqobili keltirilgan?", "natija", ["xulosa", "maqsad", "hosil"]],
        ["«Tilga e’tibor – elga e’tibor» gapida qanday tinish belgisi qo‘llangan va nima uchun?", "Tire – ega va kesim ot bilan ifodalangani uchun", ["Vergul – uyushiq bo‘laklar uchun", "Ikki nuqta – izohlash uchun", "Qavs – kiritma uchun"]],
        ["Matn qaysi turga mansub?", "muhokama (fikr-mulohaza)", ["tasvir", "hikoya", "rasmiy xat"]],
      ] },
  ];
  const ESSE = ["Kitob — inson qalbining ko‘zgusi", "Vatanni sevmoq — uni obod qilmoq demakdir", "Ilm — hayot mayog‘i", "Texnologiyalar asrida inson va jonli muloqot", "Ona tabiatni asrash — har birimizning burchimiz",
    "Mehnat — baxt kaliti", "Haqiqiy do‘stlik nimada?", "Ona tilim — faxrim", "Kelajakni bugun quramiz", "Ota-ona duosi — eng katta boylik", "Vaqtning qadriga yetish", "Kitobxonlik va zamonaviy yoshlar"];

  const others = (key, obj) => Object.keys(obj).filter((k) => k !== key);
  const nisName = (k) => ({ aniq: "aniq", orttirma: "orttirma", majhul: "majhul", "o‘zlik": "o‘zlik", birgalik: "birgalik" })[k];

  // ============================ 1–12 TILSHUNOSLIK ============================
  const TIL = [
    () => { const ok = sample(IMLO, 3).map((x) => x[0]); const rows = () => { const s = sample(IMLO, 3); const i = Math.floor(R() * 3); return s.map((x, j) => (j === i ? x[1] : x[0])).join(", "); };
      return { q: "Imloviy jihatdan to‘g‘ri yozilgan so‘zlar qatorini toping.", ...mc(ok.join(", "), rows), sol: "Qolgan qatorlarning har birida bittadan imloviy xato bor (tutuq belgisi, h/x, qo‘shib-ajratib yozish va h.k.)." }; },
    () => { const x = pick(IMLO), tur = x[2]; return { q: `«<b>${x[1]}</b>» tarzida yozilgan so‘zda qanday imloviy xatolik bor?`, ...mc(IMLO_TUR[tur], others(tur, IMLO_TUR).map((k) => IMLO_TUR[k]).sort(() => R() - 0.5)), sol: `To‘g‘ri yozilishi: <b>${x[0]}</b> — ${IMLO_RULE[tur]}.` }; },
    () => { const g = pick(SIN), ok = sample(g, 3), wr = () => { let h; do h = pick(SIN); while (h === g); const t = sample(h, 2); return shuffle([...t, pick(SIN.filter((z) => z !== h))[0]]).join(", "); };
      return { q: "O‘zaro ma’nodoshlik (sinonimik qator) hosil qila oladigan so‘zlar berilgan qatorni belgilang.", ...mc(ok.join(", "), wr), sol: `«${g.join(", ")}» — bitta sinonimik qator.` }; },
    () => { const pr = pick(PAR), w = pick(pr), o = pr[0] === w ? pr[1] : pr[0]; const wrongs = [`${w[0]} – ${o[1]}`, `${o[0]} – ${w[1]}`]; const p2 = pick(PAR.filter((z) => z !== pr)); wrongs.push(`${p2[0][0]} – ${p2[1][1]}`);
      return { q: "Qaysi javobda paronim so‘zning ma’nosi to‘g‘ri izohlangan?", ...mc(`${w[0]} – ${w[1]}`, wrongs), sol: `${pr[0][0]} – ${pr[0][1]}; ${pr[1][0]} – ${pr[1][1]}.` }; },
    () => { const e = pick(EKV), wr = sample(EKV.filter((z) => z !== e), 3).map((z) => z[1][0]); return { q: `«<b>${e[0]}</b>» o‘zlashma so‘zining o‘zbekcha muqobilini toping.`, ...mc(e[1][0], wr), sol: `${e[0]} → ${e[1].join(" / ")}.` }; },
    () => { const k = pick(Object.keys(NIS)), ok = sample(NIS[k], 3); const wr = () => { const o = pick(others(k, NIS)); return shuffle([...sample(NIS[k], 2), pick(NIS[o])]).join(", "); };
      return { q: `Qaysi qatorda faqat <b>${nisName(k)} nisbat</b>dagi fe’llar berilgan?`, ...mc(ok.join(", "), wr), sol: `${nisName(k)} nisbat: ${NIS_SUF[k]}.` }; },
    () => { const k = pick(Object.keys(TUR)), ok = sample(TUR[k], 3); const wr = () => shuffle([...sample(TUR[k], 2), pick(TUR[pick(others(k, TUR))])]).join(", ");
      return { q: `Qaysi qatorda faqat <b>${TUR_KO[k]}</b> berilgan?`, ...mc(ok.join(", "), wr), sol: `To‘g‘ri qator: ${ok.join(", ")} — barchasi ${TUR_KO[k]}.` }; },
    () => { const ok = sample(YASAMA, 3); const wr = () => shuffle([...sample(YASAMA, 2), pick(TUB)]).join(", ");
      return { q: "Qaysi qatorda faqat yasama so‘zlar berilgan?", ...mc(ok.join(", "), wr), sol: "Yasama so‘z o‘zak va so‘z yasovchi qo‘shimchadan iborat (-chi, -kor, -xon, -zor, -li, ser-, be- va h.k.); kitob, gul, tosh kabilar tub so‘z." }; },
    () => { const a = pick(ANT); return { q: "Qaysi qatorda antonimlar juftligi berilgan?", ...mc(a.join(" – "), () => (R() < 0.7 ? sample(pick(SIN), 2).join(" – ") : (([x, y]) => `${x[0]} – ${y[0]}`)(pick(PAR)))), sol: `${a.join(" – ")} — zid ma’noli so‘zlar (antonimlar); qolganlari sinonim yoki paronim.` }; },
    () => { const f = pick(FRAZ), wr = sample(FRAZ.filter((z) => z !== f), 3).map((z) => z[1]); return { q: `«<b>${f[0]}</b>» iborasining ma’nosini aniqlang.`, ...mc(f[1], wr), sol: `${f[0]} — ${f[1]}.` }; },
    () => { const b = pick(BOLAK), all = ["ega", "kesim", "to‘ldiruvchi", "aniqlovchi", "hol"]; return { q: `Ajratib ko‘rsatilgan so‘z qaysi gap bo‘lagi vazifasida kelgan?<br><i>${b[0]}</i>`, ...mc(b[1], sample(all.filter((z) => z !== b[1]), 3)), sol: `Ajratilgan so‘z — ${b[1]}.` }; },
    () => { const ok = pick(QOSHMA); return { q: "Qaysi gap qo‘shma gap hisoblanadi?", ...mc(ok, sample(SODDA, 3)), sol: "Qo‘shma gap ikki va undan ortiq grammatik asos (ega + kesim)dan tashkil topadi; qolgan gaplar sodda gap." }; },
  ];
  // ============================ 13–17 ADABIYOT ============================
  const ADAB = [
    () => { const a = pick(ASAR), wr = sample([...new Set(ASAR.map((z) => z[1]))].filter((m) => m !== a[1]), 3); return { q: `«<b>${a[0]}</b>» asarining muallifi kim?`, ...mc(a[1], wr), sol: `«${a[0]}» — ${a[1]}.` }; },
    () => { const a = pick(ASAR), wr = () => { const x = pick(ASAR); let y; do y = pick(ASAR); while (y[1] === x[1]); return `«${x[0]}» – ${y[1]}`; }; return { q: "Qaysi javobda asar va uning muallifi to‘g‘ri juftlangan?", ...mc(`«${a[0]}» – ${a[1]}`, wr), sol: `«${a[0]}» asarini ${a[1]} yozgan.` }; },
    () => { const t = pick(ATAMA), wr = sample(ATAMA.filter((z) => z !== t), 3).map((z) => z[1][0]); return { q: `Ta’rif qaysi adabiy atamaga tegishli?<br><i>${t[0]}.</i>`, ...mc(t[1][0], wr), sol: `${t[1][0]} — ${t[0].toLowerCase()}.` }; },
    () => { const j = pick(["roman", "qissa", "doston", "drama"]), ok = pick(ASAR.filter((z) => z[2] === j)), wr = sample(ASAR.filter((z) => z[2] !== j && ["roman", "qissa", "doston", "drama", "komediya", "tragediya"].includes(z[2])), 3).map((z) => `«${z[0]}»`);
      return { q: `Qaysi asar <b>${j}</b> janrida yozilgan?`, ...mc(`«${ok[0]}»`, wr), sol: `«${ok[0]}» (${ok[1]}) — ${j}.` }; },
    () => { const t = pick(ATAMA.filter((z) => /she’r|bayt|misra|G‘azal/.test(z[0]))), wr = sample(ATAMA.filter((z) => z !== t && /she’r|bayt|misra|G‘azal|san’ati/.test(z[0])), 3).map((z) => z[1][0]);
      return { q: `Mumtoz she’riyat bilan bog‘liq ta’rifga mos atamani toping:<br><i>${t[0]}.</i>`, ...mc(t[1][0], wr), sol: `${t[1][0]} — ${t[0].toLowerCase()}.` }; },
  ];
  // ============================ 33–44 OCHIQ ============================
  const OPEN = [
    () => { const s = sample(IMLO, 4), i = Math.floor(R() * 4), x = s[i]; return { q: `Berilgan so‘zlardan imloviy xato bilan yozilganini toping va uni to‘g‘ri shaklda yozing.<br><i>${s.map((z, j) => (j === i ? z[1] : z[0])).join(", ")}</i>`, parts: [{ q: "To‘g‘ri yozilishi:", acc: [x[0]] }], sol: `«${x[1]}» → <b>${x[0]}</b> (${IMLO_RULE[x[2]]}).` }; },
    () => { const e = pick(EKV); return { q: `«<b>${e[0]}</b>» o‘zlashma so‘zining o‘zbekcha muqobilini yozing.`, parts: [{ q: "Muqobili:", acc: e[1] }], sol: `${e[0]} → ${e[1].join(" / ")}.` }; },
    () => { const g = pick(SIN.filter((z) => z.length >= 3)), show = g.slice(0, g.length - 1), rest = g.filter((z) => !show.includes(z)); return { q: `Sinonimik qatorni davom ettiring — shu qatorga kiruvchi yana bir ma’nodosh so‘zni yozing.<br><i>${show.join(", ")}, …</i>`, parts: [{ q: "So‘z:", acc: rest }], sol: `To‘liq qator: ${g.join(", ")}.` }; },
    () => { const p = pick(PARGAP); return { q: `Gapdagi bo‘sh o‘ringa qavs ichidagi paronimlardan mosini yozing.<br><i>${p[0].replace("___", "______")}</i> (${p[2]})`, parts: [{ q: "So‘z:", acc: [p[1]] }], sol: `To‘g‘ri so‘z: <b>${p[1]}</b>.` }; },
    () => { const k = pick(Object.keys(NIS)), v = pick(NIS[k]); return { q: `«<b>${v}</b>» fe’li qaysi nisbatda? Nisbat nomini yozing.`, parts: [{ q: "Nisbat:", acc: [nisName(k), nisName(k) + " nisbat"] }], sol: `${v} — ${nisName(k)} nisbat (${NIS_SUF[k]}).` }; },
    () => { const a = pick(ANT), i = Math.floor(R() * 2); return { q: `«<b>${a[i]}</b>» so‘zining antonimini yozing.`, parts: [{ q: "Antonimi:", acc: [a[1 - i]] }], sol: `${a[i]} – ${a[1 - i]}.` }; },
    () => { const k = pick(Object.keys(TUR)), w = pick(TUR[k]); return { q: `«<b>${w}</b>» so‘zi qaysi so‘z turkumiga mansub? Turkum nomini yozing.`, parts: [{ q: "Turkum:", acc: [k, k === "undov" ? "undov so‘z" : k, k === "modal" ? "modal so‘z" : k] }], sol: `${w} — ${k}.` }; },
    () => { const a = pick(ASAR.filter((z) => JANR_ACC[z[2]])); return { q: `«<b>${a[0]}</b>» asari haqida yozing.`, parts: [{ q: "asar muallifini yozing.", acc: MUALLIF_ACC(a[1]) }, { q: "asar janrini yozing.", acc: JANR_ACC[a[2]] }], sol: `«${a[0]}» — ${a[1]}, ${a[2]}.` }; },
    () => { const [t1, t2] = sample(ATAMA, 2); return { q: "Berilgan ta’riflarga mos adabiy atamalarni yozing.", parts: [{ q: t1[0] + ".", acc: t1[1] }, { q: t2[0] + ".", acc: t2[1] }], sol: `a) ${t1[1][0]}; b) ${t2[1][0]}.` }; },
    () => { const g = pick(GAPT); return { q: `Gapning grammatik asosini aniqlang.<br><i>${g[0]}</i>`, parts: [{ q: "egani yozing.", acc: g[1] }, { q: "kesimni yozing.", acc: g[2] }], sol: `Ega: ${g[1][0]}; kesim: ${g[2][0]}.` }; },
    () => { const m = pick(MORF); return { q: `«<b>${m[0]}</b>» so‘zining morfem tarkibini tahlil qiling.`, parts: [{ q: "so‘zning o‘zagini yozing.", acc: [m[1]] }, { q: "o‘zakka qo‘shilgan qo‘shimchalar sonini yozing.", acc: [String(m[2]), ["", "bitta", "ikkita", "uchta", "to‘rtta"][m[2]], ["", "bir", "ikki", "uch", "to‘rt"][m[2]]] }], sol: `${m[3]} → o‘zak: ${m[1]}, qo‘shimchalar: ${m[2]} ta.` }; },
    () => { const g = pick(SIN), w = g[0], a = pick(ANT), i = Math.floor(R() * 2); return { q: "Berilgan so‘zlarning ma’nodosh va zid ma’noli juftini yozing.", parts: [{ q: `«${w}» so‘ziga sinonim yozing.`, acc: g.slice(1) }, { q: `«${a[i]}» so‘ziga antonim yozing.`, acc: [a[1 - i]] }], sol: `a) ${g.slice(1).join(", ")}; b) ${a[1 - i]}.` }; },
  ];

  /** Ochiq javobni solishtirish uchun normallashtirish */
  const norm = (s) => String(s || "").toLowerCase().replace(/[‘’'`ʻʼ´]/g, "'").replace(/[«»"“”.,!?;:()]/g, " ").replace(/\s+/g, " ").trim();
  const check = (ans, acc) => { const a = norm(ans); return !!a && acc.some((x) => norm(x) === a); };
  // Test bali (0–100) to‘g‘ri javoblar soni bo‘yicha: haqiqiy natijalar jadvali (49 savol, Rasch modeli) asosida
  const TB = [0, 16.5, 21.5, 24.9, 27.4, 29.8, 31.96, 33.78, 35.41, 36.9, 38.27, 39.56, 40.77, 41.92, 43.03, 44.1, 45.13, 46.14, 47.13, 48.11, 49.06, 50.02, 50.96, 51.9, 52.85, 53.8, 54.75, 55.72, 56.7, 57.7,
    58.72, 59.77, 60.85, 61.97, 63.13, 64.35, 65.65, 67, 68.4, 69.91, 71.55, 73.36, 75.35, 77.58, 80.14, 83.3, 87.2, 91.85, 99.71, 100];

  function variant(seed) {
    R = rng(seed);
    const items = [];
    TIL.forEach((g) => items.push({ sec: 1, t: "mc", ...g() }));
    ADAB.forEach((g) => items.push({ sec: 2, t: "mc", ...g() }));
    sample(MATN, 3).forEach((m, k) => m.qs.forEach((x, i) => items.push({ sec: 3, t: "mc", ctx: i === 0 ? `<b>${k + 1}-matn. ${m.t}</b><p>${m.p}</p>` : null, ctxRef: `${k + 1}-matn`, q: x[0], ...mc(x[1], x[2]), sol: `To‘g‘ri javob: ${x[1]}` })));
    OPEN.forEach((g) => items.push({ sec: 4, t: "open", ...g() }));
    items.forEach((it, i) => (it.n = i + 1));
    const essay = { n: 45, topic: pick(ESSE) };
    R = Math.random;
    return { items, essay };
  }
  window.ONA_GEN = { variant, check, norm, TB };
})();
