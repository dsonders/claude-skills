// /data-flows frame generator. Draws one arrow diagram per case from a panels file and saves one PNG per panel.
// Usage (run from the app repo so playwright resolves):
//   node ~/.claude/skills/data-flows/scripts/gen-flow.mjs <panels.mjs> <out-dir>
// <panels.mjs> exports `P` (see panels-example.mjs). Output: <out-dir>/flow-0.png (the key), flow-1..N.png, frames.json, all.png.
// Any `MISSING <id>` line printed means an arrow names a chip that does not exist: fix the panels file.
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
const pw = createRequire(path.join(process.cwd(), 'package.json'))('playwright');
const [panelsPath, OUT] = process.argv.slice(2);
if (!panelsPath || !OUT) { console.error('usage: gen-flow.mjs <panels.mjs> <out-dir>'); process.exit(1); }
const { P, LANES: LANES_IN } = await import(pathToFileURL(path.resolve(panelsPath)).href);
const W = 2640;
const K = { tech: ['#ccfbf1', '#115e59', '#0d9488'], ai: ['#ede9fe', '#5b21b6', '#7c3aed'], fix: ['#fef3c7', '#92400e', '#d97706'], show: ['#dbeafe', '#1e40af', '#2563eb'] };
const LANES = LANES_IN || ['Name', 'Complaint', 'Story notes', 'Cause', 'Correction'];
let CUR = LANES;
const PH = '<span class="ph">written here · no real example yet</span>';
const chip = (id, k, t) => k === 'none' ? `<div class="chip emp" data-id="${id}">${t}</div>` : `<div class="chip" data-id="${id}" style="background:${K[k][0]};color:${K[k][1]}">${t || PH}</div>`;
const lanesCol = (pid, ci, col) => `<div class="col"><div class="head"><span class="trig ${col.by || 'auto'}">${col.head}</span>${col.sub ? `<span class="sub">${col.sub}</span>` : ''}</div>${CUR.map((_, li) => `<div class="lane" data-lane="${pid}-${li}">${(col.l?.[li] || []).map((c, n) => chip(`${pid}-${ci}-${li}${n ? '-' + n : ''}`, c[0], c[1])).join('')}${col.flag?.[li] ? `<div class="flag">${col.flag[li]}</div>` : ''}</div>`).join('')}</div>`;
const custCol = (pid, ci, col) => col.off ? `<div class="col cust off"><div class="head"><span class="trig cu" style="background:#64748b">${col.head}</span></div><div class="phone"><div class="offt">${col.off}</div></div></div>` : `<div class="col cust"><div class="head"><span class="trig cu">${col.head}</span></div><div class="phone">${col.title ? `<div class="pt" data-id="${pid}-${ci}-t">${col.title}</div>` : ''}${col.body.map((b, n) => `<div class="pb" data-id="${pid}-${ci}-b${n}">${b}</div>`).join('')}</div></div>`;
const dmsCol = (pid, ci, col) => `<div class="col cust dms"><div class="head"><span class="trig dm">DealerBuilt</span><span class="sub">when write-back is set up</span></div><div class="phone">${['Complaint', 'Cause', 'Correction'].map((n, k) => `<div class="dl">${n}</div>${col.body[k] == null ? `<div class="pb emp" data-id="${pid}-${ci}-b${k}">empty</div>` : `<div class="pb" data-id="${pid}-${ci}-b${k}">${col.body[k]}</div>`}`).join('')}</div></div>`;
const inspCol = (pid, ci, col) => `<div class="col insp"><div class="head"><span class="trig tech">${col.head || 'Inspection row'}</span></div><div class="row"><div class="rn"><span class="dot ${col.colour}"></span>${col.name}</div>${(col.chips || []).map((t, n) => chip(`${pid}-${ci}-n${n}`, 'tech', t)).join('')}${col.chips?.length ? '' : '<div class="nil">nothing else entered</div>'}</div></div>`;
const labelCol = () => `<div class="col labels"><div class="head"></div>${CUR.map((l) => `<div class="lane lab"><span>${l}</span></div>`).join('')}</div>`;
const panel = (p) => { CUR = p.lanes || LANES; let labelled = false; const cols = p.cols.map((c, i) => { const h = c.type === 'insp' ? inspCol(p.id, i, c) : c.type === 'cust' ? custCol(p.id, i, c) : c.type === 'dms' ? dmsCol(p.id, i, c) : lanesCol(p.id, i, c); if (c.type === 'lanes' && !labelled) { labelled = true; return labelCol() + h; } return h; }).join('');
  const tpl = p.cols.map((c, i) => (c.type === 'insp' ? '270px' : c.type === 'cust' || c.type === 'dms' ? '330px' : '1fr')); const fi = p.cols.findIndex((c) => c.type === 'lanes'); tpl.splice(fi, 0, '104px');
  return `<section class="panel" style="--n:${CUR.length};${p.wide ? `width:${p.wide}px` : ''}" data-arrows='${JSON.stringify(p.arrows).replace(/'/g, '&#39;')}'><h2><b>${p.n}</b>${p.title}<span>${p.src}</span></h2><div class="grid" style="grid-template-columns:${tpl.join(' ')}">${cols}</div><svg class="ov"></svg></section>`; };
const legendArrow = (k, t) => `<span class="lg"><svg width="64" height="14"><line x1="2" y1="7" x2="50" y2="7" stroke="${K[k][2]}" stroke-width="3.5"/><path d="M50 1 L62 7 L50 13 z" fill="${K[k][2]}"/></svg>${t}</span>`;
const html = `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;background:#f1f5f9;font-family:Inter,-apple-system,'Segoe UI',system-ui,sans-serif;color:#0f172a}
.wrap{width:${W}px;padding:24px}h1{margin:0;font-size:31px;font-weight:800}.top{display:flex;align-items:center;gap:26px;margin-bottom:20px;flex-wrap:wrap;background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:18px 22px}
.lg{display:inline-flex;align-items:center;gap:8px;font-size:16px;font-weight:600;color:#334155}.sw{display:inline-block;width:22px;height:22px;border-radius:6px;vertical-align:-5px;margin-right:6px}
.panel{position:relative;background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:18px 22px 22px;margin-bottom:22px}
h2{margin:0 0 12px;font-size:23px;font-weight:800;display:flex;align-items:baseline;gap:12px}h2 b{display:inline-flex;width:34px;height:34px;border-radius:50%;background:#0f172a;color:#fff;align-items:center;justify-content:center;font-size:18px;align-self:center}h2 span{font-size:16px;font-weight:500;color:#64748b}
.grid{display:grid;gap:10px 56px;position:relative;grid-template-rows:56px repeat(var(--n),minmax(64px,auto))}.col{display:grid;grid-row:1/span calc(var(--n) + 1);grid-template-rows:subgrid;align-items:center}
.head{display:flex;flex-direction:column;align-items:flex-start;gap:2px;align-self:start}.trig{display:inline-block;font-size:17px;font-weight:700;border-radius:999px;padding:5px 14px;white-space:nowrap}
.trig.tech{background:#0f172a;color:#fff}.trig.auto{border:2px dashed #94a3b8;color:#475569;padding:3px 12px}.trig.cu{background:#2563eb;color:#fff}.sub{font-size:15px;color:#64748b;padding-left:8px;white-space:nowrap}
.lane{display:flex;flex-direction:column;gap:6px;justify-content:center;min-height:64px;position:relative}.lab{font-size:16px;font-weight:700;color:#475569;align-items:flex-end}.lab span{background:#fff;padding:3px 0 3px 8px;position:relative;z-index:2}
.chip{border-radius:9px;padding:8px 12px;font-size:16px;font-weight:600;line-height:1.3;min-height:34px;position:relative;z-index:2}
.flag{border:2px solid #d97706;background:#fffbeb;color:#92400e;border-radius:9px;padding:6px 11px;font-size:16px;font-weight:700;z-index:2;position:relative}
.insp .row,.cust .phone{grid-row:2/calc(var(--n) + 2);align-self:stretch;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px;position:relative;z-index:2}
.insp .row{background:#0f172a;color:#fff;justify-content:center}.rn{font-size:18px;font-weight:700;display:flex;align-items:center;gap:9px}.dot{width:14px;height:14px;border-radius:50%}.dot.red{background:#ef4444}.dot.yellow{background:#f59e0b}.dot.none{display:none}.nil{font-size:15px;color:#94a3b8}
.cust .phone{background:#eff6ff;border:2px solid #2563eb;justify-content:center}.pt{font-size:18px;font-weight:800;min-height:24px;background:#fff;border-radius:8px;padding:6px 10px}.pb{font-size:15.5px;line-height:1.35;background:#fff;border-radius:8px;padding:7px 10px;color:#1e293b;font-weight:500;min-height:34px}
.chip.emp{background:#fff;color:#94a3b8;border:1.5px dashed #cbd5e1;font-weight:500;font-style:italic}.cust.off .phone{background:#f1f5f9 !important;border:2px dashed #94a3b8 !important}.offt{font-size:16px;color:#475569;line-height:1.4;font-weight:500}
.trig.dm{background:#166534;color:#fff}.dms .phone{background:#f0fdf4 !important;border-color:#166534 !important;gap:4px !important}.dl{font-size:13px;font-weight:700;color:#166534;margin-top:6px}.pb.emp{color:#94a3b8;border:1px dashed #cbd5e1}
i.ai{display:block;border-radius:5px;background:#ede9fe;color:#5b21b6;padding:4px 8px;font-style:italic;font-weight:500;font-size:14px}i.ai::after{content:'written here · no real example yet'}.ph{font-style:italic;font-weight:500;opacity:.8}
.ov{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}.chip,.flag,.pt,.pb,.lab span{position:relative;z-index:4 !important}.insp .row{z-index:4 !important}.cust .phone{z-index:auto !important}.ov.topz{z-index:3}
</style><div class="wrap"><div class="top" id="legend"><h1>How a line’s text gets made</h1>
<span class="lg"><i class="sw" style="background:${K.tech[0]}"></i>tech’s words</span><span class="lg"><i class="sw" style="background:${K.ai[0]}"></i>written by AI</span><span class="lg"><i class="sw" style="background:${K.fix[0]}"></i>fixed text from the app</span>
${legendArrow('tech', 'copied as is')}${legendArrow('ai', 'AI writes from')}${legendArrow('fix', 'app builds from')}${legendArrow('show', 'shown to customer')}
<span class="lg"><span class="trig tech">a person taps</span></span><span class="lg"><span class="trig auto">automatic</span></span></div>
${P.map(panel).join('')}</div>
<script>
const COL=${JSON.stringify(Object.fromEntries(Object.entries(K).map(([k, v]) => [k, v[2]])))};
for (const p of document.querySelectorAll('.panel')) { const pr=p.getBoundingClientRect(); const svg=p.querySelector('.ov'); let s='<defs>'+Object.entries(COL).map(([k,c])=>'<marker id="m'+k+'" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L12 6 L0 12 z" fill="'+c+'"/></marker>').join('')+'</defs>';
  const box=(id)=>{ let el=p.querySelector('[data-id="'+id+'"]'); if(!el&&id.endsWith('-rn')) el=p.querySelectorAll('.grid>.col')[+id.split('-')[1]].querySelector('.rn'); if(!el){console.log('MISSING',id);return null;} const r=el.getBoundingClientRect(); return {l:r.left-pr.left,r:r.right-pr.left,t:r.top-pr.top,b:r.bottom-pr.top,cx:(r.left+r.right)/2-pr.left,cy:(r.top+r.bottom)/2-pr.top}; };
  // lane lines: a value carries on until something replaces it
  const lanes={}; p.querySelectorAll('.lane[data-lane]').forEach(l=>{(lanes[l.dataset.lane]??=[]).push(l)});
  for (const ls of Object.values(lanes)) { let from=null; ls.forEach((l,i)=>{ const c=l.querySelector('.chip'); const lr=l.getBoundingClientRect(); if(from!=null){ const to=(c?c.getBoundingClientRect().left:lr.right)-pr.left; const y=lr.top+lr.height/2-pr.top; if(!c||true) s+='<line x1="'+from+'" y1="'+y+'" x2="'+Math.min(pr.width-24,(c?to:lr.right-pr.left+ 56))+'" y2="'+y+'" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="2 5"/>'; } if(c) from=c.getBoundingClientRect().right-pr.left; else if(from!=null) from=lr.right-pr.left+56; }); }
  for (const [a,b,k] of JSON.parse(p.dataset.arrows)) { const A=box(a),B=box(b); if(!A||!B) continue; let d;
    if (Math.abs(A.l-B.l)<30) { const x1=A.l+26+(k==='fix'?30:0), down=B.t>A.t; d='M'+x1+' '+(down?A.b:A.t)+' L'+x1+' '+(down?B.t-3:B.b+3); }
    else { const far=B.l-A.r>130 && !p.querySelector('[data-id="'+a+'"]')?.closest('.insp') && !a.endsWith('-rn'); const inCard=!!p.querySelector('[data-id="'+b+'"]')?.closest('.phone'); const x1=far?B.l-(inCard?72:58):A.r,y1=A.cy,x2=B.l-3,y2=B.cy,dx=Math.max(24,(x2-x1)*0.5); d='M'+A.r+' '+y1+(far?' L'+x1+' '+y1:'')+' C'+(x1+dx)+' '+y1+' '+(x2-dx)+' '+y2+' '+x2+' '+y2; }
    s+='<path d="'+d+'" fill="none" stroke="'+COL[k]+'" stroke-width="3.5" stroke-linecap="round" marker-end="url(#m'+k+')" opacity="0.9"/>'; }
  svg.innerHTML=s; }
</script>`;
const b = await pw.chromium.launch(); const c = await b.newContext({ viewport: { width: 3700, height: 900 } }); const pg = await c.newPage(); pg.on('console', (m) => console.log(m.text()));
await pg.setContent(html); await pg.waitForTimeout(300); fs.mkdirSync(OUT, { recursive: true }); await pg.screenshot({ path: `${OUT}/all.png`, fullPage: true });
const out = []; const S5 = OUT;
const els = [await pg.$('#legend'), ...(await pg.$$('.panel'))];
for (let i = 0; i < els.length; i++) { const bb = await els[i].boundingBox(); await els[i].screenshot({ path: `${S5}/flow-${i}.png` }); out.push({ i, w: Math.round(bb.width), h: Math.round(bb.height), title: i ? P[i - 1].title : 'How a line’s text gets made · key' }); }
fs.writeFileSync(`${S5}/frames.json`, JSON.stringify(out)); console.log(JSON.stringify(out)); await b.close();
