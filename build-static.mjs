// Builds a standalone copy of Second Life (no server, no idealo login needed)
// with the saved example results baked in. Usage: node build-static.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const cache = JSON.parse(readFileSync('cache.json', 'utf8'));
const EXAMPLES = [...html.matchAll(/^\s*\['(.+?)', '(.+?)', '(.+?)'\],?$/gm)].map((m) => [m[1].replace(/\\'/g, "'"), m[2], m[3]]);

// newest complete entry (verdict + cross-border) per example
const pick = {};
for (const e of Object.values(cache)) {
  if (!e.data?.futureProof?.horizonYears || !e.xborder || e.xborder.error || e.q.country !== 'DE') continue;
  const k = [e.q.device, e.q.fault, e.q.age].join('|');
  if (!EXAMPLES.some(([d, f, a]) => [d, f, a].join('|') === k)) continue;
  if (!pick[k] || pick[k].at < e.at) pick[k] = e;
}
const data = {};
for (const [k, e] of Object.entries(pick)) data[k] = { steps: e.steps, data: e.data, calls: e.calls, at: e.at, xborder: e.xborder };
console.log('examples baked in:', Object.keys(data).length, Object.keys(data).map((k) => k.split('|')[0]));

const shim = `<script>
// ---- standalone demo: answers /api/analyze from the saved results below ----
window.SAVED = ${JSON.stringify(data).replace(/</g, '\\u003c')};
(function () {
  const realFetch = window.fetch.bind(window);
  window.fetch = async function (url, opts) {
    if (url !== '/api/analyze') return realFetch(url, opts);
    const q = JSON.parse(opts.body);
    const e = window.SAVED[[q.device, q.fault, q.age].join('|')];
    const ev = (n, d) => 'event: ' + n + '\\ndata: ' + JSON.stringify(d) + '\\n\\n';
    let out = '';
    if (!e) out = ev('error', { message: 'This shared demo contains the five example devices only. Live analysis runs on idealo data on our demo laptop.' });
    else {
      for (const s of e.steps) out += ev('step', s);
      out += ev('result', Object.assign({}, e.data, { _meta: { cached: true, idealoCalls: e.calls, at: e.at } }));
      out += ev('xborder', e.xborder);
    }
    return new Response(new Blob([out]).stream(), { status: 200, headers: { 'content-type': 'text/event-stream' } });
  };
})();
</script>
<style>#fresh { display: none; }</style>`;

// product photos: the published page may not load images from other hosts, so embed them
const urls = new Set();
JSON.stringify(data).replace(/https:\/\/cdn\.idealo\.com\/[^"\\]+?\.(?:jpe?g|png|webp)/g, (u) => urls.add(u));
const inlined = {};
for (const u of urls) {
  try {
    const r = await fetch(u);
    if (!r.ok) continue;
    const type = r.headers.get('content-type') || 'image/jpeg';
    inlined[u] = `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`;
  } catch {}
}
console.log('images embedded:', Object.keys(inlined).length, 'of', urls.size);

let page = html.replace('<script>', shim + '\n<script>');
// the published page is wrapped in its own document skeleton
page = page.replace(/<!doctype html>\s*/i, '').replace(/<\/?html[^>]*>\s*/gi, '').replace(/<\/?head>\s*/gi, '').replace(/<\/?body>\s*/gi, '')
  .replace(/<meta charset[^>]*>\s*/i, '').replace(/<meta name="viewport"[^>]*>\s*/i, '')
  .replace(/<title>[^<]*<\/title>/, '<title>Second Life</title>');
// let thumb() accept the embedded images
page = page.replace("if (!s || !/^https:\\/\\/cdn\\.idealo\\.com\\//.test(s)) return '';", "if (!s || !/^https:\\/\\/cdn\\.idealo\\.com\\//.test(s)) return '';\n  const emb = (window.IMG || {})[s]; if (emb) return '<img class=\"tile-img\" src=\"' + emb + '\" alt=\"' + esc(alt || '') + '\">';");
page = page.replace('window.SAVED =', 'window.IMG = ' + JSON.stringify(inlined) + ';\nwindow.SAVED =');
page = page.replace('Hackathon prototype · live prices, offers &amp; 30-day history via the <b>idealo MCP</b>',
  'Hackathon prototype · demo with saved idealo MCP results from 27 Nov 2026');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/second-life.html', page);
console.log('wrote dist/second-life.html', Math.round(page.length / 1024) + ' KB');
