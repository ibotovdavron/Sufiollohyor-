/* So‘fi Ollohyor — Virtual kimyo laboratoriyasi.
   Idish va moddalarni ish stoliga sudrab (yoki bosib) qo‘ying, qizdiring, aralashtiring — reaksiya jonli ko‘rinadi:
   gaz pufakchalari, cho‘kma, rang o‘zgarishi, issiqlik, alanga, tutun. Har bir reaksiya tenglamasi va kuzatuvi yoziladi.
   «Tayyor tajribalar» — bosqichma-bosqich ko‘rsatmali tajribalar. */
(() => {
  "use strict";
  const app = document.getElementById("vlApp"); if (!app) return;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // ============================ MODDALAR ============================
  // st: s — qattiq, l — suyuq (eritma), g — gaz; c — rang; a — rang to‘yinganligi; ph — muhit; ind — indikator
  const SUB = {
    // qattiq moddalar
    Zn: { n: "Rux (donacha)", f: "Zn", st: "s", c: "#9ca3af" }, Mg: { n: "Magniy (lenta)", f: "Mg", st: "s", c: "#d1d5db" }, Fe: { n: "Temir (mix)", f: "Fe", st: "s", c: "#6b7280" },
    Cu: { n: "Mis (sim)", f: "Cu", st: "s", c: "#c2410c" }, Na: { n: "Natriy", f: "Na", st: "s", c: "#e5e7eb" }, Al: { n: "Alyuminiy", f: "Al", st: "s", c: "#cbd5e1" },
    CaCO3: { n: "Marmar (bo‘r)", f: "CaCO₃", st: "s", c: "#f8fafc" }, Na2CO3: { n: "Soda", f: "Na₂CO₃", st: "s", c: "#ffffff" }, CaO: { n: "So‘ndirilmagan ohak", f: "CaO", st: "s", c: "#f1f5f9" },
    MnO2: { n: "Marganes(IV) oksid", f: "MnO₂", st: "s", c: "#1f2937" }, KMnO4: { n: "Kaliy permanganat", f: "KMnO₄", st: "s", c: "#581c87" }, NaCls: { n: "Osh tuzi", f: "NaCl", st: "s", c: "#ffffff" },
    sugar: { n: "Shakar", f: "C₁₂H₂₂O₁₁", st: "s", c: "#fefce8" }, thermite: { n: "Termit aralashmasi", f: "Fe₂O₃ + Al", st: "s", c: "#7f1d1d" }, NH4Cl: { n: "Ammoniy xlorid", f: "NH₄Cl", st: "s", c: "#ffffff" },
    starch: { n: "Kraxmal", f: "(C₆H₁₀O₅)ₙ", st: "s", c: "#fffbeb" },
    // suyuq moddalar va eritmalar
    H2O: { n: "Distillangan suv", f: "H₂O", st: "l", c: "#bae6fd", a: 0.25 }, HCl: { n: "Xlorid kislota", f: "HCl", st: "l", c: "#e0f2fe", a: 0.2, ph: 1 },
    H2SO4: { n: "Sulfat kislota (suyult.)", f: "H₂SO₄", st: "l", c: "#f0f9ff", a: 0.2, ph: 1 }, H2SO4k: { n: "Sulfat kislota (kons.)", f: "H₂SO₄ (k)", st: "l", c: "#fef9c3", a: 0.3, ph: 0 },
    HNO3k: { n: "Nitrat kislota (kons.)", f: "HNO₃ (k)", st: "l", c: "#fef3c7", a: 0.3, ph: 0 }, NaOH: { n: "Natriy gidroksid", f: "NaOH", st: "l", c: "#f0f9ff", a: 0.2, ph: 13 },
    CaOH2: { n: "Ohakli suv", f: "Ca(OH)₂", st: "l", c: "#f8fafc", a: 0.3, ph: 12 }, CuSO4: { n: "Mis(II) sulfat", f: "CuSO₄", st: "l", c: "#2563eb", a: 0.75 },
    FeCl3: { n: "Temir(III) xlorid", f: "FeCl₃", st: "l", c: "#ca8a04", a: 0.7 }, AgNO3: { n: "Kumush nitrat", f: "AgNO₃", st: "l", c: "#f8fafc", a: 0.2 },
    BaCl2: { n: "Bariy xlorid", f: "BaCl₂", st: "l", c: "#f8fafc", a: 0.2 }, PbNO3: { n: "Qo‘rg‘oshin(II) nitrat", f: "Pb(NO₃)₂", st: "l", c: "#f8fafc", a: 0.2 },
    KI: { n: "Kaliy yodid", f: "KI", st: "l", c: "#f8fafc", a: 0.2 }, H2O2: { n: "Vodorod peroksid", f: "H₂O₂", st: "l", c: "#e0f2fe", a: 0.2 },
    I2: { n: "Yod eritmasi", f: "I₂", st: "l", c: "#92400e", a: 0.75 },
    phen: { n: "Fenolftalein", f: "indikator", st: "l", ind: "phen", c: "#ffffff", a: 0.05 }, litmus: { n: "Lakmus", f: "indikator", st: "l", ind: "litmus", c: "#7c3aed", a: 0.35 },
    mo: { n: "Metiloranj", f: "indikator", st: "l", ind: "mo", c: "#f97316", a: 0.45 },
    // gazlar
    CO2: { n: "Karbonat angidrid", f: "CO₂", st: "g", c: "#e2e8f0" },
    // mahsulotlar (ro‘yxatda ko‘rinmaydi)
    ZnCl2: { f: "ZnCl₂", st: "aq" }, MgCl2: { f: "MgCl₂", st: "aq" }, ZnSO4: { f: "ZnSO₄", st: "aq" }, MgSO4: { f: "MgSO₄", st: "aq" }, FeCl2: { f: "FeCl₂", st: "aq", c: "#86efac", a: 0.35 },
    FeSO4: { f: "FeSO₄", st: "aq", c: "#bbf7d0", a: 0.45 }, NaCl: { f: "NaCl", st: "aq" }, CaCl2: { f: "CaCl₂", st: "aq" }, Na2SO4: { f: "Na₂SO₄", st: "aq" }, NaNO3: { f: "NaNO₃", st: "aq" }, KNO3: { f: "KNO₃", st: "aq" },
    NaOHaq: { f: "NaOH", st: "aq", ph: 13 }, CaOH2aq: { f: "Ca(OH)₂", st: "aq", ph: 12 }, KMnO4aq: { f: "KMnO₄", st: "aq", c: "#7e22ce", a: 0.85 }, CuNO32: { f: "Cu(NO₃)₂", st: "aq", c: "#0d9488", a: 0.6 },
    NaAlOH4: { f: "Na[Al(OH)₄]", st: "aq", ph: 12 }, iodStarch: { f: "yod-kraxmal", st: "aq", c: "#1e1b4b", a: 0.95 },
    CuDep: { f: "Cu", st: "s", c: "#b45309" }, CuO: { f: "CuO", st: "s", c: "#111827" }, MgO: { f: "MgO", st: "s", c: "#ffffff" }, C: { f: "C", st: "s", c: "#0a0a0a" }, K2MnO4: { f: "K₂MnO₄", st: "s", c: "#14532d" },
    FeMelt: { f: "Fe", st: "s", c: "#f97316" }, CaOs: { f: "CaO", st: "s", c: "#f8fafc" },
    AgCl: { f: "AgCl", st: "p", c: "#f8fafc" }, BaSO4: { f: "BaSO₄", st: "p", c: "#ffffff" }, CuOH2: { f: "Cu(OH)₂", st: "p", c: "#38bdf8" }, FeOH3: { f: "Fe(OH)₃", st: "p", c: "#9a3412" },
    PbI2: { f: "PbI₂", st: "p", c: "#facc15" }, CaCO3p: { f: "CaCO₃", st: "p", c: "#f1f5f9" },
  };
  const ACIDS = ["HCl", "H2SO4", "H2SO4k", "HNO3k"];

  // ============================ REAKSIYALAR ============================
  // need — kerakli moddalar; cat — katalizator (sarflanmaydi); heat — qizdirish kerak; dry — idishda suyuqlik bo‘lmasin
  // prod — mahsulotlar; fx — effektlar: b (pufakcha), p (cho‘kma), s (tutun rangi), fl (alanga/uchqun), foam (ko‘pik rangi), t (harorat o‘zgarishi)
  const R = [
    { id: "NaCls", need: ["NaCls", "H2O"], keep: ["H2O"], prod: ["NaCl"], eq: "NaCl(q) → Na⁺ + Cl⁻ (eritma)", obs: "Osh tuzi suvda eridi — rangsiz eritma hosil bo‘ldi.", type: "Erish (fizik hodisa)" },
    { id: "KMnO4aq", need: ["KMnO4", "H2O"], keep: ["H2O"], prod: ["KMnO4aq"], eq: "KMnO₄ → K⁺ + MnO₄⁻", obs: "Kaliy permanganat eridi — eritma to‘q binafsha rangga kirdi.", type: "Erish (fizik hodisa)" },
    { id: "ZnHCl", need: ["Zn", "HCl"], prod: ["ZnCl2"], fx: { b: 3, t: 6 }, eq: "Zn + 2HCl → ZnCl₂ + H₂↑", obs: "Rux sirtida vodorod pufakchalari ajralmoqda, rux asta-sekin erimoqda.", type: "O‘rin olish" },
    { id: "MgHCl", need: ["Mg", "HCl"], prod: ["MgCl2"], fx: { b: 5, t: 15 }, eq: "Mg + 2HCl → MgCl₂ + H₂↑", obs: "Magniy shiddat bilan reaksiyaga kirishdi: ko‘p vodorod ajraldi, probirka isidi.", type: "O‘rin olish" },
    { id: "ZnH2SO4", need: ["Zn", "H2SO4"], prod: ["ZnSO4"], fx: { b: 3, t: 5 }, eq: "Zn + H₂SO₄ → ZnSO₄ + H₂↑", obs: "Vodorod gazi pufakchalar holida ajralmoqda.", type: "O‘rin olish" },
    { id: "MgH2SO4", need: ["Mg", "H2SO4"], prod: ["MgSO4"], fx: { b: 5, t: 14 }, eq: "Mg + H₂SO₄ → MgSO₄ + H₂↑", obs: "Magniy tez erib, ko‘p vodorod ajratdi.", type: "O‘rin olish" },
    { id: "FeHCl", need: ["Fe", "HCl"], prod: ["FeCl2"], fx: { b: 2, t: 3 }, eq: "Fe + 2HCl → FeCl₂ + H₂↑", obs: "Temir sekin eriydi, eritma och yashil rangga kiradi.", type: "O‘rin olish" },
    { id: "FeCuSO4", need: ["Fe", "CuSO4"], prod: ["FeSO4", "CuDep"], fx: { t: 2 }, eq: "Fe + CuSO₄ → FeSO₄ + Cu↓", obs: "Mix sirti qizg‘ish mis bilan qoplandi, ko‘k eritma och yashil rangga o‘tdi.", type: "O‘rin olish" },
    { id: "ZnCuSO4", need: ["Zn", "CuSO4"], prod: ["ZnSO4", "CuDep"], fx: { t: 3 }, eq: "Zn + CuSO₄ → ZnSO₄ + Cu↓", obs: "Rux sirtiga qizil mis o‘tirdi, eritmaning ko‘k rangi yo‘qoldi.", type: "O‘rin olish" },
    { id: "NaH2O", need: ["Na", "H2O"], keep: ["H2O"], prod: ["NaOHaq"], fx: { b: 4, fl: "#facc15", t: 20 }, eq: "2Na + 2H₂O → 2NaOH + H₂↑", obs: "Natriy suv ustida vishillab yugurib yurdi, eridi va vodorod ajraldi. Eritma ishqoriy bo‘ldi.", type: "O‘rin olish" },
    { id: "CaCO3HCl", need: ["CaCO3", "HCl"], prod: ["CaCl2"], fx: { b: 5, t: 2 }, eq: "CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑", obs: "Marmar «qaynab» ketdi — karbonat angidrid gazi ajralmoqda.", type: "Almashinish" },
    { id: "Na2CO3HCl", need: ["Na2CO3", "HCl"], prod: ["NaCl"], fx: { b: 5 }, eq: "Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑", obs: "Shiddatli ko‘piklanish: CO₂ gazi ajraldi.", type: "Almashinish" },
    { id: "Na2CO3H2SO4", need: ["Na2CO3", "H2SO4"], prod: ["Na2SO4"], fx: { b: 5 }, eq: "Na₂CO₃ + H₂SO₄ → Na₂SO₄ + H₂O + CO₂↑", obs: "Karbonat angidrid pufakchalari ajraldi.", type: "Almashinish" },
    { id: "NaOHHCl", need: ["NaOH", "HCl"], prod: ["NaCl"], fx: { t: 8 }, eq: "NaOH + HCl → NaCl + H₂O", obs: "Neytrallanish reaksiyasi: eritma biroz isidi, muhit neytral bo‘ldi.", type: "Neytrallanish" },
    { id: "NaOHaqHCl", need: ["NaOHaq", "HCl"], prod: ["NaCl"], fx: { t: 8 }, eq: "NaOH + HCl → NaCl + H₂O", obs: "Ishqor kislota bilan neytrallandi.", type: "Neytrallanish" },
    { id: "NaOHH2SO4", need: ["NaOH", "H2SO4"], prod: ["Na2SO4"], fx: { t: 8 }, eq: "2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O", obs: "Neytrallanish: eritma isidi.", type: "Neytrallanish" },
    { id: "CaOH2HCl", need: ["CaOH2", "HCl"], prod: ["CaCl2"], fx: { t: 6 }, eq: "Ca(OH)₂ + 2HCl → CaCl₂ + 2H₂O", obs: "Ohakli suv kislota bilan neytrallandi.", type: "Neytrallanish" },
    { id: "AgNO3NaCl", need: ["AgNO3", "NaCl"], prod: ["AgCl", "NaNO3"], fx: { p: 1 }, eq: "AgNO₃ + NaCl → AgCl↓ + NaNO₃", obs: "Oq suzmasimon cho‘kma — kumush xlorid hosil bo‘ldi. Bu xlorid ioniga sifat reaksiyasi.", type: "Almashinish (cho‘kma)" },
    { id: "AgNO3HCl", need: ["AgNO3", "HCl"], prod: ["AgCl"], fx: { p: 1 }, eq: "AgNO₃ + HCl → AgCl↓ + HNO₃", obs: "Oq suzmasimon AgCl cho‘kmasi tushdi.", type: "Almashinish (cho‘kma)" },
    { id: "BaCl2H2SO4", need: ["BaCl2", "H2SO4"], prod: ["BaSO4"], fx: { p: 1 }, eq: "BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl", obs: "Oq kristall cho‘kma — bariy sulfat. Sulfat ioniga sifat reaksiyasi.", type: "Almashinish (cho‘kma)" },
    { id: "CuSO4NaOH", need: ["CuSO4", "NaOH"], prod: ["CuOH2", "Na2SO4"], fx: { p: 1 }, eq: "CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄", obs: "Havorang iviqsimon cho‘kma — mis(II) gidroksid hosil bo‘ldi.", type: "Almashinish (cho‘kma)" },
    { id: "CuOH2heat", need: ["CuOH2"], heat: true, prod: ["CuO"], fx: { s: "#e5e7eb", t: 20 }, eq: "Cu(OH)₂ →(t°) CuO + H₂O", obs: "Qizdirilganda havorang cho‘kma qora rangga o‘tdi — mis(II) oksid hosil bo‘ldi.", type: "Parchalanish" },
    { id: "FeCl3NaOH", need: ["FeCl3", "NaOH"], prod: ["FeOH3", "NaCl"], fx: { p: 1 }, eq: "FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl", obs: "Qo‘ng‘ir-qizil cho‘kma — temir(III) gidroksid hosil bo‘ldi.", type: "Almashinish (cho‘kma)" },
    { id: "PbI2", need: ["PbNO3", "KI"], prod: ["PbI2", "KNO3"], fx: { p: 1 }, eq: "Pb(NO₃)₂ + 2KI → PbI₂↓ + 2KNO₃", obs: "Yorqin sariq cho‘kma — «oltin yomg‘ir» (qo‘rg‘oshin yodid).", type: "Almashinish (cho‘kma)" },
    { id: "H2O2MnO2", need: ["H2O2"], cat: ["MnO2"], prod: [], fx: { b: 5, foam: "#f8fafc", t: 10 }, eq: "2H₂O₂ →(MnO₂) 2H₂O + O₂↑", obs: "MnO₂ katalizatori ta’sirida vodorod peroksid shiddat bilan parchalanib, kislorod ajraldi. Cho‘g‘lanib turgan cho‘p alangalanib ketadi.", type: "Parchalanish (katalitik)" },
    { id: "KMnO4heat", need: ["KMnO4"], heat: true, dry: true, prod: ["K2MnO4", "MnO2"], fx: { s: "#f1f5f9", t: 40 }, eq: "2KMnO₄ →(t°) K₂MnO₄ + MnO₂ + O₂↑", obs: "Qizdirilganda kislorod ajraldi — idish og‘ziga tutilgan cho‘g‘li cho‘p yonib ketadi.", type: "Parchalanish" },
    { id: "CaCO3heat", need: ["CaCO3"], heat: true, dry: true, prod: ["CaOs"], fx: { s: "#e2e8f0", t: 60 }, eq: "CaCO₃ →(t°) CaO + CO₂↑", obs: "Kuchli qizdirilganda ohaktosh parchalanib, so‘ndirilmagan ohak va CO₂ hosil bo‘ldi.", type: "Parchalanish" },
    { id: "CaOH2O", need: ["CaO", "H2O"], keep: ["H2O"], prod: ["CaOH2aq"], fx: { s: "#f8fafc", t: 35 }, eq: "CaO + H₂O → Ca(OH)₂ + Q", obs: "Ohak so‘ndirildi: aralashma qattiq isib, bug‘ chiqardi.", type: "Birikish (ekzotermik)" },
    { id: "CaOsH2O", need: ["CaOs", "H2O"], keep: ["H2O"], prod: ["CaOH2aq"], fx: { s: "#f8fafc", t: 30 }, eq: "CaO + H₂O → Ca(OH)₂ + Q", obs: "Ohak so‘ndirildi, issiqlik ajraldi.", type: "Birikish (ekzotermik)" },
    { id: "CaOH2CO2", need: ["CaOH2", "CO2"], prod: ["CaCO3p"], fx: { p: 1 }, eq: "Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O", obs: "Ohakli suv loyqalandi — CaCO₃ hosil bo‘ldi. Bu karbonat angidridni aniqlash usuli.", type: "Almashinish (cho‘kma)" },
    { id: "CaOH2aqCO2", need: ["CaOH2aq", "CO2"], prod: ["CaCO3p"], fx: { p: 1 }, eq: "Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O", obs: "Eritma loyqalandi — kalsiy karbonat cho‘kdi.", type: "Almashinish (cho‘kma)" },
    { id: "sugarH2SO4", need: ["sugar", "H2SO4k"], prod: ["C"], fx: { foam: "#0a0a0a", s: "#e5e7eb", t: 70 }, eq: "C₁₂H₂₂O₁₁ →(H₂SO₄ k) 12C + 11H₂O", obs: "Konsentrlangan sulfat kislota shakarni ko‘mirga aylantirdi — qora «ilon» o‘sib chiqdi, bug‘ ajraldi.", type: "Suvsizlantirish" },
    { id: "thermite", need: ["thermite"], heat: true, prod: ["FeMelt"], fx: { fl: "#fde047", s: "#fef3c7", t: 900 }, eq: "Fe₂O₃ + 2Al →(t°) 2Fe + Al₂O₃ + Q", obs: "Termit reaksiyasi: ko‘zni qamashtiruvchi yorug‘lik, uchqunlar va suyuq temir hosil bo‘ldi!", type: "O‘rin olish (aluminotermiya)" },
    { id: "CuHNO3", need: ["Cu", "HNO3k"], prod: ["CuNO32"], fx: { b: 3, s: "#b45309", t: 15 }, eq: "Cu + 4HNO₃(k) → Cu(NO₃)₂ + 2NO₂↑ + 2H₂O", obs: "Qo‘ng‘ir zaharli gaz (NO₂) ajraldi, eritma yashil-ko‘k rangga kirdi.", type: "Oksidlanish-qaytarilish" },
    { id: "NH4ClNaOH", need: ["NH4Cl", "NaOH"], heat: true, prod: ["NaCl"], fx: { s: "#f1f5f9", b: 2 }, eq: "NH₄Cl + NaOH →(t°) NaCl + NH₃↑ + H₂O", obs: "O‘tkir hidli ammiak ajraldi — nam qizil lakmus qog‘ozi ko‘karadi.", type: "Almashinish" },
    { id: "AlNaOH", need: ["Al", "NaOH"], prod: ["NaAlOH4"], fx: { b: 4, t: 12 }, eq: "2Al + 2NaOH + 6H₂O → 2Na[Al(OH)₄] + 3H₂↑", obs: "Alyuminiy ishqorda erib, vodorod ajratdi (amfoterlik).", type: "Oksidlanish-qaytarilish" },
    { id: "iodStarch", need: ["I2", "starch"], prod: ["iodStarch"], eq: "I₂ + kraxmal → to‘q ko‘k birikma", obs: "Eritma to‘q ko‘k-qora rangga kirdi — kraxmalga sifat reaksiyasi.", type: "Sifat reaksiyasi" },
    { id: "MgBurn", need: ["Mg"], heat: true, dry: true, prod: ["MgO"], fx: { fl: "#ffffff", s: "#f8fafc", t: 300 }, eq: "2Mg + O₂ →(t°) 2MgO", obs: "Magniy ko‘zni qamashtiruvchi oq alanga bilan yondi, oq kukun (MgO) qoldi.", type: "Birikish (yonish)" },
    { id: "CuHeat", need: ["Cu"], heat: true, dry: true, prod: ["CuO"], fx: { t: 80 }, eq: "2Cu + O₂ →(t°) 2CuO", obs: "Qizdirilgan mis sirti qorayib, mis(II) oksid hosil bo‘ldi.", type: "Birikish (oksidlanish)" },
    { id: "sugarHeat", need: ["sugar"], heat: true, dry: true, prod: ["C"], fx: { s: "#d6d3d1", t: 60 }, eq: "C₁₂H₂₂O₁₁ →(t°) 12C + 11H₂O", obs: "Shakar avval eridi, sarg‘aydi (karamel), so‘ng qorayib ko‘mirga aylandi.", type: "Parchalanish" },
  ];

  // ============================ IDISHLAR VA ASBOBLAR ============================
  const VES = {
    stakan: { n: "Kimyoviy stakan (250 ml)", cap: 4, path: "M22 20 L22 128 Q22 134 28 134 L72 134 Q78 134 78 128 L78 20", top: 26, bot: 133, mouth: [22, 78], grad: true },
    kolba: { n: "Konussimon kolba", cap: 4, path: "M42 8 L42 52 L14 124 Q11 134 22 134 L78 134 Q89 134 86 124 L58 52 L58 8", top: 54, bot: 133, mouth: [42, 58] },
    yumaloq: { n: "Yumaloq kolba", cap: 3, path: "M44 8 L44 60 A36 36 0 1 0 56 60 L56 8", top: 62, bot: 131, mouth: [44, 56] },
    probirka: { n: "Probirka", cap: 2, path: "M38 6 L38 118 A12 12 0 0 0 62 118 L62 6", top: 30, bot: 129, mouth: [38, 62] },
    kosa: { n: "Chinni kosacha (tigel)", cap: 1, path: "M10 92 Q12 132 50 132 Q88 132 90 92", top: 96, bot: 131, mouth: [10, 90], wide: true },
  };
  const TOOLS = { lamp: { n: "Spirt lampasi (qizdirish)" }, thermo: { n: "Termometr" }, rod: { n: "Shisha tayoqcha (aralashtirish)" } };
  const PAL = {
    ves: { ic: "⚗️", t: "Idishlar", items: Object.keys(VES) },
    tool: { ic: "🔥", t: "Asboblar", items: Object.keys(TOOLS) },
    s: { ic: "🧂", t: "Qattiq moddalar", items: Object.keys(SUB).filter((k) => SUB[k].st === "s" && SUB[k].n) },
    l: { ic: "💧", t: "Suyuq moddalar", items: Object.keys(SUB).filter((k) => SUB[k].st === "l" && SUB[k].n) },
    g: { ic: "☁️", t: "Gazlar", items: Object.keys(SUB).filter((k) => SUB[k].st === "g" && SUB[k].n) },
  };

  // ============================ TAYYOR TAJRIBALAR ============================
  const EXP = [
    { t: "Rux va xlorid kislota", g: "8-sinf", ic: "🫧", goal: "ZnHCl", setup: [["probirka", ["HCl"]]], steps: ["Probirkada xlorid kislota bor.", "«Qattiq moddalar»dan ruxni probirkaga tashlang.", "Vodorod pufakchalarini kuzating."] },
    { t: "Magniy kislotada", g: "8-sinf", ic: "⚡", goal: "MgHCl", setup: [["probirka", ["HCl"]]], steps: ["Probirkaga magniy lentasini tashlang.", "Shiddatli reaksiya va haroratni kuzating (termometr qo‘ying)."] },
    { t: "Temir mixni mis bilan qoplash", g: "8-sinf", ic: "🔩", goal: "FeCuSO4", setup: [["stakan", ["CuSO4"]]], steps: ["Stakanda ko‘k mis(II) sulfat eritmasi bor.", "Temir mixni stakanga tashlang.", "Mix sirti va eritma rangini kuzating."] },
    { t: "Natriy suvda", g: "8-sinf", ic: "🔥", goal: "NaH2O", setup: [["stakan", ["H2O", "phen"]]], steps: ["Stakanda fenolftaleinli suv bor.", "Natriy bo‘lagini tashlang.", "Natriyning harakati va eritma rangini kuzating."] },
    { t: "Marmar va kislota (CO₂ olish)", g: "8-sinf", ic: "🪨", goal: "CaCO3HCl", setup: [["kolba", ["HCl"]]], steps: ["Kolbaga marmar bo‘laklarini tashlang.", "Gaz ajralishini kuzating."] },
    { t: "Neytrallanish (indikator bilan)", g: "8-sinf", ic: "⚖️", goal: "NaOHHCl", setup: [["kolba", ["NaOH", "phen"]]], steps: ["Kolbada fenolftaleinli ishqor bor — eritma pushti.", "Xlorid kislota qo‘shing.", "Pushti rang yo‘qolishini kuzating."] },
    { t: "Xlorid ioniga sifat reaksiyasi", g: "9-sinf", ic: "⚪", goal: "AgNO3NaCl", setup: [["probirka", ["H2O"]]], steps: ["Probirkadagi suvga osh tuzi soling (eriydi).", "Kumush nitrat eritmasini qo‘shing.", "Oq cho‘kmani kuzating."] },
    { t: "Sulfat ioniga sifat reaksiyasi", g: "9-sinf", ic: "🤍", goal: "BaCl2H2SO4", setup: [["probirka", ["H2SO4"]]], steps: ["Probirkada sulfat kislota bor.", "Bariy xlorid eritmasini qo‘shing.", "Oq kristall cho‘kmani kuzating."] },
    { t: "Mis(II) gidroksid va uni qizdirish", g: "9-sinf", ic: "💙", goal: "CuOH2heat", setup: [["probirka", ["CuSO4"]]], steps: ["Mis(II) sulfatga natriy gidroksid qo‘shing — havorang cho‘kma.", "Spirt lampasini probirkaga olib keling (qizdiring).", "Cho‘kma rangi qanday o‘zgardi?"] },
    { t: "Temir(III) gidroksid", g: "9-sinf", ic: "🟤", goal: "FeCl3NaOH", setup: [["probirka", ["FeCl3"]]], steps: ["Temir(III) xlorid eritmasiga natriy gidroksid qo‘shing.", "Qo‘ng‘ir cho‘kmani kuzating."] },
    { t: "«Oltin yomg‘ir»", g: "9-sinf", ic: "✨", goal: "PbI2", setup: [["probirka", ["PbNO3"]]], steps: ["Qo‘rg‘oshin(II) nitratga kaliy yodid qo‘shing.", "Yorqin sariq cho‘kmani kuzating."] },
    { t: "Vodorod peroksidning katalitik parchalanishi", g: "8-sinf", ic: "🧪", goal: "H2O2MnO2", setup: [["kolba", ["H2O2"]]], steps: ["Kolbada vodorod peroksid bor.", "Katalizator — marganes(IV) oksid qo‘shing.", "Kislorod ajralishi va ko‘pikni kuzating."] },
    { t: "Kaliy permanganatdan kislorod olish", g: "8-sinf", ic: "💜", goal: "KMnO4heat", setup: [["probirka", ["KMnO4"]]], steps: ["Probirkada quruq kaliy permanganat bor.", "Spirt lampasi bilan qizdiring.", "Kislorod ajralishini kuzating."] },
    { t: "Ohakli suv va karbonat angidrid", g: "8-sinf", ic: "☁️", goal: "CaOH2CO2", setup: [["probirka", ["CaOH2"]]], steps: ["Probirkada tiniq ohakli suv bor.", "«Gazlar»dan CO₂ ni o‘tkazing.", "Loyqalanishni kuzating."] },
    { t: "Ohakni so‘ndirish", g: "8-sinf", ic: "♨️", goal: "CaOH2O", setup: [["kosa", ["CaO"]]], steps: ["Kosachada so‘ndirilmagan ohak bor.", "Suv qo‘shing va termometr qo‘ying.", "Issiqlik ajralishini kuzating."] },
    { t: "Shakardan «qora ilon»", g: "10-sinf", ic: "🐍", goal: "sugarH2SO4", setup: [["stakan", ["sugar"]]], steps: ["Stakanda shakar bor.", "Konsentrlangan sulfat kislota qo‘shing.", "Shakarning ko‘mirga aylanishini kuzating."] },
    { t: "Termit reaksiyasi", g: "9-sinf", ic: "🎆", goal: "thermite", setup: [["kosa", ["thermite"]]], steps: ["Kosachada termit aralashmasi (Fe₂O₃ + Al) bor.", "Spirt lampasi bilan qizdiring.", "Yorqin reaksiyani kuzating (haqiqatda magniy pilik bilan yondiriladi)."] },
    { t: "Mis va konsentrlangan nitrat kislota", g: "10-sinf", ic: "🟫", goal: "CuHNO3", setup: [["probirka", ["HNO3k"]]], steps: ["Probirkaga mis simini tashlang.", "Qo‘ng‘ir gaz va eritma rangini kuzating."] },
    { t: "Magniyning yonishi", g: "8-sinf", ic: "💡", goal: "MgBurn", setup: [["kosa", ["Mg"]]], steps: ["Kosachada magniy lentasi bor.", "Spirt lampasi bilan qizdiring.", "Yorqin oq alangani kuzating."] },
    { t: "Kraxmalni yod bilan aniqlash", g: "10-sinf", ic: "🔵", goal: "iodStarch", setup: [["probirka", ["I2"]]], steps: ["Probirkada yod eritmasi bor.", "Kraxmal qo‘shing.", "To‘q ko‘k rangni kuzating."] },
    { t: "Indikatorlar: kislota, neytral, ishqor", g: "8-sinf", ic: "🌈", goal: null, setup: [["probirka", ["HCl", "litmus"]], ["probirka", ["H2O", "litmus"]], ["probirka", ["NaOH", "litmus"]]], steps: ["Uchta probirkada lakmusli eritmalar: kislota, suv, ishqor.", "Ranglarni solishtiring: qizil — kislotali, binafsha — neytral, ko‘k — ishqoriy.", "Boshqa probirkalarga fenolftalein yoki metiloranj qo‘shib ko‘ring."] },
  ];

  // ============================ HOLAT ============================
  let items = [], uid = 0, sel = null, picked = null, guide = null, logN = 0;
  const bench = () => document.getElementById("vlBench");

  // ============================ CHIZISH (haqiqiy ko‘rinish) ============================
  const hx = (c) => { c = (c || "#ffffff").replace("#", ""); if (c.length === 3) c = c.split("").map((x) => x + x).join(""); return [0, 2, 4].map((i) => parseInt(c.substr(i, 2), 16)); };
  const rgb = (a, al) => (al == null ? `rgb(${a.map(Math.round).join(",")})` : `rgba(${a.map(Math.round).join(",")},${al})`);
  const BROWN = ["AgNO3", "H2O2", "HNO3k", "I2"], DROP = ["phen", "litmus", "mo"];
  const FORM = { Zn: "gran", Mg: "ribbon", Fe: "nail", Cu: "wire", Na: "cube", Al: "foil", CaCO3: "chunk", Na2CO3: "powder", CaO: "chunk", MnO2: "powder", KMnO4: "crystal", NaCls: "powder", sugar: "powder",
    thermite: "powder", NH4Cl: "powder", starch: "powder", CuDep: "coat", CuO: "powder", MgO: "powder", C: "carbon", K2MnO4: "powder", FeMelt: "melt", CaOs: "chunk" };
  let gid = 0;
  /** Qattiq modda shakli (idish tubida yoki banka ichida) */
  function solid(k, cx, by, s, extra) {
    const c = (SUB[k] && SUB[k].c) || "#999", f = FORM[k] || "powder", id = "s" + ++gid;
    const metal = (col) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${col}"/><stop offset="1" stop-color="#374151"/></linearGradient></defs>`;
    if (f === "gran") return metal(c) + [[-14, 0, 6], [-4, -2, 7], [7, 0, 6], [15, -1, 5], [2, -8, 5]].map(([dx, dy, r]) => `<path d="M${cx + dx * s - r * s} ${by + dy * s} l${r * s * 0.6} ${-r * s} l${r * s} ${r * s * 0.2} l${r * s * 0.5} ${r * s * 0.8} l${-r * s * 0.7} ${r * s * 0.6} z" fill="url(#${id})" stroke="#1f2937" stroke-width=".5"/>`).join("");
    if (f === "ribbon") return metal(c) + `<path d="M${cx - 22 * s} ${by - 2} q${10 * s} ${-12 * s} ${20 * s} ${-3 * s} t${22 * s} ${-4 * s}" fill="none" stroke="url(#${id})" stroke-width="${3.2 * s}" stroke-linecap="round"/>`;
    if (f === "nail") { const cu = extra || 0, col = cu > 0.05 ? `rgb(${Math.round(107 + (180 - 107) * cu)},${Math.round(114 + (83 - 114) * cu)},${Math.round(128 + (9 - 128) * cu)})` : c;
      return metal(col) + `<g transform="rotate(-12 ${cx} ${by - 4})"><rect x="${cx - 24 * s}" y="${by - 6 * s}" width="${44 * s}" height="${3.4 * s}" rx="1" fill="url(#${id})" stroke="#111827" stroke-width=".4"/><rect x="${cx - 27 * s}" y="${by - 8.5 * s}" width="${3.5 * s}" height="${8.5 * s}" rx="1" fill="url(#${id})"/><path d="M${cx + 20 * s} ${by - 6 * s} l${6 * s} ${1.7 * s} l${-6 * s} ${1.7 * s}z" fill="url(#${id})"/></g>`; }
    if (f === "wire") return `<path d="M${cx - 16 * s} ${by - 4} c${4 * s} ${-14 * s} ${10 * s} ${-14 * s} ${8 * s} 0 s${10 * s} ${-14 * s} ${8 * s} 0 s${10 * s} ${-14 * s} ${8 * s} 0 s${10 * s} ${-14 * s} ${8 * s} 0" fill="none" stroke="#c2410c" stroke-width="${2.2 * s}" stroke-linecap="round"/><path d="M${cx - 16 * s} ${by - 5} c${4 * s} ${-14 * s} ${10 * s} ${-14 * s} ${8 * s} 0" fill="none" stroke="#fdba74" stroke-width="${0.8 * s}"/>`;
    if (f === "cube") return `<g><rect x="${cx - 6 * s}" y="${by - 10 * s}" width="${12 * s}" height="${9 * s}" rx="${1.5 * s}" fill="#d1d5db" stroke="#6b7280" stroke-width=".6"/><rect x="${cx - 5 * s}" y="${by - 9.5 * s}" width="${10 * s}" height="${2 * s}" fill="#fff" opacity=".7"/></g>`;
    if (f === "foil") return metal(c) + `<path d="M${cx - 14 * s} ${by} l${4 * s} ${-12 * s} l${8 * s} ${4 * s} l${6 * s} ${-6 * s} l${8 * s} ${10 * s} l${-6 * s} ${4 * s} z" fill="url(#${id})" stroke="#64748b" stroke-width=".5"/>`;
    if (f === "chunk") return [[-12, 0, 9], [3, -1, 10], [14, 0, 7]].map(([dx, dy, r]) => `<path d="M${cx + dx * s - r * s} ${by} q${-1} ${-r * s * 1.1} ${r * s * 0.8} ${-r * s * 1.2} q${r * s} ${0} ${r * s * 1.2} ${r * s * 1.2} z" fill="${c}" stroke="#94a3b8" stroke-width=".6"/>`).join("");
    if (f === "crystal") return [[-12, 0], [-4, 0], [5, 0], [12, 0], [0, -6]].map(([dx, dy], i) => `<path d="M${cx + dx * s} ${by + dy * s} l${3 * s} ${-9 * s} l${3 * s} ${9 * s} z" fill="#3b0764" stroke="#a855f7" stroke-width=".6" transform="rotate(${i * 23 - 30} ${cx + dx * s} ${by})"/>`).join("");
    if (f === "coat") return `<ellipse cx="${cx}" cy="${by - 3}" rx="${18 * s}" ry="${4 * s}" fill="#b45309"/><g fill="#92400e">${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${cx - 15 * s + i * 6 * s}" cy="${by - 4 - (i % 2) * 2}" r="${1.8 * s}"/>`).join("")}</g>`;
    if (f === "melt") return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#fef9c3"/><stop offset=".4" stop-color="#fb923c"/><stop offset="1" stop-color="#7c2d12"/></radialGradient></defs><ellipse cx="${cx}" cy="${by - 4}" rx="${20 * s}" ry="${6 * s}" fill="url(#${id})"/>`;
    if (f === "carbon") return `<path d="M${cx - 18 * s} ${by} q${-4} ${-40 * s} ${8 * s} ${-70 * s} q${10 * s} ${-14 * s} ${22 * s} ${-2 * s} q${8 * s} ${30 * s} ${6 * s} ${72 * s} z" fill="#0a0a0a"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<circle cx="${cx - 8 * s + (i % 3) * 8 * s}" cy="${by - 12 * s - i * 8 * s}" r="${1.6 * s}" fill="#262626"/>`).join("")}`;
    // kukun uyumi
    return `<path d="M${cx - 22 * s} ${by} q${22 * s} ${-18 * s} ${44 * s} 0 z" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width=".5"/>${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${cx - 12 * s + i * 5 * s}" cy="${by - 2 - (i % 3) * 2.5 * s}" r="${0.9 * s}" fill="rgba(0,0,0,.18)"/>`).join("")}`;
  }
  /** Reaktiv idishi (palitra uchun) */
  function bottle(k) {
    const d = SUB[k], id = "b" + ++gid;
    if (d.st === "g") return `<svg viewBox="0 0 48 64" class="vl-ico"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#94a3b8"/><stop offset=".4" stop-color="#f1f5f9"/><stop offset="1" stop-color="#475569"/></linearGradient></defs><rect x="14" y="14" width="20" height="46" rx="9" fill="url(#${id})" stroke="#334155"/><rect x="20" y="6" width="8" height="9" fill="#1f2937"/><rect x="15" y="3" width="18" height="4" rx="2" fill="#111827"/><rect x="16" y="30" width="16" height="10" rx="1.5" fill="#fff"/><text x="24" y="38" text-anchor="middle" font-size="6" font-weight="700" fill="#0f172a">CO₂</text></svg>`;
    if (DROP.includes(k)) return `<svg viewBox="0 0 48 64" class="vl-ico"><path d="M17 26 h14 q4 2 4 7 v22 q0 5 -5 5 h-12 q-5 0 -5 -5 v-22 q0 -5 4 -7z" fill="rgba(255,255,255,.55)" stroke="#cbd5e1"/><path d="M13 42 h22 v13 q0 5 -5 5 h-12 q-5 0 -5 -5z" fill="${k === "phen" ? "#f8fafc" : d.c}" opacity=".75"/><rect x="20" y="18" width="8" height="9" fill="#e5e7eb" stroke="#94a3b8"/><ellipse cx="24" cy="12" rx="6" ry="8" fill="#111827"/><rect x="14" y="31" width="20" height="8" rx="1.5" fill="#fff"/></svg>`;
    if (d.st === "s") return `<svg viewBox="0 0 48 64" class="vl-ico"><defs><clipPath id="${id}"><rect x="8" y="18" width="32" height="42" rx="6"/></clipPath></defs><rect x="8" y="18" width="32" height="42" rx="6" fill="rgba(255,255,255,.6)" stroke="#cbd5e1"/><g clip-path="url(#${id})">${solid(k, 24, 58, 0.62)}</g><rect x="7" y="10" width="34" height="9" rx="2.5" fill="#1e293b"/><rect x="11" y="26" width="26" height="9" rx="1.5" fill="#fff" opacity=".95"/><text x="24" y="33" text-anchor="middle" font-size="5.6" font-weight="700" fill="#0f172a">${esc(d.f.replace(/ .*$/, "").slice(0, 9))}</text></svg>`;
    const brown = BROWN.includes(k);
    return `<svg viewBox="0 0 48 64" class="vl-ico"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${brown ? "rgba(146,64,14,.75)" : "rgba(255,255,255,.55)"}"/><stop offset=".45" stop-color="${brown ? "rgba(180,83,9,.45)" : "rgba(255,255,255,.2)"}"/><stop offset="1" stop-color="${brown ? "rgba(120,53,15,.85)" : "rgba(203,213,225,.6)"}"/></linearGradient></defs>
      <path d="M19 14 h10 v6 q11 4 11 15 v20 q0 6 -6 6 h-20 q-6 0 -6 -6 v-20 q0 -11 11 -15z" fill="url(#${id})" stroke="${brown ? "#78350f" : "#cbd5e1"}"/>
      <path d="M9 40 h30 v15 q0 5 -5 5 h-20 q-5 0 -5 -5z" fill="${d.c}" opacity="${brown ? 0.35 : Math.max(0.3, d.a || 0.3)}"/>
      <path d="M18 4 h12 l-1 10 h-10z" fill="rgba(226,232,240,.95)" stroke="#94a3b8"/><rect x="12" y="30" width="24" height="9" rx="1.5" fill="#fff"/><text x="24" y="37" text-anchor="middle" font-size="5.6" font-weight="700" fill="#0f172a">${esc(d.f.replace(/ .*$/, "").slice(0, 9))}</text>
      <path d="M13 34 v18" stroke="#fff" stroke-width="2" opacity=".4" stroke-linecap="round"/></svg>`;
  }
  const lampSVG = (on, w) => { const id = "f" + ++gid; return `<svg viewBox="0 0 60 80" class="vl-ico" ${w ? `style="width:${w}px"` : ""}><defs><radialGradient id="${id}" cx=".5" cy=".85" r=".8"><stop offset="0" stop-color="#60a5fa"/><stop offset=".35" stop-color="#fde047"/><stop offset=".8" stop-color="#f97316"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient></defs>
    ${on ? `<path class="vl-flame" d="M30 2 q10 14 6 24 q-2 6 -6 6 q-4 0 -6 -6 q-4 -10 6 -24z" fill="url(#${id})"/>` : ""}<rect x="28.5" y="28" width="3" height="8" fill="#e7e5e4"/><rect x="23" y="35" width="14" height="8" rx="1.5" fill="#9ca3af" stroke="#4b5563"/>
    <path d="M10 46 h40 q6 6 6 16 q0 14 -26 14 q-26 0 -26 -14 q0 -10 6 -16z" fill="rgba(224,242,254,.45)" stroke="#e2e8f0" stroke-width="1.5"/><path d="M6 60 q0 14 24 14 q24 0 24 -14z" fill="#bfdbfe" opacity=".55"/><path d="M12 52 q-2 8 0 14" stroke="#fff" stroke-width="2" opacity=".6"/></svg>`; };
  const toolIco = (k) => k === "lamp" ? lampSVG(true)
    : k === "thermo" ? `<svg viewBox="0 0 30 80" class="vl-ico"><rect x="11" y="3" width="8" height="62" rx="4" fill="rgba(255,255,255,.9)" stroke="#94a3b8"/><rect x="13.5" y="28" width="3" height="38" fill="#dc2626"/><circle cx="15" cy="69" r="7" fill="#dc2626" stroke="#7f1d1d" stroke-width=".6"/>${[10, 18, 26, 34, 42, 50].map((y) => `<line x1="19" x2="22" y1="${y}" y2="${y}" stroke="#475569" stroke-width=".8"/>`).join("")}</svg>`
    : `<svg viewBox="0 0 30 80" class="vl-ico"><rect x="12.5" y="4" width="5" height="72" rx="2.5" fill="rgba(224,242,254,.85)" stroke="#94a3b8"/><rect x="13.5" y="8" width="1.4" height="64" fill="#fff" opacity=".8"/></svg>`;
  function liquidColor(v) {
    const ph = phOf(v); let best = null;
    Object.entries(v.c).forEach(([k, n]) => { const d = SUB[k]; if (!n || !d || d.ind || !d.c || !(d.st === "l" || d.st === "aq")) return; const a = d.a || 0.2; if (!best || a > best[1]) best = [d.c, a]; });
    let ind = null;
    if (v.c.phen) ind = ph >= 8.2 ? ["#ec4899", 0.72] : null;
    if (v.c.litmus) ind = ph < 5 ? ["#dc2626", 0.72] : ph > 8 ? ["#2563eb", 0.72] : ["#7c3aed", 0.58];
    if (v.c.mo) ind = ph < 3.1 ? ["#dc2626", 0.75] : ph > 4.4 ? ["#facc15", 0.7] : ["#f97316", 0.72];
    if (ind && (!best || ind[1] >= best[1] - 0.1)) best = ind;
    return best || ["#dbeafe", 0.22];
  }
  function phOf(v) {
    const has = (k) => (v.c[k] || 0) > 0;
    if (ACIDS.some(has)) return 1;
    if (["NaOH", "NaOHaq", "CaOH2", "CaOH2aq", "NaAlOH4"].some(has)) return 13;
    if (has("Na2CO3")) return 11;
    return 7;
  }
  // Vizual holat: rang, qattiq moddalar va cho‘kma asta-sekin o‘zgaradi (haqiqiy reaksiya tezligi)
  function visInit(v) { const [c, a] = liquidColor(v); v.col = hx(c); v.al = a; v.sv = {}; v.pv = 0; Object.entries(v.c).forEach(([k, n]) => { if (SUB[k] && SUB[k].st === "s") v.sv[k] = n; }); }
  const pptTotal = (v) => Object.entries(v.c).reduce((a, [k, n]) => a + (SUB[k] && SUB[k].st === "p" ? n : 0), 0);
  function vesselSVG(v, icon) {
    const V = VES[v.k], vol = Math.min(1, v.vol / V.cap), h = (V.bot - V.top) * vol, liqTop = V.bot - h, cid = "c" + v.id + "_" + ++gid, gg = "g" + gid, lg = "l" + gid;
    const pt = pptTotal(v), pptH = Math.min(h * 0.4, (v.pv || 0) * 7), turb = Math.max(0, Math.min(0.75, (pt - (v.pv || 0)) * 0.9));
    const pptCol = (() => { const e = Object.entries(v.c).filter(([k, n]) => n > 0 && SUB[k].st === "p"); return e.length ? SUB[e[e.length - 1][0]].c : "#fff"; })();
    const cx = (V.mouth[0] + V.mouth[1]) / 2, w = V.mouth[1] - V.mouth[0], s = V.wide ? 1 : Math.min(1, (V.k === "probirka" ? 22 : w * 1.6) / 46);
    // qattiq moddalar
    let sol = "", sx = 0; const ks = Object.keys(v.sv || {}).filter((k) => (v.sv[k] || 0) > 0.03);
    ks.forEach((k) => {
      if (k === "CuDep" && (v.sv.Fe || 0) > 0.03) return;
      const amt = Math.min(1, v.sv[k]), sc = s * (0.45 + 0.55 * amt);
      if (k === "Na" && vol > 0) { const t = Date.now() / 300, dx = v.naUntil > Date.now() ? Math.sin(t) * (w / 2 - 8) * 0.8 : 0; sol += solid("Na", cx + dx, liqTop + 3, sc * 0.8); return; }
      sol += solid(k, cx + (ks.length > 1 ? (sx++ % 2 ? 9 : -9) * s : 0), V.bot - 1, sc, k === "Fe" ? Math.min(1, v.sv.CuDep || 0) : 0);
    });
    const [lr, lgc, lb] = v.col || [219, 234, 254];
    const lit = [Math.min(255, lr + 40), Math.min(255, lgc + 40), Math.min(255, lb + 40)];
    const grads = V.k === "stakan" ? [[200, 50], [150, 75], [100, 100], [50, 117]] : V.k === "kolba" ? [[150, 88], [100, 105], [50, 120]] : [];
    return `<svg viewBox="-10 0 120 150" class="vl-ves-svg"><defs>
        <linearGradient id="${gg}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".18" stop-color="#fff" stop-opacity=".08"/><stop offset=".75" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient>
        <linearGradient id="${lg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rgb(lit)}"/><stop offset="1" stop-color="${rgb(v.col || [219, 234, 254])}"/></linearGradient>
        <clipPath id="${cid}"><path d="${V.path} Z"/></clipPath></defs>
      ${icon ? "" : `<ellipse cx="${cx}" cy="${V.bot + 3}" rx="${V.wide ? 42 : Math.max(16, w * 0.9)}" ry="3.5" fill="#000" opacity=".28"/>`}
      <g clip-path="url(#${cid})">
        ${vol > 0 ? `<rect x="-10" y="${liqTop}" width="120" height="${h + 4}" fill="url(#${lg})" opacity="${Math.min(0.92, (v.al || 0.22) + 0.08)}"/><path d="M-10 ${liqTop + 1.2} Q${cx} ${liqTop + 3.2} 110 ${liqTop + 1.2}" stroke="#fff" stroke-width="1.6" fill="none" opacity=".55"/>` : ""}
        ${turb > 0.02 ? `<rect x="-10" y="${liqTop}" width="120" height="${h}" fill="${pptCol}" opacity="${turb}"/>` : ""}
        ${pptH > 0.5 ? `<path d="M-10 ${V.bot - pptH} q30 -2.5 60 0 t60 0 V${V.bot + 4} H-10z" fill="${pptCol}" opacity=".95"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${V.mouth[0] + (i * 13) % Math.max(10, w)}" cy="${V.bot - pptH * (0.3 + (i % 3) * 0.2)}" r="1.3" fill="rgba(0,0,0,.12)"/>`).join("")}` : ""}
        ${sol}
      </g>
      <path d="${V.path}" fill="url(#${gg})" stroke="rgba(248,250,252,.95)" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="${V.path}" fill="none" stroke="rgba(148,163,184,.55)" stroke-width=".6" transform="translate(1.2 0)"/>
      <line x1="${V.mouth[0] - 2.5}" x2="${V.mouth[1] + 2.5}" y1="${V.k === "kosa" ? 92 : 7}" y2="${V.k === "kosa" ? 92 : 7}" stroke="rgba(248,250,252,.95)" stroke-width="3" stroke-linecap="round"/>
      ${grads.map(([ml, y]) => `<line x1="${V.mouth[0] + (V.k === "kolba" ? (y - 52) * 0.36 + 6 : 4)}" x2="${V.mouth[0] + (V.k === "kolba" ? (y - 52) * 0.36 + 16 : 14)}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,.75)" stroke-width=".9"/><text x="${V.mouth[0] + (V.k === "kolba" ? (y - 52) * 0.36 + 18 : 16)}" y="${y + 2.2}" font-size="5.5" fill="rgba(255,255,255,.8)" font-family="Arial">${ml}</text>`).join("")}
      ${V.k === "stakan" ? `<text x="62" y="40" font-size="6" fill="rgba(255,255,255,.75)" font-family="Arial">250 ml</text>` : ""}
      <path d="M${V.mouth[0] + 3.5} ${Math.max(V.top - 10, 12)} v${(V.bot - V.top) * 0.55}" stroke="#fff" stroke-width="2.6" opacity=".35" stroke-linecap="round"/></svg>`;
  }
  const vesIco = (k) => vesselSVG({ id: "i" + k, k, c: {}, vol: 0, sv: {}, pv: 0 }, true);
  const iconOf = (cat, k) => (cat === "ves" ? vesIco(k) : cat === "tool" ? toolIco(k) : bottle(k));
  const nameOf = (cat, k) => (cat === "ves" ? VES[k].n : cat === "tool" ? TOOLS[k].n : SUB[k].n);
  /** Qizdirish qurilmasi: probirka uchun shtativ, boshqa idishlar uchun uchoyoq va to‘r */
  const rigSVG = (v) => {
    const tube = v.k === "probirka" || v.k === "yumaloq";
    return `<svg viewBox="0 0 160 110" class="vl-rig-svg">
      ${tube ? `<rect x="6" y="100" width="70" height="8" rx="2" fill="#374151"/><rect x="14" y="-170" width="5" height="272" fill="url(#rod)" /><rect x="10" y="-150" width="13" height="9" rx="2" fill="#374151"/><rect x="22" y="-148" width="50" height="5" fill="#6b7280"/><path d="M70 -152 h22 v14 h-22 z" fill="none" stroke="#374151" stroke-width="3"/><defs><linearGradient id="rod" x1="0" x2="1"><stop offset="0" stop-color="#6b7280"/><stop offset=".5" stop-color="#e5e7eb"/><stop offset="1" stop-color="#4b5563"/></linearGradient></defs>`
        : `<path d="M44 4 L30 104 M116 4 L130 104 M80 4 L80 30" stroke="#374151" stroke-width="4" stroke-linecap="round"/><rect x="34" y="0" width="92" height="6" rx="1" fill="#6b7280"/><path d="M38 1 h84 M38 3 h84 M38 5 h84" stroke="#cbd5e1" stroke-width=".5" stroke-dasharray="1.5 1.5"/><circle cx="80" cy="3" r="9" fill="#f5f5f4" opacity=".7"/>`}
      <g transform="translate(55 ${tube ? 4 : 30}) scale(.84)">${lampSVG(!!v.heat)}</g></svg>`;
  };
  function render(v) {
    const el = document.getElementById("it" + v.id); if (!el) return;
    if (v.type === "ves") {
      el.querySelector(".vl-body").innerHTML = vesselSVG(v);
      const cont = Object.entries(v.c).filter(([k, n]) => n > 0 && SUB[k]).map(([k]) => SUB[k].f).filter((x, i, a) => a.indexOf(x) === i);
      el.querySelector(".vl-lbl").innerHTML = `<b>${esc(VES[v.k].n)}</b>${cont.length ? `<span>${cont.map(esc).join(" · ")}</span>` : `<span class="mut">bo‘sh</span>`}`;
      const rg = el.querySelector(".vl-lamp"); rg.hidden = !v.lamp; if (v.lamp) rg.innerHTML = rigSVG(v);
      el.classList.toggle("tube", v.k === "probirka" || v.k === "yumaloq");
      const th = el.querySelector(".vl-th"); th.hidden = !v.thermo; th.innerHTML = `<i class="vl-th-bar"><b style="height:${Math.max(6, Math.min(100, v.temp / 1.2))}%"></b></i>${Math.round(v.temp)} °C`;
    }
    el.classList.toggle("sel", sel === v.id);
  }

  // ============================ EFFEKTLAR ============================
  function bubble(v, el) {
    const box = el.querySelector(".vl-fx"), V = VES[v.k], liqTop = V.bot - (V.bot - V.top) * Math.min(1, v.vol / V.cap), W = box.offsetWidth || 160, sc = W / 120;
    if (v.vol <= 0) return;
    const s = document.createElement("i"); s.className = "vl-bub";
    const x0 = (V.mouth[0] + 10) + Math.random() * (V.mouth[1] - V.mouth[0] - 0) * 0.85 - (V.k === "kolba" ? 0 : 6);
    s.style.left = `${(x0 + (V.k === "kolba" ? (Math.random() - 0.5) * 40 : 0)) * sc}px`; s.style.top = `${(V.bot - 4) * sc}px`;
    s.style.setProperty("--h", `${Math.max(10, (V.bot - 4 - liqTop)) * sc}px`); const r = 2 + Math.random() * 4; s.style.width = s.style.height = r + "px";
    s.style.animationDuration = `${1.2 + Math.random() * 1.2}s`; box.appendChild(s); setTimeout(() => s.remove(), 2600);
  }
  function smoke(v, el) {
    const box = el.querySelector(".vl-fx"), V = VES[v.k], sc = (box.offsetWidth || 160) / 120, s = document.createElement("i");
    s.className = "vl-smoke"; s.style.background = v.smokeCol || "#e5e7eb"; s.style.left = `${((V.mouth[0] + V.mouth[1]) / 2 + 10 + (Math.random() - 0.5) * 10) * sc - 11}px`; s.style.top = `${(V.k === "kosa" ? 86 : 2) * sc}px`;
    box.appendChild(s); setTimeout(() => s.remove(), 3400);
  }
  function fx(v, f) {
    const el = document.getElementById("it" + v.id); if (!el || !f) return; const box = el.querySelector(".vl-fx"), now = Date.now();
    const V = VES[v.k], sc = (box.offsetWidth || 160) / 120, liqTop = V.bot - (V.bot - V.top) * Math.min(1, v.vol / V.cap);
    if (f.b) { v.bubUntil = Math.max(v.bubUntil || 0, now + 4500 + f.b * 1500); v.bubRate = Math.max(v.bubRate || 0, f.b); }
    if (f.s) { v.smokeUntil = now + 5000; v.smokeCol = f.s; }
    if (f.fl) { const s = document.createElement("i"); s.className = "vl-flash"; s.style.background = `radial-gradient(circle, #fff 0%, ${f.fl} 35%, transparent 70%)`; box.appendChild(s); setTimeout(() => s.remove(), 1600);
      for (let i = 0; i < 22; i++) { const p = document.createElement("i"); p.className = "vl-spark"; p.style.background = f.fl; p.style.color = f.fl; p.style.setProperty("--dx", `${(Math.random() - 0.5) * 180}px`); p.style.setProperty("--dy", `${-40 - Math.random() * 120}px`); p.style.left = `${((V.mouth[0] + V.mouth[1]) / 2 + 10) * sc}px`; p.style.top = `${liqTop * sc}px`; box.appendChild(p); setTimeout(() => p.remove(), 1400); } }
    if (f.foam) { const s = document.createElement("i"); s.className = "vl-foam"; s.style.background = f.foam; s.style.left = `${(V.mouth[0] + 10) * sc}px`; s.style.width = `${(V.mouth[1] - V.mouth[0]) * sc}px`; s.style.bottom = `${(150 - 7) * sc}px`; s.style.bottom = `calc(100% - ${8 * sc}px)`; box.appendChild(s); setTimeout(() => s.remove(), 6000); }
    if (f.t) v.tTarget = (v.tTarget || v.temp) + f.t;
  }
  // Animatsiya sikli: rang, erish, cho‘kish, pufakchalar, tutun, harorat
  setInterval(() => {
    const now = Date.now();
    items.forEach((v) => {
      if (v.type !== "ves") return; const el = document.getElementById("it" + v.id); if (!el) return;
      let ch = false; const [tc, ta] = liquidColor(v), T = hx(tc);
      if (!v.col) visInit(v);
      const dc = Math.abs(v.col[0] - T[0]) + Math.abs(v.col[1] - T[1]) + Math.abs(v.col[2] - T[2]) + Math.abs((v.al || 0) - ta) * 255;
      if (dc > 2) { v.col = v.col.map((x, i) => x + (T[i] - x) * 0.06); v.al += (ta - v.al) * 0.06; ch = true; }
      Object.keys({ ...v.sv, ...v.c }).forEach((k) => { if (!SUB[k] || SUB[k].st !== "s") return; const tgt = v.c[k] || 0, cur = v.sv[k] || 0; if (Math.abs(tgt - cur) > 0.01) { v.sv[k] = cur + (tgt - cur) * (tgt > cur ? 0.08 : 0.035); ch = true; } else v.sv[k] = tgt; });
      const pt = pptTotal(v); if (Math.abs(pt - v.pv) > 0.01) { v.pv += (pt - v.pv) * 0.03; ch = true; } else v.pv = pt;
      if (v.naUntil > now) ch = true;
      if (v.bubUntil > now && v.vol > 0) for (let i = 0; i < v.bubRate; i++) if (Math.random() < 0.6) bubble(v, el);
      if (v.smokeUntil > now && Math.random() < 0.35) smoke(v, el);
      if (v.heat && v.vol > 0 && v.temp > 95 && Math.random() < 0.5) bubble(v, el);
      const tgtT = v.heat ? (v.vol ? 100 : 420) : 25; if (v.tTarget != null) { v.temp += (v.tTarget - v.temp) * 0.15; if (Math.abs(v.tTarget - v.temp) < 1) v.tTarget = null; } else v.temp += (tgtT - v.temp) * (v.heat ? 0.02 : 0.01);
      if (v.thermo) { const th = el.querySelector(".vl-th"); th.innerHTML = `<i class="vl-th-bar"><b style="height:${Math.max(6, Math.min(100, v.temp / 1.2))}%"></b></i>${Math.round(v.temp)} °C`; }
      if (ch) el.querySelector(".vl-body").innerHTML = vesselSVG(v);
      if (v.heat && Math.random() < 0.02) react(v, true);
    });
  }, 100);

  // ============================ REAKSIYA DVIGATELI ============================
  function react(v, quiet) {
    let did = 0;
    for (let guard = 0; guard < 8; guard++) {
      const r = R.find((x) => x.need.every((k) => (v.c[k] || 0) > 0) && (!x.cat || x.cat.every((k) => (v.c[k] || 0) > 0)) && (!x.heat || v.heat) && (!x.dry || v.vol === 0));
      if (!r) break;
      r.need.forEach((k) => { if (!(r.keep || []).includes(k)) v.c[k] = Math.max(0, v.c[k] - 1); });
      (r.prod || []).forEach((k) => { v.c[k] = (v.c[k] || 0) + 1; });
      if (r.id === "NaH2O") v.naUntil = Date.now() + 6000;
      did++; render(v); fx(v, r.fx); log(r, v); checkGoal(r.id);
    }
    if (!did && !quiet) render(v);
    return did;
  }
  function log(r, v) {
    const L = document.getElementById("vlLog"); if (!L) return;
    const e = document.createElement("div"); e.className = "vl-log-e"; logN++;
    e.innerHTML = `<small>#${logN} · ${esc(VES[v.k].n)} · ${esc(r.type)}</small><b class="vl-eq">${esc(r.eq)}</b><p>${esc(r.obs)}</p>`;
    L.prepend(e); const em = document.getElementById("vlLogEmpty"); if (em) em.remove();
  }
  function addSub(v, k) {
    const d = SUB[k], V = VES[v.k];
    if (d.st === "l") { if (v.vol >= V.cap) return toast("Idish to‘lib qoldi! Boshqa idish oling."); v.vol++; }
    v.c[k] = (v.c[k] || 0) + 1; if (d.st === "s") { v.sv = v.sv || {}; v.sv[k] = (v.sv[k] || 0) + 1; }
    if (d.st === "g") toast(`${d.f} gazi idish orqali o‘tkazildi`);
    render(v); if (!react(v)) toast(`${d.n} → ${V.n}`);
  }

  // ============================ ISH STOLI ============================
  function addItem(type, k, x, y) {
    const b = bench(), r = b.getBoundingClientRect();
    const it = { id: ++uid, type, k, x: x ?? r.width / 2 - 60, y: y ?? 60, c: {}, vol: 0, temp: 25, heat: false, lamp: false, thermo: false };
    items.push(it); visInit(it);
    const el = document.createElement("div"); el.className = `vl-item vl-${type}`; el.id = "it" + it.id; el.style.left = it.x + "px"; el.style.top = it.y + "px";
    el.innerHTML = `<div class="vl-th" hidden></div><div class="vl-body"></div><div class="vl-fx"></div><div class="vl-lamp" hidden></div><div class="vl-lbl"></div>`;
    b.appendChild(el); makeDrag(el, it); render(it); return it;
  }
  function makeDrag(el, it) {
    let sx, sy, ox, oy, moved;
    el.addEventListener("pointerdown", (e) => {
      if (e.button) return; e.preventDefault(); sx = e.clientX; sy = e.clientY; ox = it.x; oy = it.y; moved = false; el.setPointerCapture(e.pointerId);
      const mv = (ev) => { const dx = ev.clientX - sx, dy = ev.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 5) moved = true; if (!moved) return; const b = bench().getBoundingClientRect();
        it.x = Math.max(0, Math.min(b.width - el.offsetWidth, ox + dx)); it.y = Math.max(0, Math.min(b.height - el.offsetHeight, oy + dy)); el.style.left = it.x + "px"; el.style.top = it.y + "px"; };
      const up = () => { el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); if (!moved) tapItem(it); };
      el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up);
    });
  }
  function tapItem(it) {
    if (picked) { const p = picked; setPicked(null); return applyTo(it, p.cat, p.k); }
    sel = sel === it.id ? null : it.id; items.forEach(render); toolbar();
  }
  function applyTo(v, cat, k) {
    if (cat === "ves") return toast("Idishni stolning bo‘sh joyiga qo‘ying");
    if (cat === "tool") {
      if (k === "lamp") { v.lamp = true; v.heat = !v.heat; toast(v.heat ? "🔥 Qizdirish boshlandi" : "Lampa o‘chirildi"); render(v); if (v.heat) react(v); return; }
      if (k === "thermo") { v.thermo = true; render(v); return toast("🌡 Termometr qo‘yildi"); }
      if (k === "rod") { toast("🥄 Aralashtirildi"); return react(v); }
    }
    addSub(v, k);
  }
  function toolbar() {
    const t = document.getElementById("vlTool"), v = items.find((x) => x.id === sel);
    if (!v) { t.hidden = true; return; } t.hidden = false;
    t.innerHTML = `<b>${esc(VES[v.k].n)}</b><button data-a="heat">${v.heat ? "❄ Qizdirishni to‘xtatish" : "🔥 Qizdirish"}</button><button data-a="stir">🥄 Aralashtirish</button><button data-a="thermo">🌡 Termometr</button><button data-a="empty">🧽 Bo‘shatish</button><button data-a="del">🗑 Olib tashlash</button>`;
    t.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => {
      const a = b.dataset.a;
      if (a === "heat") { v.lamp = true; v.heat = !v.heat; render(v); if (v.heat) react(v); }
      if (a === "stir") react(v);
      if (a === "thermo") { v.thermo = !v.thermo; render(v); }
      if (a === "empty") { v.c = {}; v.vol = 0; v.temp = 25; v.heat = false; v.sv = {}; v.pv = 0; v.bubUntil = 0; v.smokeUntil = 0; render(v); }
      if (a === "del") { document.getElementById("it" + v.id).remove(); items = items.filter((x) => x !== v); sel = null; }
      toolbar();
    }));
  }
  function setPicked(p) { picked = p; app.querySelectorAll(".vl-pi").forEach((b) => b.classList.toggle("on", !!p && b.dataset.k === p.k && b.dataset.cat === p.cat)); const h = document.getElementById("vlHint"); if (h) h.textContent = p ? (p.cat === "ves" ? `«${nameOf(p.cat, p.k)}» tanlandi — stolning bo‘sh joyini bosing` : `«${nameOf(p.cat, p.k)}» tanlandi — endi idishni bosing`) : "Moddani idish ustiga sudrang yoki bosib tanlab, so‘ng idishni bosing"; }
  const hitVessel = (cx, cy) => items.find((it) => { const r = document.getElementById("it" + it.id).getBoundingClientRect(); return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom; });

  // Palitradan sudrab olib kelish
  function paletteDrag(btn) {
    btn.addEventListener("pointerdown", (e) => {
      if (e.button) return; const cat = btn.dataset.cat, k = btn.dataset.k; let ghost = null, moved = false; const sx = e.clientX, sy = e.clientY;
      const mv = (ev) => { if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) { moved = true; ghost = document.createElement("div"); ghost.className = "vl-ghost"; ghost.innerHTML = iconOf(cat, k); document.body.appendChild(ghost); }
        if (ghost) { ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px"; } };
      const up = (ev) => { document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); if (ghost) ghost.remove();
        if (!moved) return setPicked(picked && picked.k === k && picked.cat === cat ? null : { cat, k });
        const b = bench().getBoundingClientRect(); if (ev.clientX < b.left || ev.clientX > b.right || ev.clientY < b.top || ev.clientY > b.bottom) return;
        const v = hitVessel(ev.clientX, ev.clientY);
        if (cat === "ves") return addItem("ves", k, ev.clientX - b.left - 80, ev.clientY - b.top - 110);
        if (!v) return toast("Moddani yoki asbobni idish ustiga tashlang");
        applyTo(v, cat, k); };
      document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up);
    });
  }

  // ============================ KO‘RSATMALI TAJRIBA ============================
  function loadExp(e) {
    tab("lab"); clearBench(); guide = e;
    const b = bench().getBoundingClientRect(), n = e.setup.length;
    e.setup.forEach(([k, subs], i) => { const it = addItem("ves", k, (b.width / (n + 1)) * (i + 1) - 80, Math.max(30, b.height / 2 - 110)); subs.forEach((s) => { const d = SUB[s]; if (d.st === "l") it.vol++; it.c[s] = (it.c[s] || 0) + 1; }); visInit(it); render(it); });
    showGuide();
  }
  function showGuide(done) {
    const g = document.getElementById("vlGuide"); if (!guide) { g.hidden = true; return; }
    g.hidden = false; g.classList.toggle("done", !!done);
    g.innerHTML = `<div><b>${guide.ic} ${esc(guide.t)}</b> <small>${esc(guide.g)}</small></div><ol>${guide.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>${done ? `<p class="vl-ok">✅ Tajriba muvaffaqiyatli bajarildi! Tenglama va kuzatuv o‘ng tomonda.</p>` : ""}<button type="button" id="vlGx">✖</button>`;
    document.getElementById("vlGx").onclick = () => { guide = null; showGuide(); };
  }
  function checkGoal(id) { if (guide && guide.goal === id) showGuide(true); }
  function clearBench() { items = []; sel = null; const b = bench(); b.querySelectorAll(".vl-item").forEach((x) => x.remove()); toolbar(); }

  let toastT = 0;
  function toast(m) { const t = document.getElementById("vlToast"); if (!t) return; t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2000); }


  // ============================ SAHIFA ============================
  function tab(t) { app.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === t)); document.getElementById("vlLab").hidden = t !== "lab"; document.getElementById("vlLib").hidden = t !== "lib"; }
  function drawer(cat) {
    app.querySelectorAll("[data-cat-btn]").forEach((b) => b.classList.toggle("on", b.dataset.catBtn === cat));
    const P = PAL[cat], d = document.getElementById("vlDrawer");
    d.innerHTML = `<div class="vl-dr-h">${P.ic} ${P.t}</div><div class="vl-dr-g">${P.items.map((k) => `<button type="button" class="vl-pi" data-cat="${cat}" data-k="${k}" title="${esc(nameOf(cat, k))}">${iconOf(cat, k)}<span>${esc(nameOf(cat, k))}</span>${cat !== "ves" && cat !== "tool" ? `<em>${esc(SUB[k].f)}</em>` : ""}</button>`).join("")}</div>`;
    d.querySelectorAll(".vl-pi").forEach(paletteDrag); setPicked(picked);
  }
  app.innerHTML = `
    <section class="vl-head">
      <div><h1>🧪 Virtual kimyo laboratoriyasi</h1><p>Idish va moddalarni stolga sudrang, aralashtiring, qizdiring — reaksiyani jonli kuzating.</p></div>
      <div class="vl-tabs"><button type="button" data-tab="lab" class="on">🧪 Laboratoriya</button><button type="button" data-tab="lib">📚 Tayyor tajribalar <b>${EXP.length}</b></button></div>
    </section>
    <section id="vlLab" class="vl-lab">
      <nav class="vl-rail">${Object.entries(PAL).map(([k, p]) => `<button type="button" data-cat-btn="${k}"><span>${p.ic}</span><small>${p.t}</small></button>`).join("")}</nav>
      <aside class="vl-drawer" id="vlDrawer"></aside>
      <div class="vl-stage">
        <div class="vl-bench" id="vlBench"><div class="vl-guide" id="vlGuide" hidden></div><div class="vl-tool" id="vlTool" hidden></div><div class="vl-hint" id="vlHint"></div><div class="vl-toast" id="vlToast"></div></div>
        <div class="vl-bar"><span>⚠ Kimyoviy tajribalar xavfli — haqiqiy moddalar bilan faqat ustoz nazoratida ishlang.</span><button type="button" id="vlClear">🧹 Stolni tozalash</button></div>
      </div>
      <aside class="vl-log"><h3>📋 Kuzatuv va tenglamalar</h3><div id="vlLog"><p id="vlLogEmpty" class="mut">Reaksiyalar shu yerda yoziladi.</p></div></aside>
    </section>
    <section id="vlLib" class="vl-lib" hidden>
      <div class="vl-lib-g">${EXP.map((e, i) => `<button type="button" class="vl-exp" data-e="${i}"><span class="vl-exp-ic">${e.ic}</span><b>${esc(e.t)}</b><small>${esc(e.g)} · ${e.steps.length} bosqich</small><em>▶ Boshlash</em></button>`).join("")}</div>
    </section>`;
  app.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => tab(b.dataset.tab)));
  app.querySelectorAll("[data-cat-btn]").forEach((b) => (b.onclick = () => drawer(b.dataset.catBtn)));
  app.querySelectorAll("[data-e]").forEach((b) => (b.onclick = () => loadExp(EXP[+b.dataset.e])));
  document.getElementById("vlClear").onclick = () => { clearBench(); guide = null; showGuide(); };
  bench().addEventListener("pointerup", (e) => {
    if (e.target !== bench()) return;
    if (picked && picked.cat === "ves") { const b = bench().getBoundingClientRect(); addItem("ves", picked.k, e.clientX - b.left - 80, e.clientY - b.top - 110); setPicked(null); return; }
    if (picked) return toast("Endi idishni bosing");
    sel = null; items.forEach(render); toolbar();
  });
  drawer("ves"); setPicked(null);
  // Boshlang‘ich stol: stakan va probirka
  setTimeout(() => { const b = bench().getBoundingClientRect(); addItem("ves", "stakan", b.width * 0.3 - 80, b.height / 2 - 150); addItem("ves", "probirka", b.width * 0.65 - 80, b.height / 2 - 150);
    const m = location.hash.match(/tajriba=(\d+)/); if (m && EXP[+m[1]]) loadExp(EXP[+m[1]]); else if (/tajribalar/.test(location.hash)) tab("lib"); }, 50);
  window.addEventListener("hashchange", () => { const m = location.hash.match(/tajriba=(\d+)/); if (m && EXP[+m[1]]) loadExp(EXP[+m[1]]); else if (/tajribalar/.test(location.hash)) tab("lib"); });
})();
