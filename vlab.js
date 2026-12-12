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

  // ============================ CHIZISH ============================
  const bottle = (s) => { const d = SUB[s]; const col = d.st === "l" ? d.c : d.st === "g" ? "#cbd5e1" : d.c; return `<svg viewBox="0 0 40 52" class="vl-ico"><rect x="13" y="2" width="14" height="7" rx="2" fill="${d.st === "g" ? "#64748b" : "#334155"}"/><path d="M11 9 h18 v6 q7 3 7 10 v20 q0 5 -5 5 h-22 q-5 0 -5 -5 v-20 q0 -7 7 -10z" fill="rgba(255,255,255,.85)" stroke="#94a3b8"/>${d.st === "l" ? `<path d="M5 30 h30 v15 q0 5 -5 5 h-20 q-5 0 -5 -5z" fill="${col}" opacity="${Math.max(0.35, d.a || 0.3)}"/>` : d.st === "s" ? `<g fill="${col}" stroke="#64748b" stroke-width=".6"><circle cx="14" cy="44" r="4"/><circle cx="22" cy="45" r="4.5"/><circle cx="28" cy="43" r="3.5"/><circle cx="18" cy="39" r="3.5"/></g>` : `<g fill="#e2e8f0" opacity=".9"><circle cx="16" cy="32" r="6"/><circle cx="25" cy="30" r="7"/><circle cx="20" cy="40" r="6"/></g>`}<rect x="9" y="22" width="22" height="7" rx="1.5" fill="#fff" stroke="#cbd5e1"/></svg>`; };
  const vesIco = (k) => `<svg viewBox="0 0 100 140" class="vl-ico"><path d="${VES[k].path}" fill="rgba(224,242,254,.35)" stroke="#e2e8f0" stroke-width="3"/></svg>`;
  const toolIco = (k) => k === "lamp" ? `<svg viewBox="0 0 60 70" class="vl-ico"><path d="M30 6 q8 12 0 20 q-8 -8 0 -20z" fill="#f97316"/><rect x="27" y="26" width="6" height="8" fill="#e5e7eb"/><path d="M14 36 h32 l6 26 q0 4 -4 4 h-36 q-4 0 -4 -4z" fill="rgba(186,230,253,.55)" stroke="#e2e8f0" stroke-width="2"/></svg>`
    : k === "thermo" ? `<svg viewBox="0 0 30 80" class="vl-ico"><rect x="11" y="4" width="8" height="58" rx="4" fill="#f8fafc" stroke="#94a3b8"/><rect x="13" y="30" width="4" height="34" fill="#ef4444"/><circle cx="15" cy="68" r="8" fill="#ef4444"/></svg>`
    : `<svg viewBox="0 0 30 80" class="vl-ico"><rect x="12" y="4" width="6" height="72" rx="3" fill="rgba(224,242,254,.8)" stroke="#94a3b8"/></svg>`;
  const iconOf = (cat, k) => (cat === "ves" ? vesIco(k) : cat === "tool" ? toolIco(k) : bottle(k));
  const nameOf = (cat, k) => (cat === "ves" ? VES[k].n : cat === "tool" ? TOOLS[k].n : SUB[k].n);

  function phOf(v) {
    const has = (k) => (v.c[k] || 0) > 0;
    if (ACIDS.some(has)) return 1;
    if (["NaOH", "NaOHaq", "CaOH2", "CaOH2aq", "NaAlOH4"].some(has)) return 13;
    if (has("Na2CO3")) return 11;
    return 7;
  }
  function liquidColor(v) {
    const ph = phOf(v), cols = [];
    Object.entries(v.c).forEach(([k, n]) => { const d = SUB[k]; if (!n || !d || d.ind || !d.c || !(d.st === "l" || d.st === "aq")) return; cols.push([d.c, d.a || 0.2]); });
    let ind = null;
    if (v.c.phen) ind = ph >= 8.2 ? ["#ec4899", 0.7] : null;
    if (v.c.litmus) ind = ph < 5 ? ["#dc2626", 0.7] : ph > 8 ? ["#2563eb", 0.7] : ["#7c3aed", 0.55];
    if (v.c.mo) ind = ph < 3.1 ? ["#dc2626", 0.75] : ph > 4.4 ? ["#facc15", 0.7] : ["#f97316", 0.7];
    if (ind) cols.push(ind);
    if (!cols.length) return ["#bae6fd", 0.25];
    cols.sort((a, b) => b[1] - a[1]); return cols[0];
  }
  function vesselSVG(v) {
    const V = VES[v.k], vol = Math.min(1, v.vol / V.cap), h = (V.bot - V.top) * vol, [lc, la] = liquidColor(v), cid = "c" + v.id;
    const ppt = Object.entries(v.c).filter(([k, n]) => n > 0 && SUB[k] && SUB[k].st === "p"), solids = Object.entries(v.c).filter(([k, n]) => n > 0 && SUB[k] && SUB[k].st === "s");
    const pptH = Math.min(h * 0.45, ppt.reduce((a, [, n]) => a + n * 7, 0));
    let chunks = ""; let i = 0;
    solids.forEach(([k, n]) => { for (let j = 0; j < Math.min(5, n * 3); j++, i++) { const x = (V.mouth[0] + V.mouth[1]) / 2 - 16 + ((i * 13) % 32) + (V.wide ? (i % 2 ? 14 : -14) : 0), y = V.bot - 5 - ((i * 7) % 9); chunks += `<circle cx="${x}" cy="${y}" r="${k === "Mg" || k === "Cu" || k === "Fe" ? 3 : 4.5}" fill="${SUB[k].c}" stroke="rgba(0,0,0,.35)" stroke-width=".6"/>`; } });
    const glow = v.heat ? `<ellipse cx="50" cy="${V.bot + 4}" rx="30" ry="6" fill="#f97316" opacity=".35"/>` : "";
    return `<svg viewBox="0 0 100 140" class="vl-ves-svg"><defs><clipPath id="${cid}"><path d="${V.path} Z"/></clipPath></defs>${glow}
      <g clip-path="url(#${cid})">${vol > 0 ? `<rect x="0" y="${V.bot - h}" width="100" height="${h + 2}" fill="${lc}" opacity="${la}"/><rect x="0" y="${V.bot - h}" width="100" height="2.5" fill="#fff" opacity=".35"/>` : ""}
        ${pptH ? `<rect x="0" y="${V.bot - pptH}" width="100" height="${pptH + 2}" fill="${SUB[ppt[ppt.length - 1][0]].c}" opacity=".95"/>` : ""}${chunks}${v.cloud ? `<rect x="0" y="${V.bot - h}" width="100" height="${h}" fill="${v.cloud}" opacity=".45" class="vl-cloud"/>` : ""}</g>
      <path d="${V.path}" fill="rgba(224,242,254,.12)" stroke="rgba(241,245,249,.95)" stroke-width="2.6" stroke-linejoin="round"/>
      ${V.grad ? [50, 75, 100].map((y) => `<line x1="24" x2="34" y1="${y}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>`).join("") : ""}
      <path d="M${V.mouth[0] + 4} ${V.top + 6} v${Math.max(10, (V.bot - V.top) * 0.5)}" stroke="#fff" stroke-width="3" opacity=".25" stroke-linecap="round"/></svg>`;
  }
  function render(v) {
    const el = document.getElementById("it" + v.id); if (!el) return;
    if (v.type === "ves") {
      el.querySelector(".vl-body").innerHTML = vesselSVG(v);
      const cont = Object.entries(v.c).filter(([, n]) => n > 0).map(([k]) => SUB[k].f).filter((x, i, a) => a.indexOf(x) === i);
      el.querySelector(".vl-lbl").innerHTML = `<b>${esc(VES[v.k].n)}</b>${cont.length ? `<span>${cont.map(esc).join(" · ")}</span>` : `<span class="mut">bo‘sh</span>`}`;
      el.querySelector(".vl-lamp").hidden = !v.lamp; el.querySelector(".vl-lamp").classList.toggle("on", !!v.heat);
      const th = el.querySelector(".vl-th"); th.hidden = !v.thermo; th.textContent = `🌡 ${Math.round(v.temp)} °C`;
    }
    el.classList.toggle("sel", sel === v.id);
  }

  // ============================ EFFEKTLAR ============================
  function fx(v, f) {
    const el = document.getElementById("it" + v.id); if (!el || !f) return; const box = el.querySelector(".vl-fx");
    const V = VES[v.k], volTop = V.bot - (V.bot - V.top) * Math.min(1, v.vol / V.cap), sc = (box.offsetWidth || 140) / 100;
    if (f.b) { for (let i = 0; i < f.b * 6; i++) { const s = document.createElement("i"); s.className = "vl-bub"; s.style.left = `${V.mouth[0] + 4 + Math.random() * (V.mouth[1] - V.mouth[0] - 8) * (V.wide ? 1 : 1)}%`; s.style.bottom = `${(140 - V.bot) / 1.4 + 2}%`; s.style.setProperty("--h", `${Math.max(14, (V.bot - volTop) * sc)}px`); s.style.animationDelay = `${Math.random() * 2.4}s`; s.style.width = s.style.height = `${3 + Math.random() * 5}px`; box.appendChild(s); setTimeout(() => s.remove(), 5200); } }
    if (f.s) { for (let i = 0; i < 6; i++) { const s = document.createElement("i"); s.className = "vl-smoke"; s.style.background = f.s; s.style.left = `${(V.mouth[0] + V.mouth[1]) / 2 - 8 + Math.random() * 16}%`; s.style.top = `${V.top / 1.4 - 6}%`; s.style.animationDelay = `${i * 0.35}s`; box.appendChild(s); setTimeout(() => s.remove(), 4800); } }
    if (f.fl) { const s = document.createElement("i"); s.className = "vl-flash"; s.style.background = `radial-gradient(circle, #fff 0%, ${f.fl} 35%, transparent 70%)`; box.appendChild(s); setTimeout(() => s.remove(), 1600);
      for (let i = 0; i < 18; i++) { const p = document.createElement("i"); p.className = "vl-spark"; p.style.background = f.fl; p.style.setProperty("--dx", `${(Math.random() - 0.5) * 160}px`); p.style.setProperty("--dy", `${-40 - Math.random() * 110}px`); p.style.left = "50%"; p.style.top = `${volTop / 1.4}%`; box.appendChild(p); setTimeout(() => p.remove(), 1400); } }
    if (f.foam) { const s = document.createElement("i"); s.className = "vl-foam"; s.style.background = f.foam; s.style.left = `${V.mouth[0]}%`; s.style.width = `${V.mouth[1] - V.mouth[0]}%`; s.style.bottom = `${100 - V.top / 1.4}%`; box.appendChild(s); setTimeout(() => s.remove(), 6000); }
    if (f.p) { v.cloud = "#ffffff"; setTimeout(() => { v.cloud = null; render(v); }, 1800); }
    if (f.t) { v.temp += f.t; render(v); }
  }

  // ============================ REAKSIYA DVIGATELI ============================
  function react(v, quiet) {
    let did = 0;
    for (let guard = 0; guard < 8; guard++) {
      const r = R.find((x) => x.need.every((k) => (v.c[k] || 0) > 0) && (!x.cat || x.cat.every((k) => (v.c[k] || 0) > 0)) && (!x.heat || v.heat) && (!x.dry || v.vol === 0));
      if (!r) break;
      r.need.forEach((k) => { if (!(r.keep || []).includes(k)) v.c[k] = Math.max(0, v.c[k] - 1); });
      (r.prod || []).forEach((k) => { v.c[k] = (v.c[k] || 0) + 1; });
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
    v.c[k] = (v.c[k] || 0) + 1;
    if (d.st === "g") toast(`${d.f} gazi idish orqali o‘tkazildi`);
    render(v); if (!react(v)) toast(`${d.n} → ${V.n}`);
  }

  // ============================ ISH STOLI ============================
  function addItem(type, k, x, y) {
    const b = bench(), r = b.getBoundingClientRect();
    const it = { id: ++uid, type, k, x: x ?? r.width / 2 - 60, y: y ?? 60, c: {}, vol: 0, temp: 25, heat: false, lamp: false, thermo: false };
    items.push(it);
    const el = document.createElement("div"); el.className = `vl-item vl-${type}`; el.id = "it" + it.id; el.style.left = it.x + "px"; el.style.top = it.y + "px";
    el.innerHTML = `<div class="vl-th" hidden></div><div class="vl-body"></div><div class="vl-fx"></div><div class="vl-lamp" hidden>${toolIco("lamp")}</div><div class="vl-lbl"></div>`;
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
      if (a === "empty") { v.c = {}; v.vol = 0; v.temp = 25; v.heat = false; render(v); }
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
    e.setup.forEach(([k, subs], i) => { const it = addItem("ves", k, (b.width / (n + 1)) * (i + 1) - 80, Math.max(30, b.height / 2 - 110)); subs.forEach((s) => { const d = SUB[s]; if (d.st === "l") it.vol++; it.c[s] = (it.c[s] || 0) + 1; }); render(it); });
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

  // Harorat asta-sekin xona haroratiga qaytadi; qizdirilsa ko‘tariladi
  setInterval(() => items.forEach((v) => { if (v.type !== "ves") return; const t0 = v.temp; v.temp = v.heat ? Math.min(v.vol ? 100 : 400, v.temp + 4) : v.temp + (25 - v.temp) * 0.04; if (v.thermo && Math.abs(t0 - v.temp) > 0.4) render(v); if (v.heat && Math.random() < 0.15) react(v, true); }), 1000);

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
