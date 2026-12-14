/* =====================================================================
 *  ORGANIC DATA: unknown compounds and functional-group tests.
 *
 *  Each test lists the compounds that give a positive result (pos) and
 *  the result for positive / negative. `special` overrides the result
 *  for a single compound. Inferences only describe the observation, so
 *  they never give the hidden answer away.
 * ===================================================================== */

const FUNCTIONAL_GROUPS = {
  alcohol:  { key: 'alcohol',  name: 'Alcohol',          sym: '–OH' },
  phenol:   { key: 'phenol',   name: 'Phenol',           sym: 'Ar–OH' },
  aldehyde: { key: 'aldehyde', name: 'Aldehyde',         sym: '–CHO' },
  ketone:   { key: 'ketone',   name: 'Ketone',           sym: '>C=O' },
  acid:     { key: 'acid',     name: 'Carboxylic acid',  sym: '–COOH' },
  amine:    { key: 'amine',    name: 'Amine (aromatic primary)', sym: '–NH2' }
};

const MISCIBLE = 'Mixes completely, but this compound already mixes with water, so this tells you nothing.';

const COMPOUNDS = {
  ethanol:      { key: 'ethanol', name: 'Ethanol', formula: 'C2H5OH', group: 'alcohol', liquid: true, hex: 'rgba(225,238,255,0.35)',
                  look: 'Colourless liquid with a pleasant, spirit-like odour.', smell: 'Spirit-like', sol: 'Mixes completely with water (miscible).' },
  methanol:     { key: 'methanol', name: 'Methanol', formula: 'CH3OH', group: 'alcohol', liquid: true, hex: 'rgba(225,238,255,0.35)',
                  look: 'Colourless liquid with a faint alcoholic odour.', smell: 'Faint alcoholic', sol: 'Mixes completely with water (miscible).' },
  phenol:       { key: 'phenol', name: 'Phenol', formula: 'C6H5OH', group: 'phenol', liquid: false, hex: '#f6e3e3',
                  look: 'Colourless to slightly pinkish crystalline solid with a characteristic carbolic (phenolic) odour.', smell: 'Carbolic', sol: 'Partly soluble in water.' },
  benzaldehyde: { key: 'benzaldehyde', name: 'Benzaldehyde', formula: 'C6H5CHO', group: 'aldehyde', liquid: true, hex: 'rgba(250,235,170,0.55)', oily: true,
                  look: 'Colourless to pale-yellow liquid with a bitter-almond odour.', smell: 'Bitter almond', sol: 'Insoluble: an oily layer separates.' },
  formaldehyde: { key: 'formaldehyde', name: 'Formaldehyde (formalin)', formula: 'HCHO', group: 'aldehyde', liquid: true, hex: 'rgba(225,238,255,0.35)',
                  look: 'Colourless liquid with a sharp, pungent, irritating odour.', smell: 'Sharp, pungent', sol: 'Mixes completely with water (miscible).' },
  acetone:      { key: 'acetone', name: 'Acetone (propanone)', formula: 'CH3COCH3', group: 'ketone', liquid: true, hex: 'rgba(225,238,255,0.35)',
                  look: 'Colourless, volatile liquid with a sweetish odour.', smell: 'Sweetish', sol: 'Mixes completely with water (miscible).' },
  benzoicAcid:  { key: 'benzoicAcid', name: 'Benzoic acid', formula: 'C6H5COOH', group: 'acid', liquid: false, hex: '#f7f7f7',
                  look: 'White crystalline solid, almost odourless.', smell: null, sol: 'Insoluble in cold water (dissolves in hot water).' },
  aceticAcid:   { key: 'aceticAcid', name: 'Acetic acid (ethanoic acid)', formula: 'CH3COOH', group: 'acid', liquid: true, hex: 'rgba(225,238,255,0.35)',
                  look: 'Colourless liquid with a sharp vinegar odour.', smell: 'Vinegar', sol: 'Mixes completely with water (miscible).' },
  aniline:      { key: 'aniline', name: 'Aniline', formula: 'C6H5NH2', group: 'amine', liquid: true, hex: 'rgba(205,160,110,0.6)', oily: true,
                  look: 'Colourless to pale-brown oily liquid with an unpleasant, fishy odour.', smell: 'Fishy', sol: 'Insoluble: an oily layer separates.' }
};

function randomCompound() {
  const g = Chem.pick(Object.keys(FUNCTIONAL_GROUPS));
  const list = Object.values(COMPOUNDS).filter(c => c.group === g);
  return Chem.pick(list);
}

/* base tube for an organic compound (OC) */
const oc = (c, extra) => {
  const v = { liquid: c.liquid ? c.hex : 'rgba(225,238,255,0.3)' };
  if (!c.liquid) v.solid = c.hex;
  return Object.assign(v, extra || {});
};

const ORGANIC_CATEGORIES = [
  { id: 'o-prelim',  title: 'Preliminary Tests',            icon: '🔍' },
  { id: 'o-unsat',   title: 'Test for Unsaturation',        icon: '🟣' },
  { id: 'o-oh',      title: 'Alcohol (–OH) Tests',          icon: '🍶' },
  { id: 'o-ph',      title: 'Phenol Tests',                 icon: '🧴' },
  { id: 'o-co',      title: 'Carbonyl (–CHO / >C=O) Tests', icon: '🟧' },
  { id: 'o-cooh',    title: 'Carboxylic Acid (–COOH) Tests', icon: '🍋' },
  { id: 'o-nh2',     title: 'Amine (–NH2) Tests',           icon: '🐟' }
];

/* Helper: a simple positive / negative test */
function simpleTest(def) {
  return Object.assign({}, def, {
    run(c) {
      if (def.special && def.special[c.key]) return def.special[c.key](c);
      const r = def.pos.includes(c.key) ? def.yes : def.no;
      return { obs: r.obs, inf: r.inf, vis: oc(c, typeof r.vis === 'function' ? r.vis(c) : r.vis) };
    }
  });
}

const ORGANIC_TESTS = [
  /* ---------------- PRELIMINARY ---------------- */
  {
    id: 'o-phys', cat: 'o-prelim', name: 'Physical state, colour & odour',
    proc: 'Observe the organic compound (OC): its state, colour and smell.',
    run(c) {
      return { obs: c.look, inf: 'Note these properties. They are clues, not proof.',
               vis: { view: 'dish', solid: c.liquid ? null : c.hex, puddle: c.liquid ? c.hex : null, smell: c.smell } };
    }
  },
  {
    id: 'o-water', cat: 'o-prelim', name: 'Solubility in water',
    proc: 'OC + distilled water, shake well.',
    run(c) {
      const v = c.oily ? { liquid: 'rgba(215,232,255,0.3)', layer: c.hex } :
                (c.liquid ? { liquid: 'rgba(215,232,255,0.3)' } : { liquid: 'rgba(215,232,255,0.3)', solid: c.hex });
      return { obs: c.sol, inf: 'Remember the solubility. It matters for the NaOH and dil. HCl tests.', vis: v };
    }
  },

  /* ---------------- UNSATURATION ---------------- */
  simpleTest({
    id: 'o-kmno4', cat: 'o-unsat', name: "Alkaline KMnO4 (Baeyer's) test",
    proc: 'OC + a few drops of alkaline KMnO4 solution, shake.',
    pos: [],
    yes: { obs: 'The pink colour of KMnO4 disappears (discolouration).', inf: 'Unsaturated compound (C=C or C≡C present).', vis: { liquid: 'rgba(230,230,230,0.4)' } },
    no:  { obs: 'The pink/purple colour of KMnO4 stays: no discolouration.', inf: 'Saturated compound. Continue with the functional-group tests.', vis: { liquid: '#a12aa8' } }
  }),

  /* ---------------- ALCOHOL ---------------- */
  simpleTest({
    id: 'o-acetyl', cat: 'o-oh', name: 'Acetyl chloride test',
    proc: '1 ml OC + ½ ml acetyl chloride (CH3COCl); bring a glass rod dipped in NH4OH near the mouth of the test tube.',
    pos: ['ethanol', 'methanol', 'phenol'],
    yes: { obs: 'Dense white fumes appear near the glass rod.', inf: '–OH group may be present.', vis: { fumes: 'rgba(255,255,255,0.8)', rod: true } },
    no:  { obs: 'No white fumes.', inf: '–OH group is probably absent.', vis: { rod: true } }
  }),
  simpleTest({
    id: 'o-ester-oh', cat: 'o-oh', name: 'Ester formation test (for –OH)',
    proc: 'OC + acetic acid (CH3COOH) + 1–2 drops conc. H2SO4, warm.',
    pos: ['ethanol', 'methanol'],
    yes: { obs: 'A pleasant fruity smell is noticed.', inf: '–OH (alcohol) confirmed.', vis: { heat: true, smell: 'Fruity' } },
    no:  { obs: 'No fruity smell.', inf: 'Alcoholic –OH is absent.', vis: { heat: true } }
  }),

  /* ---------------- PHENOL ---------------- */
  simpleTest({
    id: 'o-fecl3', cat: 'o-ph', name: 'Ferric chloride test',
    proc: 'OC + water + 1 drop of neutral FeCl3 solution.',
    pos: ['phenol'],
    yes: { obs: 'Violet colouration.', inf: 'Phenol may be present.', vis: { liquid: '#6a1b9a', solid: null } },
    no:  { obs: 'No violet colour (the yellow colour of FeCl3 stays).', inf: 'Phenol is probably absent.', vis: c => ({ liquid: '#e6c35c', solid: null, layer: c.oily ? c.hex : null }) }
  }),
  simpleTest({
    id: 'o-lieb', cat: 'o-ph', name: "Liebermann's test",
    proc: 'OC + 1–2 crystals of NaNO2 + conc. H2SO4, heat for about 30 seconds; then add excess NaOH.',
    pos: ['phenol'],
    yes: { obs: 'Deep red colouration, which turns blue-green on adding excess NaOH.', inf: 'Phenol confirmed.', vis: { liquid: '#1f9e8a', solid: null, heat: true } },
    no:  { obs: 'No characteristic colour change.', inf: 'Phenol is absent.', vis: { heat: true } }
  }),

  /* ---------------- CARBONYL (ALDEHYDE / KETONE) ---------------- */
  simpleTest({
    id: 'o-dnp', cat: 'o-co', name: '2,4-DNP test',
    proc: 'OC + 2,4-dinitrophenylhydrazine (2,4-DNP) reagent, shake.',
    pos: ['benzaldehyde', 'formaldehyde', 'acetone'],
    yes: { obs: 'Orange-red precipitate.', inf: 'Carbonyl group (>C=O) may be present: an aldehyde or a ketone.', vis: { ppt: '#e8590c', liquid: '#f2a65a', layer: null } },
    no:  { obs: 'No precipitate.', inf: 'Carbonyl group is absent.', vis: { liquid: '#f6c37a' } }
  }),
  simpleTest({
    id: 'o-schiff', cat: 'o-co', name: "Schiff's test",
    proc: "OC + 1–2 drops of Schiff's reagent, shake.",
    pos: ['benzaldehyde', 'formaldehyde'],
    yes: { obs: 'Pink (magenta) colouration.', inf: 'Aldehyde may be present.', vis: { liquid: '#e2338a', layer: null } },
    no:  { obs: 'No pink colour.', inf: 'Aldehyde is probably absent.', vis: {} }
  }),
  simpleTest({
    id: 'o-fehling', cat: 'o-co', name: "Fehling's test",
    proc: "OC + Fehling's A + Fehling's B (1 ml each), keep in a boiling water bath for 5 minutes.",
    pos: ['formaldehyde'],
    yes: { obs: 'Red precipitate.', inf: 'Aldehyde (–CHO) confirmed.', vis: { liquid: '#3b6fd1', ppt: '#b3261e', heat: true } },
    no:  { obs: 'No red precipitate. The deep blue colour stays.', inf: "Negative. (Remember: aromatic aldehydes such as benzaldehyde do NOT give Fehling's test. Check with Tollens' test.)", vis: { liquid: '#1e56c2', heat: true } }
  }),
  simpleTest({
    id: 'o-tollens', cat: 'o-co', name: "Tollens' test",
    proc: "OC + Tollens' reagent, warm in a water bath for 5 minutes.",
    pos: ['benzaldehyde', 'formaldehyde'],
    yes: { obs: 'A shiny silver mirror forms on the inner walls of the test tube.', inf: 'Aldehyde (–CHO) confirmed.', vis: { mirror: true, heat: true, layer: null } },
    no:  { obs: 'No silver mirror.', inf: 'Aldehyde is absent.', vis: { heat: true } }
  }),
  simpleTest({
    id: 'o-nitro', cat: 'o-co', name: 'Sodium nitroprusside test',
    proc: '1 ml OC + 2 ml sodium nitroprusside solution + 2–3 ml NaOH.',
    pos: ['acetone'],
    yes: { obs: 'Red colouration.', inf: 'Ketone confirmed.', vis: { liquid: '#c62828' } },
    no:  { obs: 'No red colour.', inf: 'Ketone is probably absent.', vis: {} }
  }),
  simpleTest({
    id: 'o-iodoform', cat: 'o-co', name: 'Iodoform test',
    proc: '1 ml OC + 2–3 crystals of iodine + 5% NaOH (until the brown colour just fades), warm in a water bath for 5 minutes.',
    pos: ['acetone', 'ethanol'],
    yes: { obs: 'Yellow precipitate of iodoform with an antiseptic smell.', inf: 'Ketone (methyl ketone) indicated. Confirm the carbonyl with 2,4-DNP, because some alcohols (like ethanol) also give this test.', vis: { ppt: '#f5d02a', heat: true, smell: 'Antiseptic' } },
    no:  { obs: 'No yellow precipitate.', inf: 'Negative iodoform test.', vis: { heat: true } }
  }),

  /* ---------------- CARBOXYLIC ACID ---------------- */
  simpleTest({
    id: 'o-nahco3', cat: 'o-cooh', name: 'Sodium bicarbonate test',
    proc: 'OC + 5% NaHCO3 solution.',
    pos: ['benzoicAcid', 'aceticAcid'],
    yes: { obs: 'Brisk effervescence: a colourless gas (CO2) bubbles out.', inf: '–COOH may be present.', vis: { bubbles: true, solid: null } },
    no:  { obs: 'No effervescence.', inf: '–COOH is absent.', vis: {} }
  }),
  simpleTest({
    id: 'o-ester-cooh', cat: 'o-cooh', name: 'Ester formation test (for –COOH)',
    proc: 'OC + ethanol + 1–2 drops conc. H2SO4, warm.',
    pos: ['benzoicAcid', 'aceticAcid'],
    yes: { obs: 'A pleasant fruity smell is noticed.', inf: '–COOH confirmed.', vis: { heat: true, smell: 'Fruity' } },
    no:  { obs: 'No fruity smell.', inf: '–COOH is absent.', vis: { heat: true } }
  }),
  {
    id: 'o-naoh', cat: 'o-cooh', name: 'NaOH solution test',
    proc: 'OC + NaOH solution, shake.',
    run(c) {
      if (c.key === 'benzoicAcid' || c.key === 'phenol')
        return { obs: 'The compound dissolves completely.', inf: '–COOH present. (Phenols also dissolve in NaOH; use the NaHCO3 test to tell them apart.)', vis: { liquid: 'rgba(225,238,255,0.35)' } };
      if (c.oily) return { obs: 'Does not dissolve: an oily layer stays on top.', inf: 'Not an acidic compound.', vis: { liquid: 'rgba(215,232,255,0.3)', layer: c.hex } };
      return { obs: MISCIBLE, inf: 'No conclusion. Rely on the NaHCO3 test instead.', vis: { liquid: 'rgba(225,238,255,0.35)' } };
    }
  },

  /* ---------------- AMINE ---------------- */
  {
    id: 'o-hcl', cat: 'o-nh2', name: 'Solubility test (dil. HCl)',
    proc: 'OC + dil. HCl, shake.',
    run(c) {
      if (c.key === 'aniline') return { obs: 'The oily compound dissolves completely.', inf: 'Basic compound: –NH2 may be present.', vis: { liquid: 'rgba(225,238,255,0.4)' } };
      if (c.oily) return { obs: 'Does not dissolve: an oily layer stays on top.', inf: '–NH2 is probably absent.', vis: { liquid: 'rgba(215,232,255,0.3)', layer: c.hex } };
      if (!c.liquid) return { obs: 'Does not dissolve.', inf: '–NH2 is probably absent.', vis: { liquid: 'rgba(215,232,255,0.3)', solid: c.hex } };
      return { obs: MISCIBLE, inf: 'No conclusion from this test.', vis: { liquid: 'rgba(225,238,255,0.35)' } };
    }
  },
  simpleTest({
    id: 'o-azo', cat: 'o-nh2', name: 'Azo dye test',
    proc: 'Tube 1: OC + HCl. Tube 2: 2–3 ml NaNO2 solution. Tube 3: β-naphthol + NaOH. Keep all three in an ice bath for 5 minutes; pour Tube 2 into Tube 1, then pour this mixture into Tube 3.',
    pos: ['aniline'],
    yes: { obs: 'An orange-red dye (precipitate) forms.', inf: 'Aromatic primary amine (–NH2) confirmed.', vis: { liquid: '#f08a3c', ppt: '#e2401c', ice: true, solid: null, layer: null } },
    no:  { obs: 'No orange-red dye forms.', inf: '–NH2 (aromatic primary amine) is absent.', vis: { ice: true, liquid: 'rgba(225,238,255,0.35)', solid: null, layer: null } }
  })
];

/* The order from the class flowchart. The hint system walks the screening
 * tests in this order, then the confirming path for the true group. */
const ORGANIC_SCREEN = ['o-phys', 'o-kmno4', 'o-acetyl', 'o-fecl3', 'o-dnp', 'o-nahco3', 'o-hcl'];
const ORGANIC_PATH = {
  alcohol:  ['o-acetyl', 'o-ester-oh'],
  phenol:   ['o-fecl3', 'o-lieb'],
  aldehyde: ['o-dnp', 'o-schiff', 'o-tollens', 'o-fehling'],
  ketone:   ['o-dnp', 'o-nitro', 'o-iodoform'],
  acid:     ['o-nahco3', 'o-ester-cooh', 'o-naoh'],
  amine:    ['o-hcl', 'o-azo']
};
