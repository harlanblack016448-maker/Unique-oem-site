const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const css = fs.readFileSync(path.join(ROOT, 'assets/style.css'), 'utf8');
const partials = fs.readFileSync(path.join(ROOT, 'assets/partials.js'), 'utf8');

test('chapter bar still ships Overview / Accuracy / Specs / Inquire plus a quote CTA', () => {
  assert.match(partials, /class="chapter-links"/);
  assert.match(partials, /data-chapter="inquire"[^>]*>Inquire</);
  assert.match(partials, /class="btn-pill chapter-cta"[^>]*data-i18n="nav\.cta"/);
  for (const id of ['main', 'accuracy', 'specs', 'inquire']) {
    assert.match(partials, new RegExp(`data-chapter="${id}"`));
  }
});

test('narrow phones hide chapter-cta so Inquire is not covered by Request a Quote', () => {
  // Regression for daily FAIL at ~400×985 on /products/8-electrode:
  // English CTA + four anchors overflow; Inquire sits under the pill at scrollLeft=0.
  const start = css.indexOf('@media(max-width:480px){');
  assert.ok(start >= 0, 'expected max-width:480px chapter-cta rule');
  const block = css.slice(start, css.indexOf('\n}', start) + 2);
  assert.match(block, /\.chapter-cta\{display:none\}/);
  // Only that narrow breakpoint hides it — base .chapter-cta rule stays visible.
  assert.match(css, /\.chapter-cta,\.sub-nav \.btn-pill\{flex:0 0 auto/);
  assert.equal((css.match(/\.chapter-cta\{display:none\}/g) || []).length, 1);
});

test('desktop sticky-cta occlusion rules from PR25 stay intact', () => {
  const desk = css.slice(css.indexOf('@media(min-width:821px){\n  .sticky-cta{'));
  assert.match(
    desk.slice(0, desk.indexOf('\n}\n')),
    /\.sticky-cta\.is-visible\.is-occluding\{opacity:0;pointer-events:none\}/,
  );
  const mob = css.slice(css.indexOf('@media(max-width:820px){\n  .sticky-cta{'));
  assert.doesNotMatch(mob.slice(0, mob.indexOf('\n}\n')), /is-occluding/);
  assert.match(css, /body\[data-page="8"\] \.sticky-cta\{display:none\}/);
});

test('pages pin style.css cache bust after chapter-bar CSS change', () => {
  const pages = [
    'index.html',
    'products/8-electrode.html',
    'products/kitchen.html',
    'products/bathroom.html',
    'capabilities.html',
    'about.html',
    'contact.html',
    'privacy.html',
    '404.html',
    'solutions/8-electrode-oem.html',
  ];
  for (const rel of pages) {
    const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.match(text, /\/assets\/style\.css\?v=34/, rel);
    assert.doesNotMatch(text, /\/assets\/style\.css\?v=33/, rel);
    assert.match(text, /\/assets\/partials\.js\?v=45/, rel);
  }
});
