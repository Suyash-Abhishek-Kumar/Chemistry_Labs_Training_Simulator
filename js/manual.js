/* Lab Manual: the class notes as reference content.
 * Plain strings go through Chem.fmt(), so write formulas like H2SO4, Cu^2+. */
const MANUAL = {
  prelim: [
    ['Colour', 'Pink', 'May be Mn^2+ (rose-red / pink can also be Co^2+)'],
    ['', 'Green', 'May be Ni^2+'],
    ['', 'Blue', 'May be Cu^2+'],
    ['', 'White', 'Absence of Cu^2+, Co^2+, Fe^3+, Ni^2+ & Mn^2+'],
    ['', 'Reddish-brown', 'May be Fe^3+ (ferric)'],
    ['', 'Colourless (solution)', 'May be Pb^2+, Zn^2+ or NH4^+'],
    ['Appearance', 'Crystalline', 'Absence of CO3^2-'],
    ['Solubility', 'Soluble in water', 'Absence of CO3^2-'],
    ['Odour', 'No characteristic smell', 'Absence of NH4^+ & CH3COO^-'],
    ['', 'Smell of vinegar', 'Maybe CH3COO^- (acetate)'],
    ['', 'Smell of ammonia', 'Maybe NH4^+ (ammonium)']
  ],

  anionTree: {
    t: 'Salt (solid) + conc. H2SO4, heat', kids: [
      { t: 'Brown fumes', kids: [
        { t: 'Add Cu filings', kids: [
          { t: 'Fumes intensify, green solution', kids: [
            { t: 'Brown ring test: SS + FeSO4 + conc. H2SO4 (along walls) → brown ring', kids: [{ t: 'NO3^- confirmed', ok: true }] }
          ] },
          { t: 'Solution becomes colourless', kids: [
            { t: 'SS + AgNO3 → pale yellow ppt', kids: [{ t: 'Br^- confirmed', ok: true }] }
          ] }
        ] }
      ] },
      { t: 'Nothing happens', kids: [
        { t: 'SS + dil. HCl + BaCl2 → white ppt', kids: [{ t: 'SO4^2- confirmed', ok: true }] },
        { t: 'SS + conc. HNO3 + (NH4)2MoO4 → canary yellow ppt', kids: [{ t: 'PO4^3- confirmed', ok: true }] }
      ] },
      { t: 'Colourless fumes', kids: [
        { t: 'Vinegar-like smell', kids: [
          { t: 'SS + FeCl3, heat → reddish-brown ppt', kids: [{ t: 'CH3COO^- confirmed', ok: true }] }
        ] },
        { t: 'Pungent smell', kids: [
          { t: 'SS + AgNO3 → white ppt', kids: [{ t: 'Cl^- confirmed', ok: true }] }
        ] }
      ] }
    ]
  },

  cationPT: [
    ['0', 'NH4^+', 'S (dry), heat', 'Pungent smell'],
    ['I', 'Pb^2+', 'SS + dil. HCl', 'White ppt'],
    ['II', 'Cu^2+', 'SS + dil. HCl + H2S', 'Black ppt'],
    ['III', 'Fe^3+', 'SS + NH4Cl(s) + NH4OH (excess)', 'Reddish-brown ppt'],
    ['IV', 'Co^2+', 'SS + NH4Cl, heat, cool under tap water + NH4OH + H2S', 'Black ppt'],
    ['IV', 'Zn^2+', 'SS + NH4Cl, heat, cool + NH4OH + H2S', 'Dirty white ppt'],
    ['IV', 'Ni^2+', 'SS + NH4Cl, heat, cool + NH4OH + H2S', 'Black ppt'],
    ['IV', 'Mn^2+', 'SS + NH4Cl, heat, cool + NH4OH + H2S', 'Buff (flesh-coloured) ppt']
  ],

  cationCT: [
    ['NH4^+', 'SS + NaOH, heat', 'Smell of NH3; dense white fumes with conc. HCl rod'],
    ['Pb^2+', 'SS + KI', 'Yellow ppt'],
    ['', 'SS + K2CrO4', 'Yellow ppt'],
    ['Cu^2+', 'SS + K4[Fe(CN)6]', 'Chocolate-brown ppt'],
    ['', 'SS + NH4OH (excess)', 'Pale blue ppt → deep blue solution'],
    ['Fe^3+', 'SS + K4[Fe(CN)6]', 'Prussian blue ppt'],
    ['', 'SS + NH4CNS', 'Blood-red colouration'],
    ['Co^2+', 'SS + KNO2 + CH3COOH', 'Yellow / buff ppt'],
    ['', 'SS + acetone + ammonium thiocyanate', 'Blue colouration'],
    ['Zn^2+', 'SS + NaOH', 'White ppt (soluble in excess)'],
    ['', 'SS + K4[Fe(CN)6]', 'Bluish-white ppt'],
    ['Ni^2+', 'SS + NH4OH + DMG', 'Red (rose-red) ppt'],
    ['', 'SS + NaOH', 'Greenish ppt'],
    ['Mn^2+', 'SS + NaOH', 'White ppt, turns brown'],
    ['', 'SS + conc. HNO3 + PbO2(s): boil, cool, dilute', 'Purple / pink colour']
  ],

  organicTree: {
    t: 'Organic compound (OC) + alkaline KMnO4', kids: [
      { t: 'Discolouration → unsaturated compound', kids: [] },
      { t: 'No discolouration → saturated; test functional groups:', kids: [
        { t: 'Acetyl chloride test → dense white fumes → –OH (maybe)', kids: [
          { t: 'Ester formation test → fruity smell', kids: [{ t: '–OH (alcohol) confirmed', ok: true }] }] },
        { t: 'FeCl3 test → violet colour → phenol (maybe)', kids: [
          { t: "Liebermann's test → red colour; + excess NaOH → blue-green", kids: [{ t: 'Phenol confirmed', ok: true }] }] },
        { t: '2,4-DNP test → orange-red ppt → >C=O (maybe)', kids: [
          { t: "Schiff's → pink; Fehling's → red ppt; Tollens' → silver mirror", kids: [{ t: '–CHO (aldehyde) confirmed', ok: true }] },
          { t: 'Sodium nitroprusside → red; Iodoform → yellow ppt', kids: [{ t: '>C=O (ketone) confirmed', ok: true }] }] },
        { t: 'NaHCO3 test → brisk effervescence → –COOH (maybe)', kids: [
          { t: 'Ester formation → fruity smell; NaOH → dissolves', kids: [{ t: '–COOH confirmed', ok: true }] }] },
        { t: 'Solubility test → dissolves in dil. HCl → –NH2 (maybe)', kids: [
          { t: 'Azo dye test → orange-red dye', kids: [{ t: '–NH2 confirmed', ok: true }] }] }
      ] }
    ]
  },

  organic: [
    ['Ketone >C=O', '2,4-DNP', 'OC + 2,4-DNP, shake', 'Orange-red ppt → carbonyl (maybe)'],
    ['', 'Sodium nitroprusside', '1 ml OC + 2 ml sodium nitroprusside + 2–3 ml NaOH', 'Red colouration → ketone ✓'],
    ['', 'Iodoform', '1 ml OC + 2–3 crystals of I2 + 5% NaOH, water bath 5 min', 'Yellow ppt → ketone ✓'],
    ['Aldehyde –CHO', '2,4-DNP', 'OC + 2,4-DNP', 'Orange-red ppt → carbonyl (maybe)'],
    ['', "Schiff's", "OC + 1–2 drops Schiff's reagent", 'Pink colouration → carbonyl (maybe)'],
    ['', "Fehling's", "OC + Fehling's A + B (1 ml each), water bath 5 min", 'Red ppt → aldehyde ✓ (not given by benzaldehyde)'],
    ['', "Tollens'", "OC + Tollens' reagent, water bath 5 min", 'Silver mirror → aldehyde ✓'],
    ['Acid –COOH', 'NaHCO3', 'OC + 5% NaHCO3', 'Brisk effervescence → –COOH (maybe)'],
    ['', 'Ester formation', 'OC + ethanol + 1–2 drops H2SO4', 'Fruity smell → –COOH ✓'],
    ['', 'NaOH solution', 'OC + NaOH', 'Dissolves → –COOH ✓'],
    ['Amine –NH2', 'Solubility', 'OC + dil. HCl', 'Dissolves → –NH2 (maybe)'],
    ['', 'Azo dye', 'Tube 1: OC + HCl; Tube 2: NaNO2; Tube 3: β-naphthol + NaOH; ice bath 5 min, mix 2→1→3', 'Orange-red dye → –NH2 ✓'],
    ['Alcohol –OH', 'Acetyl chloride', '1 ml OC + ½ ml CH3COCl, glass rod with NH4OH near mouth', 'Dense white fumes → –OH (maybe)'],
    ['', 'Ester formation', 'OC + acetic acid + 1–2 drops conc. H2SO4', 'Fruity smell → –OH ✓'],
    ['Phenol', 'FeCl3', 'OC + water + 1 drop FeCl3', 'Violet colouration → phenol (maybe)'],
    ['', "Liebermann's", 'OC + 1–2 crystals NaNO2 + conc. H2SO4, heat 30 s; + excess NaOH', 'Red → blue-green → phenol ✓']
  ]
};
