#!/usr/bin/env node
/* photo-dates.js — find the date each card photo was TAKEN, from the camera data
   (EXIF DateTimeOriginal) of Oscar's original in data/held-photos/, and write it into
   the PHOTO_DATE block in timber.html.

     node tools/photo-dates.js          report only
     node tools/photo-dates.js --write  rewrite the PHOTO_DATE block

   A date is taken ONLY when the original is visibly the same picture as the card's
   current master photos/<slug>.jpg: both are reduced to 24x24 greyscale, compared
   allowing for a crop (the master is often reframed), and accepted under a set
   difference. A photo swapped since the original arrived therefore gets no date
   rather than its predecessor's. No date is ever inferred from a commit or a batch
   folder name: those say when a photo was added, not when it was taken. */
'use strict';
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const out = execFileSync('python3', ['-I', '-c', `
import glob,os,json,sys
from PIL import Image, ImageOps
root=sys.argv[1]
def sig(im,box=None):
    im=ImageOps.exif_transpose(im).convert('L')
    if box: im=im.crop(box)
    return list(im.resize((24,24)).getdata())
def diff(a,b): return sum(abs(x-y) for x,y in zip(a,b))/len(a)
masters={os.path.splitext(f)[0] for f in os.listdir(root+'/photos') if f.endswith('.jpg')}
best={}
for f in sorted(glob.glob(root+'/data/held-photos/**/*',recursive=True)):
    if not f.lower().endswith(('.jpg','.jpeg')): continue
    slug=os.path.splitext(os.path.basename(f))[0]
    if slug not in masters: continue
    try:
        im=Image.open(f); e=im.getexif(); d=e.get_ifd(0x8769).get(36867) or e.get(306)
    except Exception: continue
    if not d: continue
    m=Image.open(root+'/photos/'+slug+'.jpg'); ms=sig(m)
    o=ImageOps.exif_transpose(im); W,H=o.size; mr=m.size[0]/m.size[1]
    # try the whole frame and centred crops to the master's aspect at a few zooms
    cands=[None]
    for z in (1.0,0.9,0.8,0.7):
        h=H*z; w=h*mr
        if w>W*z: w=W*z; h=w/mr
        for cy in (0.5,0.4,0.6):
            x0=(W-w)/2; y0=max(0,min(H-h,H*cy-h/2)); cands.append((int(x0),int(y0),int(x0+w),int(y0+h)))
    dd=min(diff(sig(o,c),ms) for c in cands)
    if slug not in best or dd<best[slug][1]: best[slug]=(d,dd,os.path.relpath(f,root))
print(json.dumps(best))
`, ROOT], { maxBuffer: 1 << 24 }).toString();
const best = JSON.parse(out);
const LIMIT = 22;                 /* mean grey-level difference (0-255) over 24x24 */
const ok = {}, rejected = [];
for (const [slug, [d, dd, f]] of Object.entries(best)) {
  const m = d.match(/^(\d{4}):(\d{2}):(\d{2})/);
  if (!m || +m[1] < 2015 || +m[1] > 2030) { rejected.push(`${slug}: implausible camera date "${d}"`); continue; }
  if (dd > LIMIT) { rejected.push(`${slug}: original differs from the card photo (${dd.toFixed(1)} > ${LIMIT}) — ${f}`); continue; }
  ok[slug] = `${m[1]}-${m[2]}-${m[3]}`;
}
const n = Object.keys(ok).length;
console.log(`dated ${n} card photos; refused ${rejected.length}`);
rejected.forEach(r => console.log('  - ' + r));
if (process.argv.includes('--write')) {
  const H = path.join(ROOT, 'timber.html');
  let html = fs.readFileSync(H, 'utf8');
  const body = Object.keys(ok).sort().map(k => `  ${JSON.stringify(k)}:${JSON.stringify(ok[k])}`).join(',\n');
  const block = `/* PHOTO_DATE:BEGIN — written by tools/photo-dates.js; do not hand-edit */\nconst PHOTO_DATE={\n${body}\n};\n/* PHOTO_DATE:END */`;
  const re = /\/\* PHOTO_DATE:BEGIN[\s\S]*?\/\* PHOTO_DATE:END \*\//;
  if (!re.test(html)) { console.error('PHOTO_DATE block not found in timber.html'); process.exit(1); }
  html = html.replace(re, block);
  fs.writeFileSync(H, html);
  console.log('wrote PHOTO_DATE block');
}
