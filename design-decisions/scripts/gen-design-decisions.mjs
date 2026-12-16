// Design decisions page: one section per open design question, each option a real prototype screenshot.
// Usage: node gen-design-decisions.mjs <path/to/decisions.json>
//   Images are PNG files in img/ beside the JSON. Writes index.html beside the JSON.
//   JSON shape: see ../SKILL.md ("The JSON").
import fs from 'fs';
import path from 'path';
const src = process.argv[2];
if (!src) { console.error('usage: node gen-design-decisions.mjs <path/to/decisions.json>'); process.exit(1); }
const D = path.dirname(path.resolve(src)) + '/';
const Q = JSON.parse(fs.readFileSync(src, 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const problems = [];
const size = (f) => {
  const p = D + 'img/' + f;
  if (!fs.existsSync(p)) { problems.push('missing image: img/' + f); return [760, 400]; }
  const b = fs.readFileSync(p);
  if (b.readUInt32BE(0) !== 0x89504e47) { problems.push('not a PNG: img/' + f); return [760, 400]; }
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};
const opt = (o) => {
  const [w, h] = size(o.img); const c = o.crop || [0, 0, w, h]; const k = Math.min(1, (o.width || 760) / c[2]);
  if (c[0] + c[2] > w || c[1] + c[3] > h) problems.push(`crop runs outside img/${o.img} (${w}x${h})`);
  // No loading="lazy": a cropped image inside an overflow:hidden box never loads lazily and the frame stays empty.
  const nw = Math.round(c[2] * k) < 500 ? ` style="max-width:${Math.round(c[2] * k) + 22}px"` : ''; // a narrow frame (a phone): the card is as wide as the picture, so options sit side by side
  return `<figure class="opt${o.pick ? ' pick' : ''}"${nw}><figcaption${nw ? ' style="flex-wrap:wrap"' : ''}><b>${esc(o.label)}</b>${o.pick ? '<span class="pk">My pick</span>' : ''}${o.tag ? `<span class="tg">${esc(o.tag)}</span>` : ''}</figcaption>
<a href="img/${o.img}" target="_blank" class="shot" style="width:${Math.round(c[2] * k)}px;height:${Math.round(c[3] * k)}px"><img src="img/${o.img}" alt="${esc(o.label)}" style="width:${Math.round(w * k)}px;margin:${-Math.round(c[1] * k)}px 0 0 ${-Math.round(c[0] * k)}px"></a>
${o.note ? `<p>${esc(o.note)}</p>` : ''}</figure>`;
};
const sec = (g) => `<h2 class="grp">${esc(g.group)}</h2>` + g.questions.map((q) => {
  if (!g.applied && !Q.done) {
    if (!q.situation) problems.push(`question ${q.id}: no situation`);
    if (q.options.filter((o) => o.pick).length !== 1) problems.push(`question ${q.id}: needs exactly one option with "pick": true`);
    if (!q.why) problems.push(`question ${q.id}: no "why"`);
  }
  return `<section id="q${esc(q.id)}"><h3><span class="qn">${esc(q.id)}</span>${esc(q.title)}</h3><p class="sit">${esc(q.situation || '')}</p><div class="opts">${q.options.map(opt).join('')}</div>${q.why ? `<p class="why"><b>Why my pick:</b> ${esc(q.why)}</p>` : ''}</section>`;
}).join('');
const open = Q.done ? 0 : Q.groups.filter((g) => !g.applied).reduce((a, g) => a + g.questions.length, 0);
const first = Q.groups.find((g) => !g.applied)?.questions[0];
const example = first ? `${first.id} ${(first.options.find((o) => o.pick) || first.options[0]).label.trim()[0]}` : '1 A';
const main = Q.groups.map(sec).join('');
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(Q.pageTitle || Q.title)}</title>
<meta name="claude:search" content="${esc(Q.description || 'A page of design choices. Each numbered question shows two or three prototype screenshots side by side, with the recommended pick marked and a line saying why.')}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
:root{color-scheme:light}*{box-sizing:border-box}body{margin:0;font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Inter,sans-serif;color:#0f172a;background:#f1f5f9}
header{padding:28px 32px 8px;max-width:1200px}h1{font-size:24px;margin:0 0 6px}header p{margin:0 0 6px;color:#475569;max-width:860px}
nav{position:sticky;top:0;z-index:5;background:#fff;border-bottom:1px solid #e2e8f0;padding:8px 32px;display:flex;gap:6px;flex-wrap:wrap}
nav a{font-size:12.5px;font-weight:600;color:#334155;text-decoration:none;padding:3px 9px;border-radius:999px;background:#f1f5f9;font-variant-numeric:tabular-nums}nav a:hover{background:#e2e8f0}
nav button{font:inherit;font-size:12.5px;font-weight:700;color:#0f172a;background:#fff;border:1px solid #cbd5e1;border-radius:999px;padding:2px 10px;cursor:pointer;flex:none}nav.shut{flex-wrap:nowrap;overflow:hidden;white-space:nowrap}nav.shut a{flex:none}
main{padding:0 32px 80px}.grp{font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#64748b;margin:36px 0 0;padding-top:8px;border-top:2px solid #cbd5e1}
section{padding:22px 0 10px;scroll-margin-top:52px}h3{font-size:19px;margin:0 0 4px;display:flex;gap:10px;align-items:baseline}
.qn{font-size:13px;font-weight:700;color:#fff;background:#0f172a;border-radius:6px;padding:1px 8px;font-variant-numeric:tabular-nums;flex:none}
.sit{margin:0 0 12px;color:#475569;max-width:900px}.why{margin:10px 0 0;color:#334155;max-width:900px;font-size:14px}
.opts{display:flex;gap:18px;flex-wrap:wrap;padding:4px 2px 12px;align-items:flex-start}
.opt{margin:0;flex:none;background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:10px 10px 8px}.opt.pick{border-color:#0d9488;box-shadow:0 0 0 2px #99f6e4}
figcaption{display:flex;align-items:center;gap:8px;margin-bottom:8px;font-size:14.5px}.pk{font-size:11.5px;font-weight:700;color:#0f766e;background:#ccfbf1;border-radius:999px;padding:1px 8px}.tg{font-size:11.5px;color:#64748b;background:#f1f5f9;border-radius:999px;padding:1px 8px;font-variant-numeric:tabular-nums}
.shot{display:block;overflow:hidden;border:1px solid #e2e8f0;border-radius:6px;cursor:zoom-in}.shot img{display:block;max-width:none}
.opt p{margin:8px 2px 0;font-size:13.5px;color:#475569;max-width:720px}
</style></head><body>
<header><h1>${esc(Q.title)}</h1>${(Q.intro || []).map((p) => `<p>${esc(p)}</p>`).join('')}${open ? `<p><b>${open === 1 ? '1 question' : open + ' questions'}.</b> Answer by number and letter, for example “${esc(example)}”. Click any picture for full size.</p>` : '<p>Click any picture for full size.</p>'}</header>
<nav class="shut"><button type="button" id="navt" aria-expanded="false">All sections ▾</button>${Q.groups.map((g) => g.questions.map((q) => `<a href="#q${esc(q.id)}">${esc(q.id)} ${esc(q.short || '')}</a>`).join('')).join('')}</nav>
<script>(() => { const n = document.querySelector('nav'), b = document.getElementById('navt'); const set = (open) => { n.classList.toggle('shut', !open); b.textContent = open ? 'Hide sections ▴' : 'All sections ▾'; b.setAttribute('aria-expanded', open); try { localStorage.setItem('dd-nav', open ? '1' : '0'); } catch (_) {} }; let open = false; try { open = localStorage.getItem('dd-nav') === '1'; } catch (_) {} set(open); b.onclick = () => set(n.classList.contains('shut')); })();</script>
<main>${main}</main></body></html>`;
fs.writeFileSync(D + 'index.html', html);
console.log(`design decisions: ${open} open question(s), ${Q.groups.reduce((a, g) => a + g.questions.length, 0)} section(s) -> ${D}index.html`);
if (problems.length) { console.error('PROBLEMS:\n- ' + problems.join('\n- ')); process.exit(2); }
