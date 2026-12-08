#!/usr/bin/env node
/* apply-ph-research.js — turn data/ph/ph-research.json (RHS findings per taxon) into each
   card's ph + phSource in timber.html. Species beats genus; a card with no researched taxon
   keeps its drafted value and its "drafted" phSource, so the two can never be confused.

   RHS gives pH as classes (acid / neutral / alkaline). Mapping, as PLANT-BRIEF.md states it:
     A 5.0 (4.5-6.0) · AN 6.0 (5.0-7.0) · N 6.8 (6.3-7.3) · NK 7.0 (6.5-8.0)
     ANK 6.5 (5.0-8.0) · K 7.5 (7.0-8.0)
   Where the RHS states numbers ("pH 5.5-6.5") those are used, OPT = their midpoint.
     node tools/apply-ph-research.js           report
     node tools/apply-ph-research.js --write   rewrite ph / phSource on the cards */
'use strict';
const fs = require('fs'), path = require('path');
const D = require('./plant-data.js');
const ROOT = path.join(__dirname, '..'), H = path.join(ROOT, 'timber.html');
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/ph/ph-research.json'), 'utf8')).taxa;
const MAP = { A: '5.0 (4.5-6.0)', AN: '6.0 (5.0-7.0)', N: '6.8 (6.3-7.3)', NK: '7.0 (6.5-8.0)', ANK: '6.5 (5.0-8.0)', K: '7.5 (7.0-8.0)' };
const f1 = n => (Math.round(n * 10) / 10).toFixed(1);
function figure(t) {
  if (t.range) { const [a, b] = t.range.split('-').map(Number); return `${f1((a + b) / 2)} (${f1(a)}-${f1(b)})`; }
  return MAP[t.classes] || null;
}
function taxa(latin) {
  let l = latin.replace(/×/g, '× ').replace(/\s+/g, ' ').trim().replace(/^× /, '');
  const w = l.split(' '), g = w[0], out = [];
  if (w[1] === '×' && w[2]) out.push(`${g} × ${w[2]}`);
  else if (w[1] && /^[a-z][a-z-]+$/.test(w[1])) out.push(`${g} ${w[1]}`);
  out.push(g);
  return out;
}
let html = fs.readFileSync(H, 'utf8');
const cards = [...D.readDeck(html), ...D.readHold(html)];
const lit = v => '"' + String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
let research = 0, drafted = 0, changed = 0; const bad = [];
for (const c of cards) {
  const key = taxa(c.latin).find(k => R[k]);
  if (!key) { drafted++; continue; }
  const t = R[key], ph = figure(t);
  if (!ph || !D.parsePh(ph)) { bad.push(`${c.latin}: no figure for ${JSON.stringify(t)}`); continue; }
  research++;
  const src = `RHS (${key === taxa(c.latin)[0] ? 'species' : 'genus'} ${key}): ${t.note} — ${t.url}`;
  if (c.ph === ph && c.phSource === src) continue;
  const at = html.indexOf('latin:' + lit(c.latin) + ',');
  const end = html.indexOf('}', at);
  const seg = html.slice(at, end);
  const nseg = seg.replace(/ph:"[^"]*"/, 'ph:' + lit(ph)).replace(/phSource:"(?:[^"\\]|\\.)*"/, 'phSource:' + lit(src));
  if (nseg === seg) { bad.push(`${c.latin}: ph keys not found`); continue; }
  html = html.slice(0, at) + nseg + html.slice(end); changed++;
}
console.log(`cards: ${cards.length} · researched ${research} · still drafted ${drafted} · changed ${changed}`);
bad.forEach(b => console.log('  ! ' + b));
if (process.argv.includes('--write')) {
  const after = [...D.readDeck(html), ...D.readHold(html)];
  if (after.some(c => c.ph && !D.parsePh(c.ph))) { console.error('unparseable ph after write; nothing written'); process.exit(1); }
  fs.writeFileSync(H, html); console.log('written');
}
