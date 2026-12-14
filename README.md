# ⚗️ ChemLab Quest: Chemistry Lab Training Simulator

A browser game for practising school chemistry practicals. Each round gives you an
**unknown sample**. You run virtual lab tests, record results in a notepad and
identify what it is.

- **Salt Analysis:** an unknown salt made from a random cation and anion
  (charge-balanced, e.g. CuSO₄, Fe₂(SO₄)₃, (NH₄)₃PO₄). Identify both ions using the
  preliminary, group and confirmatory tests.
- **Organic Analysis:** an unknown organic compound. Identify its functional group
  (alcohol, phenol, aldehyde, ketone, carboxylic acid or amine), plus a bonus for
  naming the compound.

No installation and no build step. It is plain HTML, CSS and JavaScript.

## Playing

1. Open the page and choose a mode.
2. Click tests on the **Test Shelf** (left). The test tube shows the result
   (precipitates, colours, fumes, bubbles, smells) and the observation card explains it.
3. Every test is written to the **Notepad** (right). Type your own inference under each entry.
4. Press **Submit Answer**. You get stars, points and the *ideal path* of key tests.

- **Practice mode** shows the inference for each test.
- **Exam mode** hides inferences and gives +50% points.
- **Hint** highlights the next sensible test (−10 points).
- **Lab Manual** contains the class notes: flowcharts and tables.

## Hosting on GitHub Pages

Settings → Pages → *Build and deployment* → **Deploy from a branch** → choose the
branch with this code and the `/ (root)` folder → Save. The site appears at
`https://<user>.github.io/<repo>/` after about a minute.

To run it locally, just open `index.html` in a browser.

## Editing the chemistry

All chemistry is kept in data files, so you can change it without touching the game code:

| File | What's in it |
|---|---|
| `js/data-inorganic.js` | Cations, anions, excluded salts, every salt-analysis test and its results |
| `js/data-organic.js` | Organic compounds, functional groups, every organic test and its results |
| `js/manual.js` | The Lab Manual tables and flowcharts |
| `js/tube.js` | Test-tube drawing |
| `js/app.js` | Game logic (rounds, notepad, hints, scoring) |

Formulas are written as plain text: `H2SO4`, `Cu^2+` and `PO4^3-` are formatted with
subscripts and superscripts automatically.

## Chemistry notes

These results follow the class notes, with these deliberate choices:

- Typos fixed: K₂CrO₄, K₄[Fe(CN)₆] and (NH₄)₂MoO₄.
- Changed from the notes where a student would see something else in a real practical:
  - Fe³⁺ + NH₄CNS: blood-red *colouration* (not a ppt)
  - Cu²⁺ + excess NH₄OH: pale blue ppt that dissolves to a *deep blue solution*
  - Zn²⁺ + K₄[Fe(CN)₆]: *bluish-white* ppt
  - Ni²⁺ in Group IV: *black* ppt
  - Mn²⁺ in Group IV: *buff / flesh-coloured* ppt
  - Phenol + FeCl₃: *violet*
  - Liebermann's test includes conc. H₂SO₄, which the reaction needs
- Insoluble or unstable salts are never given as unknowns, for example PbSO₄,
  transition-metal phosphates and iron(III) acetate.
- Organic compounds behave like the real chemical. Benzaldehyde gives a negative
  Fehling's test; ethanol gives a positive iodoform test; phenol dissolves in NaOH but
  doesn't effervesce with NaHCO₃.
- Group tests run on an ion from an earlier group show that group's precipitate,
  with a reminder to do the groups in order.
