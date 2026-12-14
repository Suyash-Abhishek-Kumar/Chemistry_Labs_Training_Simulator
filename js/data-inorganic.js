/* =====================================================================
 *  INORGANIC DATA: cations, anions, salts and every lab test.
 *
 *  Each test has a run(s) function. It gets the hidden sample
 *    s = { c: 'Cu', a: 'SO4', C: <cation object>, A: <anion object> }
 *  and returns { obs, inf, vis }:
 *    obs - what the student sees (shown always)
 *    inf - what it means (shown only in Practice mode)
 *    vis - how to draw the test tube (see tube.js)
 *
 *  IMPORTANT: an inference must only use what was observed, never the
 *  hidden answer, otherwise the game gives the answer away.
 * ===================================================================== */

const COL = {
  white: '#f2f2f2', black: '#1d1d1d', reddishBrown: '#8b3a1a', yellow: '#f4cf20',
  paleYellow: '#efe39a', canary: '#ffe135', dirtyWhite: '#d8d1bd', buff: '#e3bf98',
  chocolate: '#5b3216', prussian: '#1f3a93', bluishWhite: '#dbe7f3', paleBlue: '#8cc4ec',
  green: '#6fbf5f', roseRed: '#e0245e', bloodRed: '#8b0010', deepBlue: '#1e3fae',
  purple: '#9c27b0', brownRing: '#4e2a12', clear: 'rgba(215,232,255,0.30)',
  acid: 'rgba(235,240,255,0.25)'
};

const CATIONS = {
  NH4: { key: 'NH4', f: 'NH4', poly: true, sym: 'NH4^+', name: 'Ammonium', charge: 1, group: 0,
         solid: 'White', solidHex: '#f5f5f5', soln: COL.clear, solnName: 'colourless' },
  Pb:  { key: 'Pb', f: 'Pb', sym: 'Pb^2+', name: 'Lead(II)', charge: 2, group: 1,
         solid: 'White', solidHex: '#f5f5f5', soln: COL.clear, solnName: 'colourless' },
  Cu:  { key: 'Cu', f: 'Cu', sym: 'Cu^2+', name: 'Copper(II)', charge: 2, group: 2,
         solid: 'Blue', solidHex: '#2f7fd8', soln: '#4f9fe0', solnName: 'blue' },
  Fe:  { key: 'Fe', f: 'Fe', sym: 'Fe^3+', name: 'Iron(III)', alt: 'ferric', charge: 3, group: 3,
         solid: 'Reddish-brown', solidHex: '#a0522d', soln: '#d6a03c', solnName: 'yellowish-brown' },
  Co:  { key: 'Co', f: 'Co', sym: 'Co^2+', name: 'Cobalt(II)', charge: 2, group: 4,
         solid: 'Pink (rose-red)', solidHex: '#d8467d', soln: '#e88aae', solnName: 'pink' },
  Zn:  { key: 'Zn', f: 'Zn', sym: 'Zn^2+', name: 'Zinc', charge: 2, group: 4,
         solid: 'White', solidHex: '#f5f5f5', soln: COL.clear, solnName: 'colourless' },
  Ni:  { key: 'Ni', f: 'Ni', sym: 'Ni^2+', name: 'Nickel(II)', charge: 2, group: 4,
         solid: 'Green', solidHex: '#3fa34d', soln: '#7fcf7f', solnName: 'green' },
  Mn:  { key: 'Mn', f: 'Mn', sym: 'Mn^2+', name: 'Manganese(II)', charge: 2, group: 4,
         solid: 'Light pink', solidHex: '#f2b6c6', soln: '#f6dce4', solnName: 'very pale pink (almost colourless)' }
};

const ANIONS = {
  Cl:      { key: 'Cl', f: 'Cl', sym: 'Cl^-', name: 'chloride', charge: 1 },
  Br:      { key: 'Br', f: 'Br', sym: 'Br^-', name: 'bromide', charge: 1 },
  NO3:     { key: 'NO3', f: 'NO3', poly: true, sym: 'NO3^-', name: 'nitrate', charge: 1 },
  SO4:     { key: 'SO4', f: 'SO4', poly: true, sym: 'SO4^2-', name: 'sulphate', charge: 2 },
  PO4:     { key: 'PO4', f: 'PO4', poly: true, sym: 'PO4^3-', name: 'phosphate', charge: 3 },
  CH3COO:  { key: 'CH3COO', f: 'CH3COO', poly: true, sym: 'CH3COO^-', name: 'acetate', charge: 1 }
};

/* Combinations left out of the game because the salt is insoluble in
 * water (so a "salt solution" could not be made) or is not a stable
 * lab salt. */
const EXCLUDED_SALTS = {
  'Pb-Cl': 'PbCl2 is only sparingly soluble in cold water',
  'Pb-Br': 'PbBr2 is only sparingly soluble in water',
  'Pb-SO4': 'PbSO4 is insoluble in water',
  'Pb-PO4': 'Pb3(PO4)2 is insoluble in water',
  'Cu-PO4': 'Cu3(PO4)2 is insoluble in water',
  'Fe-PO4': 'FePO4 is insoluble in water',
  'Co-PO4': 'Co3(PO4)2 is insoluble in water',
  'Zn-PO4': 'Zn3(PO4)2 is insoluble in water',
  'Ni-PO4': 'Ni3(PO4)2 is insoluble in water',
  'Mn-PO4': 'Mn3(PO4)2 is insoluble in water',
  'Fe-CH3COO': 'Iron(III) acetate is not a stable simple salt'
};

/* Charge-balanced formula, e.g. Cu^2+ + NO3^- -> Cu(NO3)2,
 * Fe^3+ + SO4^2- -> Fe2(SO4)3, NH4^+ + PO4^3- -> (NH4)3PO4 */
function saltFormula(cKey, aKey) {
  const C = CATIONS[cKey], A = ANIONS[aKey];
  if (cKey === 'NH4' && aKey === 'CH3COO') return 'CH3COONH4';
  const g = Chem.gcd(C.charge, A.charge);
  const nC = A.charge / g, nA = C.charge / g;
  const part = (f, poly, n) => n === 1 ? f : (poly ? `(${f})${n}` : f + n);
  return part(C.f, C.poly, nC) + part(A.f, A.poly, nA);
}

function saltName(cKey, aKey) {
  const C = CATIONS[cKey], A = ANIONS[aKey];
  return `${C.name} ${A.name}`;
}

function validSalts() {
  const list = [];
  for (const c of Object.keys(CATIONS))
    for (const a of Object.keys(ANIONS))
      if (!EXCLUDED_SALTS[`${c}-${a}`]) list.push({ c, a });
  return list;
}

/* Pick a cation uniformly, then a valid anion for it, so every cation
 * turns up equally often. */
function randomSalt() {
  const c = Chem.pick(Object.keys(CATIONS));
  const a = Chem.pick(Object.keys(ANIONS).filter(a => !EXCLUDED_SALTS[`${c}-${a}`]));
  return makeSalt(c, a);
}

function makeSalt(c, a) {
  return { c, a, C: CATIONS[c], A: ANIONS[a], formula: saltFormula(c, a), name: saltName(c, a) };
}

/* --- small helpers to build results ---------------------------------- */
const R = (obs, inf, vis) => ({ obs, inf, vis: vis || {} });
const ss = (s, extra) => Object.assign({ liquid: s.C.soln }, extra || {});
const dry = (s, extra) => Object.assign({ solid: s.C.solidHex, liquid: null }, extra || {});
const NO_CHANGE = 'No characteristic change.';

/* ===================================================================== */
const INORGANIC_CATEGORIES = [
  { id: 'prelim',    title: 'Preliminary Tests',            icon: '🔍' },
  { id: 'anion-pt',  title: 'Anion · Preliminary (PT)',     icon: '🟠' },
  { id: 'anion-ct',  title: 'Anion · Confirmatory (CT)',    icon: '✅' },
  { id: 'cation-pt', title: 'Cation · Group Tests (PT)',    icon: '🔵' },
  { id: 'cation-ct', title: 'Cation · Confirmatory (CT)',   icon: '✅' }
];

const INORGANIC_TESTS = [
  /* ---------------- PRELIMINARY ---------------- */
  {
    id: 'p-colour', cat: 'prelim', name: 'Colour of the salt',
    proc: 'Observe the colour of the dry salt.',
    run(s) {
      const inf = {
        White: 'Cu^2+, Co^2+, Fe^3+, Ni^2+ and Mn^2+ are absent. May be Pb^2+, Zn^2+ or NH4^+.',
        Blue: 'May be Cu^2+.',
        'Reddish-brown': 'May be Fe^3+ (ferric).',
        'Pink (rose-red)': 'Pink salt: may be Co^2+ or Mn^2+ (a deeper rose-red suggests Co^2+).',
        Green: 'May be Ni^2+.',
        'Light pink': 'Pink salt: may be Mn^2+ (pale pink) or Co^2+.'
      }[s.C.solid];
      return R(`The salt is ${s.C.solid.toLowerCase()} in colour.`, inf, { view: 'dish', solid: s.C.solidHex });
    }
  },
  {
    id: 'p-appear', cat: 'prelim', name: 'Appearance',
    proc: 'Observe the physical appearance of the salt.',
    run(s) { return R('Crystalline solid.', 'Crystalline: CO3^2- (carbonate) may be absent.', { view: 'dish', solid: s.C.solidHex, crystals: true }); }
  },
  {
    id: 'p-sol', cat: 'prelim', name: 'Solubility in water',
    proc: 'Shake a little salt with distilled water in a test tube.',
    run(s) { return R(`The salt dissolves completely, giving a ${s.C.solnName} solution.`, 'Soluble in water: CO3^2- (carbonate) is absent. Use this solution as the salt solution (SS).', ss(s)); }
  },
  {
    id: 'p-odour', cat: 'prelim', name: 'Odour',
    proc: 'Rub a pinch of the salt between your fingers / waft gently and smell.',
    run(s) {
      const nh4 = s.c === 'NH4', ac = s.a === 'CH3COO';
      if (nh4 && ac) return R('Smell of vinegar along with a faint smell of ammonia.', 'Maybe CH3COO^- (acetate) and maybe NH4^+ (ammonium).', { view: 'dish', solid: s.C.solidHex, smell: 'Vinegar + ammonia' });
      if (ac) return R('Smell of vinegar.', 'Maybe CH3COO^- (acetate).', { view: 'dish', solid: s.C.solidHex, smell: 'Vinegar' });
      if (nh4) return R('Faint smell of ammonia.', 'Maybe NH4^+ (ammonium salt).', { view: 'dish', solid: s.C.solidHex, smell: 'Ammonia' });
      return R('No characteristic smell.', 'NH4^+ (ammonium) and CH3COO^- (acetate) are probably absent.', { view: 'dish', solid: s.C.solidHex });
    }
  },

  /* ---------------- ANION PRELIMINARY ---------------- */
  {
    id: 'a-h2so4', cat: 'anion-pt', name: 'Conc. H2SO4 test',
    proc: 'Salt (solid) + conc. H2SO4, heat gently.',
    run(s) {
      const v = dry(s, { liquid: COL.acid, level: 0.25, heat: true });
      switch (s.a) {
        case 'NO3': return R('Light brown fumes are evolved.', 'Brown fumes: NO3^- or Br^- may be present. Add copper filings to tell them apart.', Object.assign(v, { fumes: '#c47a35' }));
        case 'Br':  return R('Reddish-brown fumes are evolved.', 'Brown fumes: NO3^- or Br^- may be present. Add copper filings to tell them apart.', Object.assign(v, { fumes: '#a3361a' }));
        case 'Cl':  return R('Colourless fumes with a pungent smell (they give dense white fumes with a glass rod dipped in NH4OH).', 'Colourless, pungent fumes: Cl^- may be present.', Object.assign(v, { fumes: 'rgba(255,255,255,0.55)', smell: 'Pungent' }));
        case 'CH3COO': return R('Colourless fumes with a vinegar-like smell.', 'Colourless fumes, vinegar smell: CH3COO^- may be present.', Object.assign(v, { fumes: 'rgba(255,255,255,0.45)', smell: 'Vinegar' }));
        default:    return R('Nothing happens: no gas, no fumes.', 'No reaction: SO4^2- or PO4^3- may be present.', v);
      }
    }
  },
  {
    id: 'a-cu', cat: 'anion-pt', name: 'Conc. H2SO4 + copper filings',
    proc: 'Salt (solid) + conc. H2SO4 + a few copper (Cu) filings, heat.',
    run(s) {
      const v = dry(s, { liquid: COL.acid, level: 0.3, heat: true, copper: true });
      switch (s.a) {
        case 'NO3': return R('Brown fumes intensify and the solution turns greenish-blue.', 'Fumes intensify with Cu: NO3^- likely. Confirm with the brown ring test.', Object.assign(v, { fumes: '#8a3d12', liquid: '#3aa58a' }));
        case 'Br':  return R('Reddish-brown fumes do NOT intensify; the solution becomes colourless.', 'Fumes do not intensify with Cu: Br^- likely. Confirm with the AgNO3 test.', Object.assign(v, { fumes: '#a3361a' }));
        case 'Cl':  return R('Colourless pungent fumes, as without copper. Copper has no effect.', 'Cu filings have no effect: not NO3^-.', Object.assign(v, { fumes: 'rgba(255,255,255,0.55)', smell: 'Pungent' }));
        case 'CH3COO': return R('Colourless fumes with a vinegar smell. Copper has no effect.', 'Cu filings have no effect: not NO3^-.', Object.assign(v, { fumes: 'rgba(255,255,255,0.45)', smell: 'Vinegar' }));
        default:    return R('No change: no fumes.', 'Cu filings have no effect: not NO3^- or Br^-.', v);
      }
    }
  },

  /* ---------------- ANION CONFIRMATORY ---------------- */
  {
    id: 'a-ring', cat: 'anion-ct', name: 'Brown ring test',
    proc: 'SS + freshly prepared FeSO4 solution; then pour conc. H2SO4 slowly along the walls of the test tube.',
    run(s) {
      if (s.a === 'NO3') return R('A dark brown ring forms at the junction of the two liquids.', 'NO3^- (nitrate) confirmed.', ss(s, { ring: COL.brownRing, level: 0.6, layered: true }));
      return R('No brown ring forms.', 'NO3^- is absent.', ss(s, { level: 0.6, layered: true }));
    }
  },
  {
    id: 'a-agno3', cat: 'anion-ct', name: 'Silver nitrate test',
    proc: 'SS + dil. HNO3 + AgNO3 solution.',
    run(s) {
      if (s.a === 'Cl') return R('White curdy precipitate, soluble in NH4OH.', 'Cl^- (chloride) confirmed.', ss(s, { ppt: COL.white }));
      if (s.a === 'Br') return R('Pale yellow precipitate, only partly soluble in NH4OH.', 'Br^- (bromide) confirmed.', ss(s, { ppt: COL.paleYellow }));
      return R('No precipitate.', 'Cl^- and Br^- are absent.', ss(s));
    }
  },
  {
    id: 'a-bacl2', cat: 'anion-ct', name: 'Barium chloride test',
    proc: 'SS + dil. HCl + BaCl2 solution.',
    run(s) {
      if (s.a === 'SO4') return R('White precipitate, insoluble in conc. HCl.', 'SO4^2- (sulphate) confirmed.', ss(s, { ppt: COL.white }));
      return R('No precipitate.', 'SO4^2- is absent.', ss(s));
    }
  },
  {
    id: 'a-molyb', cat: 'anion-ct', name: 'Ammonium molybdate test',
    proc: 'SS + conc. HNO3 + ammonium molybdate (NH4)2MoO4 solution, warm.',
    run(s) {
      if (s.a === 'PO4') return R('Canary yellow precipitate.', 'PO4^3- (phosphate) confirmed.', ss(s, { ppt: COL.canary, heat: true }));
      return R('No yellow precipitate.', 'PO4^3- is absent.', ss(s, { heat: true }));
    }
  },
  {
    id: 'a-fecl3', cat: 'anion-ct', name: 'Ferric chloride test',
    proc: 'SS + neutral FeCl3 solution, heat.',
    run(s) {
      if (s.a === 'CH3COO') return R('Deep red colour; on heating, a reddish-brown precipitate forms.', 'CH3COO^- (acetate) confirmed.', ss(s, { liquid: '#b03a1e', ppt: COL.reddishBrown, heat: true }));
      return R('No reddish-brown precipitate.', 'CH3COO^- is absent.', ss(s, { liquid: s.C.soln === COL.clear ? '#e6c35c' : s.C.soln, heat: true }));
    }
  },

  /* ---------------- CATION GROUP TESTS (PT) ---------------- */
  {
    id: 'g0', cat: 'cation-pt', name: 'Group 0: heat dry salt',
    proc: 'Heat the dry salt (S) in a test tube.',
    run(s) {
      if (s.c === 'NH4') return R('A pungent smell (of ammonia) is given off.', 'Group 0 present: NH4^+ may be present.', dry(s, { heat: true, fumes: 'rgba(255,255,255,0.35)', smell: 'Pungent (ammonia)' }));
      return R('No pungent smell.', 'Group 0 (NH4^+) is absent.', dry(s, { heat: true }));
    }
  },
  {
    id: 'g1', cat: 'cation-pt', name: 'Group I: dil. HCl',
    proc: 'SS + dil. HCl.',
    run(s) {
      if (s.C.group === 1) return R('White precipitate.', 'Group I present: Pb^2+ may be present.', ss(s, { ppt: COL.white }));
      return R('No precipitate.', 'Group I (Pb^2+) is absent.', ss(s));
    }
  },
  {
    id: 'g2', cat: 'cation-pt', name: 'Group II: dil. HCl + H2S',
    proc: 'SS + dil. HCl, then pass H2S gas.',
    run(s) {
      if (s.C.group === 1) return R('A white precipitate appears as soon as dil. HCl is added (before H2S).', 'This is a Group I precipitate. Group I ions must be removed first. Go back to the Group I test.', ss(s, { ppt: COL.white }));
      if (s.C.group === 2) return R('Black precipitate.', 'Group II present: Cu^2+ may be present.', ss(s, { ppt: COL.black }));
      return R('No precipitate.', 'Group II (Cu^2+) is absent.', ss(s));
    }
  },
  {
    id: 'g3', cat: 'cation-pt', name: 'Group III: NH4Cl + NH4OH',
    proc: 'SS + solid NH4Cl, then excess NH4OH.',
    run(s) {
      if (s.C.group === 3) return R('Reddish-brown precipitate.', 'Group III present: Fe^3+ may be present.', ss(s, { ppt: COL.reddishBrown }));
      if (s.C.group === 1) return R('White precipitate.', 'A white precipitate here comes from an earlier group. Do the group tests in order (Group I first).', ss(s, { ppt: COL.white }));
      if (s.C.group === 2) return R('No precipitate, but the solution turns deep blue.', 'Group III (Fe^3+) is absent. (A deep blue colour with NH4OH hints at Cu^2+.)', ss(s, { liquid: COL.deepBlue }));
      return R('No precipitate.', 'Group III (Fe^3+) is absent.', ss(s));
    }
  },
  {
    id: 'g4', cat: 'cation-pt', name: 'Group IV: NH4Cl + NH4OH + H2S',
    proc: 'SS + NH4Cl, (i) heat, (ii) cool under tap water; then add NH4OH and pass H2S gas.',
    run(s) {
      const h = { heat: true };
      switch (s.c) {
        case 'Co': return R('Black precipitate.', 'Group IV present: Co^2+ or Ni^2+ may be present (both give black).', ss(s, Object.assign(h, { ppt: COL.black })));
        case 'Ni': return R('Black precipitate.', 'Group IV present: Co^2+ or Ni^2+ may be present (both give black).', ss(s, Object.assign(h, { ppt: COL.black })));
        case 'Zn': return R('Dirty white precipitate.', 'Group IV present: Zn^2+ may be present.', ss(s, Object.assign(h, { ppt: COL.dirtyWhite })));
        case 'Mn': return R('Buff (flesh-coloured, off-white) precipitate.', 'Group IV present: Mn^2+ may be present.', ss(s, Object.assign(h, { ppt: COL.buff })));
        case 'Fe': return R('A reddish-brown precipitate forms on adding NH4OH, even before H2S.', 'That is the Group III precipitate. Do the group tests in order.', ss(s, Object.assign(h, { ppt: COL.reddishBrown })));
        case 'Pb': case 'Cu': return R('Black precipitate forms immediately with H2S.', 'This ion should already have precipitated in an earlier group (I or II). Do the group tests in order.', ss(s, Object.assign(h, { ppt: COL.black })));
        default: return R('No precipitate.', 'Group IV (Co^2+, Zn^2+, Ni^2+, Mn^2+) is absent.', ss(s, h));
      }
    }
  },

  /* ---------------- CATION CONFIRMATORY ---------------- */
  {
    id: 'k-naoh', cat: 'cation-ct', name: 'Sodium hydroxide test',
    proc: 'SS + NaOH solution (add dropwise, then in excess); warm gently.',
    run(s) {
      const h = { heat: true };
      switch (s.c) {
        case 'NH4': return R('No precipitate. Smell of ammonia (NH3); a glass rod dipped in conc. HCl gives dense white fumes.', 'NH4^+ (ammonium) confirmed.', ss(s, Object.assign(h, { fumes: 'rgba(255,255,255,0.7)', smell: 'Ammonia' })));
        case 'Pb':  return R('White precipitate, which dissolves in excess NaOH.', 'White ppt soluble in excess NaOH: Zn^2+ (or Pb^2+). Check which group test was positive.', ss(s, Object.assign(h, { ppt: COL.white })));
        case 'Zn':  return R('White precipitate, which dissolves in excess NaOH.', 'White ppt soluble in excess NaOH: Zn^2+ (or Pb^2+). Check which group test was positive.', ss(s, Object.assign(h, { ppt: COL.white })));
        case 'Cu':  return R('Pale blue precipitate.', 'Pale blue ppt: Cu^2+ indicated.', ss(s, Object.assign(h, { ppt: COL.paleBlue })));
        case 'Fe':  return R('Reddish-brown precipitate.', 'Reddish-brown ppt: Fe^3+ indicated.', ss(s, Object.assign(h, { ppt: COL.reddishBrown })));
        case 'Co':  return R('Blue precipitate that turns pink on warming.', 'Co^2+ indicated.', ss(s, Object.assign(h, { ppt: '#d36f97' })));
        case 'Ni':  return R('Greenish precipitate.', 'Greenish ppt: Ni^2+ confirmed.', ss(s, Object.assign(h, { ppt: COL.green })));
        case 'Mn':  return R('White precipitate that turns brown on standing in air.', 'White ppt turning brown: Mn^2+ confirmed.', ss(s, Object.assign(h, { ppt: '#8a5a2b' })));
      }
    }
  },
  {
    id: 'k-nh4oh', cat: 'cation-ct', name: 'Ammonium hydroxide test',
    proc: 'SS + NH4OH solution (add dropwise, then in excess).',
    run(s) {
      switch (s.c) {
        case 'Cu':  return R('Pale blue precipitate that dissolves in excess NH4OH, giving a deep blue solution.', 'Deep blue solution: Cu^2+ confirmed.', ss(s, { liquid: COL.deepBlue }));
        case 'Pb':  return R('White precipitate, insoluble in excess NH4OH.', 'White ppt: Pb^2+ possible.', ss(s, { ppt: COL.white }));
        case 'Zn':  return R('White precipitate, which dissolves in excess NH4OH.', 'White ppt soluble in excess: Zn^2+ possible.', ss(s, { ppt: COL.white, pptFaint: true }));
        case 'Fe':  return R('Reddish-brown precipitate.', 'Reddish-brown ppt: Fe^3+ indicated.', ss(s, { ppt: COL.reddishBrown }));
        case 'Ni':  return R('Greenish precipitate that dissolves in excess NH4OH, giving a blue solution.', 'Ni^2+ indicated.', ss(s, { liquid: '#5c7fd6' }));
        case 'Co':  return R('Bluish precipitate that dissolves in excess NH4OH, giving a brownish solution.', 'Co^2+ indicated.', ss(s, { liquid: '#a0704a' }));
        case 'Mn':  return R('White precipitate that slowly turns brown.', 'Mn^2+ indicated.', ss(s, { ppt: '#a07040' }));
        default:    return R('No precipitate.', 'No metal hydroxide precipitates.', ss(s));
      }
    }
  },
  {
    id: 'k-ki', cat: 'cation-ct', name: 'Potassium iodide test',
    proc: 'SS + KI solution.',
    run(s) {
      if (s.c === 'Pb') return R('Yellow precipitate.', 'Pb^2+ (lead) confirmed.', ss(s, { ppt: COL.yellow }));
      return R(NO_CHANGE, 'Pb^2+ is absent.', ss(s));
    }
  },
  {
    id: 'k-chromate', cat: 'cation-ct', name: 'Potassium chromate test',
    proc: 'SS + K2CrO4 solution.',
    run(s) {
      if (s.c === 'Pb') return R('Yellow precipitate.', 'Pb^2+ (lead) confirmed.', ss(s, { ppt: COL.yellow }));
      return R('No precipitate (only the yellow colour of the reagent).', 'Pb^2+ is absent.', ss(s, { liquid: '#f2d64b' }));
    }
  },
  {
    id: 'k-ferro', cat: 'cation-ct', name: 'Potassium ferrocyanide test',
    proc: 'SS + potassium ferrocyanide K4[Fe(CN)6] solution.',
    run(s) {
      if (s.c === 'Cu') return R('Chocolate-brown precipitate.', 'Cu^2+ (copper) confirmed.', ss(s, { ppt: COL.chocolate }));
      if (s.c === 'Fe') return R('Prussian blue precipitate.', 'Fe^3+ (ferric) confirmed.', ss(s, { ppt: COL.prussian, liquid: '#2a4fb5' }));
      if (s.c === 'Zn') return R('Bluish-white precipitate.', 'Zn^2+ (zinc) confirmed.', ss(s, { ppt: COL.bluishWhite }));
      return R(NO_CHANGE, 'Cu^2+, Fe^3+ and Zn^2+ are absent.', ss(s));
    }
  },
  {
    id: 'k-cns', cat: 'cation-ct', name: 'Ammonium thiocyanate test',
    proc: 'SS + ammonium thiocyanate NH4CNS solution.',
    run(s) {
      if (s.c === 'Fe') return R('Blood-red colouration.', 'Fe^3+ (ferric) confirmed.', ss(s, { liquid: COL.bloodRed }));
      return R(NO_CHANGE, 'Fe^3+ is absent.', ss(s));
    }
  },
  {
    id: 'k-kno2', cat: 'cation-ct', name: 'Potassium nitrite test',
    proc: 'SS + KNO2 solution + CH3COOH (acetic acid), warm.',
    run(s) {
      if (s.c === 'Co') return R('Yellow (buff) precipitate.', 'Co^2+ (cobalt) confirmed.', ss(s, { ppt: '#e8c04a', heat: true }));
      return R('No precipitate.', 'Co^2+ is absent.', ss(s, { heat: true }));
    }
  },
  {
    id: 'k-acetone', cat: 'cation-ct', name: 'Acetone + ammonium thiocyanate',
    proc: 'SS + acetone + solid ammonium thiocyanate, shake.',
    run(s) {
      if (s.c === 'Co') return R('Blue colouration.', 'Co^2+ (cobalt) confirmed.', ss(s, { liquid: '#1565c0' }));
      if (s.c === 'Fe') return R('Blood-red colouration (not blue).', 'Co^2+ is absent. Blood-red indicates Fe^3+.', ss(s, { liquid: COL.bloodRed }));
      return R('No blue colour.', 'Co^2+ is absent.', ss(s));
    }
  },
  {
    id: 'k-dmg', cat: 'cation-ct', name: 'Dimethylglyoxime (DMG) test',
    proc: 'SS + NH4OH + a few drops of DMG (dimethylglyoxime) solution.',
    run(s) {
      if (s.c === 'Ni') return R('Red (rose-red) precipitate.', 'Ni^2+ (nickel) confirmed.', ss(s, { ppt: COL.roseRed }));
      return R('No red precipitate.', 'Ni^2+ is absent.', ss(s));
    }
  },
  {
    id: 'k-pbo2', cat: 'cation-ct', name: 'Lead dioxide test',
    proc: 'SS + conc. HNO3 + solid PbO2: (i) boil, (ii) cool, (iii) dilute with water and let it settle.',
    run(s) {
      if (s.c === 'Mn') return R('The liquid turns purple / pink.', 'Mn^2+ (manganese) confirmed.', ss(s, { liquid: COL.purple, ppt: '#3b2a20', heat: true }));
      return R('No purple / pink colour (brown PbO2 settles at the bottom).', 'Mn^2+ is absent.', ss(s, { ppt: '#3b2a20', heat: true }));
    }
  }
];

/* ---------------- Ideal (textbook) path, used for hints + the result card ---- */
const ANION_PATH = {
  NO3:    ['a-h2so4', 'a-cu', 'a-ring'],
  Br:     ['a-h2so4', 'a-cu', 'a-agno3'],
  SO4:    ['a-h2so4', 'a-bacl2'],
  PO4:    ['a-h2so4', 'a-bacl2', 'a-molyb'],
  CH3COO: ['a-h2so4', 'a-fecl3'],
  Cl:     ['a-h2so4', 'a-agno3']
};
const CATION_PATH = {
  NH4: ['g0', 'k-naoh'],
  Pb:  ['g0', 'g1', 'k-ki', 'k-chromate'],
  Cu:  ['g0', 'g1', 'g2', 'k-ferro', 'k-nh4oh'],
  Fe:  ['g0', 'g1', 'g2', 'g3', 'k-ferro', 'k-cns'],
  Co:  ['g0', 'g1', 'g2', 'g3', 'g4', 'k-kno2', 'k-acetone'],
  Zn:  ['g0', 'g1', 'g2', 'g3', 'g4', 'k-naoh', 'k-ferro'],
  Ni:  ['g0', 'g1', 'g2', 'g3', 'g4', 'k-dmg', 'k-naoh'],
  Mn:  ['g0', 'g1', 'g2', 'g3', 'g4', 'k-naoh', 'k-pbo2']
};
