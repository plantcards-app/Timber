#!/usr/bin/env python3
"""Append researched soil-pH findings to data/ph/ph-research.json.
Usage: python3 tools/ph-record.py '<json list of [taxon, classes, range_or_null, url, note]>'
classes: string of A (acid) N (neutral) K (alkaline), as the source states them.
range: a pH range the SOURCE states ("5.5-6.5"), else null. Never invented."""
import json,sys,os,datetime
f=os.path.join(os.path.dirname(__file__),'..','data','ph','ph-research.json')
d=json.load(open(f)) if os.path.exists(f) else {"_about":"Soil pH researched per taxon, 2026-12-08, from RHS plant profiles and growing guides found by web search. classes: A acid, N neutral, K alkaline, as the RHS states them; range only where the RHS states numbers. Mapped to the card's OPT (MIN-MAX) by tools/apply-ph-research.js.","taxa":{}}
for t,cls,rng,url,note in json.loads(sys.argv[1]):
    d['taxa'][t]={"classes":cls,"range":rng,"url":url,"note":note,"at":str(datetime.date.today())}
json.dump(d,open(f,'w'),indent=1,ensure_ascii=False)
print(len(d['taxa']),'taxa recorded')
