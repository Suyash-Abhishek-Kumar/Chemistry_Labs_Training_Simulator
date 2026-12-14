/* Chemistry text helpers shared by every file.
 *
 * Write formulas in plain text and fmt() turns them into HTML:
 *   "H2SO4"   -> H<sub>2</sub>SO<sub>4</sub>
 *   "Cu^2+"   -> Cu<sup>2+</sup>
 *   "PO4^3-"  -> PO<sub>4</sub><sup>3-</sup>
 * Rule: a number directly after a letter, ")" or "]" becomes a subscript;
 * "^" followed by an optional number and + or - becomes a superscript.
 * Never pass HTML tags through fmt().
 */
const Chem = (() => {
  function fmt(s) {
    if (s === undefined || s === null) return '';
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/([A-Za-z\)\]])(\d+)/g, '$1<sub>$2</sub>')
      .replace(/\^(\d*[+\-−])/g, '<sup>$1</sup>');
  }

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  return { fmt, gcd, pick, shuffle };
})();
