# Timber: the product plan

Written 2026-12-10. Sources are the repo as it stands on branch `ccr-9dbb57c5-s0vih2` (r447), the ledger,
`MONETISATION-BRIEF.md`, `play/`, and the web sources cited at the end.

How to read this:
- **Plain statements** were checked against the repo or a cited source.
- **[Inference]** is a conclusion drawn from facts.
- **[Speculation]** is a judgement or forecast with no data behind it.
- **[Unverified]** is a claim nobody has checked from here.

Every money figure in this plan is [Speculation] unless a source is given.

---

## 1. What Timber is, in one paragraph

Timber is a set of plant flashcards for UK garden-centre staff. Think "Tinder for plants". Each plant is a painted
trading card with a real photograph and the facts a customer actually asks about:
- hardiness, size and flowering months
- sun, thirst, care level, growth speed and pest risk
- soil, now with a pH figure and its tolerance range
- pruning, and a safety flag

Swipe right to mark a plant as known, left to see it again. Spaced repetition brings each plant back just before
it would be forgotten. It runs offline on a phone and needs no account. Every photograph was taken by Oscar on a
real shop floor.

**The problem it solves.** Customers ask staff about plants all day. Staff learn the range slowly, by osmosis,
and turnover keeps resetting that knowledge. The existing training (GCA GROW, HTA e-learning) comes as courses. No
one has turned "know the plants on your benches" into a daily habit that takes two minutes. [Inference]

---

## 2. How the app works

### 2.1 For the person using it

| Action | Result |
|---|---|
| Swipe right / ★ | Learned. Gold stamp, counted, and scheduled in a spaced-repetition box. |
| Swipe left / ✕ | Skipped. The card comes back and the review box resets to 1. |
| ↺ | Undo the last swipe. |
| Double-tap | Flip to the back: the full care sheet, plus trade prices where Oscar has supplied them. |
| 🔍 Search | Common, Latin, cultivar or use. Tolerates typos ("choysia" finds Choisya). |
| 👥 Show customer | A large, plain-language view showing the retail price only. Safe to hand to a customer. |
| 🔊 | Reads the Latin name aloud using the phone's own voice. |
| ☰ menu | Quiz mode, *Review due (N)*, My progress, Filter deck, Install, Report a problem, Reset. |

The learning features:
- **Spaced repetition.** Leitner boxes with gaps of 1, 3, 7, 16 and 35 days, keyed on the Latin name so progress
  survives deck changes.
- **Quiz v2.** Three question types: clue to name, common name to Latin, and retail price to plant. Questions are
  weighted toward your weakest plants. A question is only asked if its answer is unambiguous.
- **Filters.** In season now, Order in the next 4 weeks, plant type and hardiness.
- **Light mode.** If the app crashes twice in a row on a weak phone, it deals only 24 cards next time.

### 2.2 What sits behind it

| Part | What it is |
|---|---|
| `timber.html` | The whole app in one file: about 1.4 MB, roughly 22k lines, no framework. The card data lives inline in `PLANTS` and `PLANTS_ON_HOLD`. |
| `sw.js` | Service worker. Gives offline use and the "Update ready · tap to refresh" prompt. |
| `art/`, `photos/` | The painted card art masters (42 MB of derived WebP) and Oscar's photographs (819 card WebPs, 93 MB). |
| Hosting | GitHub Pages at https://plantcards-app.github.io/Timber/. It deploys when the branch `claude/timber-plant-pwa-j69h5e` is fast-forwarded. The workflow then checks that the live bytes match the build stamp. |
| Android | A Trusted Web Activity wrapper. Package `com.scionstudios.plantcards`, listed as "Plant Cards", publisher Scion Studios. The signed `.aab` is built by the `play-bundle` GitHub workflow, and `assetlinks.json` is live. |
| Quality gate | `node tests/run-all.js` runs 18 suites, covering data audits, card self-consistency, layout geometry, the build stamp, photo credits, performance and two full browser suites. All 18 passed at r447. |

### 2.3 How a plant gets onto a card (the content pipeline)

1. **Scan.** Oscar photographs the plant label and the plant in the **Card Forge** on his phone
   (https://claude.ai/artifact/2Byv3SGZ3jyTV1QcZTqhed). The Label Scanner reads the label, the Forge drafts the
   card, and Oscar taps *Hand over*.
2. **Research.** A Claude Code session follows `HANDOVER.md`. It checks every fact online against the label first,
   then the RHS. The rules live in `PLANT-BRIEF.md` and `SECOND-PASS.md`. Nothing is guessed: unknown fields stay
   blank.
3. **Deal or hold.** A card with a usable photo is dealt into the deck. One without stays in the hold until a photo
   arrives. `tools/photo-run.js` lists which held plants are worth photographing this month.
4. **Gate.** The full test suite runs, then the build stamp, then a commit and a push. Fast-forwarding the live
   branch publishes it.
5. **Layout changes** go through the **Card Layout Board** (https://claude.ai/artifact/8RaRWN5eLwKXX9y2kEQcvu) and
   the `card-layout` skill.

This pipeline is the real asset. It turns one person walking a shop floor with a phone into checked,
photographed cards, at roughly a few to a dozen plants per session judging by the ledger. [Inference]

---

## 3. Scope: what exists today

### 3.1 The deck (counted from `timber.html` at r447)

| Measure | Count | Notes |
|---|---|---|
| Cards dealt (in the deck) | **701** | |
| Cards on hold (no photo yet) | **88** | |
| Total researched | **789** | |
| pH on every dealt card | 701 / 701 | 694 of all 789 are sourced from the RHS. 95 are drafted (houseplants and genus hybrids). |
| Hardiness, size, peak months, care level | 701 / 701 | |
| Photo date shown on the card | 342 | Taken from the EXIF of the originals. Shown only where the match was certain. |
| **Toxicity / safety filled** | **327 / 701** | **374 blank.** See §4.2. |
| Trade prices (trade, retail, margin) | 3 / 701 | Only Oscar can supply these. Blank cells are hidden, so the back still reads cleanly. |

### 3.2 In scope now

The learning loop, offline use, search, the customer view, the Android wrapper, and the content pipeline from
Forge to research to deal.

### 3.3 Out of scope now, and needed for the business route

These are needed for the B2B route in §6. [Inference]
- **Accounts and a manager view.** Progress lives only in each phone's `localStorage`. A centre manager cannot yet
  see who has learned what. This is the single biggest gap between "an app" and "a training product a centre pays
  for".
- **Per-centre decks** (a deck filtered to "the plants on *our* benches").
- **iOS App Store.** The PWA does install from Safari. A store listing needs a Capacitor-style wrapper and passing
  Apple's guideline 4.2 review. (Source: MONETISATION-BRIEF §1.)
- **Payments.** None yet.

---

## 4. How close to launch

"Launch" means two things here, and they are at different distances.

### 4.1 Web app: live now, but behind the branch

- **Live:** r439, deck 701.
- **This branch:** r447, **8 commits ahead** and not yet published. Those commits include:
  - pH on every card, with the new pH tile
  - the photo date on the card
  - the safety-flag sticker
  - the removal of Plant Power Points
  - the tidy layout
- **To publish:**
  1. Run the full gate.
  2. Fast-forward `claude/timber-plant-pwa-j69h5e`, using the command in the README.

  This is minutes of work once Oscar says go.

### 4.2 Google Play: built, waiting on the Console

**Done and verified:**
- The bundle workflow builds (runs #3 and #4).
- The upload keystore is held in repository secrets.
- `assetlinks.json` is served with two fingerprints.
- The listing kit is in `play/`: copy, a 1024×500 feature graphic, seven screenshots, the privacy page, and answers
  for data safety and content rating.

**Unknown from here** (only the Play Console shows these):
- which track the `.aab` is on
- how many testers have opted in
- whether the account is a personal one created after 13 Nov 2023

If it is, Google requires **at least 12 testers opted in for 14 continuous days** on a closed test before
production access, and the review then "usually takes seven days or less". (Play Console Help, answer 14151465, as
recorded in LEDGER.md.)

**Fastest path to the store, assuming the 12-tester rule applies** [Inference]:

| Step | Who | Time |
|---|---|---|
| Send a screenshot of Play Console → Testing → Closed testing (tester count and requirements panel) | Oscar | 5 min |
| Recruit 12+ testers: colleagues, friends, horticulture students | Oscar | days |
| Testers opt in and keep the app installed | testers | **14 days minimum** |
| Fix `play/LISTING.md`: it says "430+ plants", but the deck is 701 | repo | 10 min |
| Apply for production and wait for review | Oscar / Google | about 7 days |

**Earliest realistic Play launch: about 3–4 weeks after the 12th tester opts in.** [Inference]

### 4.3 Launch blockers and risks, ranked

1. **374 dealt cards have no safety/toxicity entry.** For a staff tool that answers customers ("is this safe with my
   dog?"), a blank reads as "safe" unless the app says otherwise. **This should be closed, or clearly shown as "not
   yet checked", before any centre pays for it.** [Inference] The `CHATGPT-TOXICITY-BRIEF.md` route exists, but the
   paste has been outstanding since 2026-09-13.
2. **Two flagged legal cards.** *Gunnera manicata*: the hybrid is banned from sale. *Parthenocissus quinquefolia*:
   listed as an invasive non-native in GB. Both are in VERIFY-QUEUE item 00. Before a centre sees them, the cards
   need a compliance line or removal.
3. **iPhone crash.** Two iPhones hit Safari's "A problem repeatedly occurred". Light mode is the mitigation, but it
   is [Unverified] on a real iPhone. One iPhone user pasting a *Report a problem* text would settle it.
4. **Two AI-generated images** (Japanese knotweed and *Ajuga* 'Burgundy Glow') are marked not cleared for commercial
   use. Replace them with Oscar's own photos before charging money.
5. **Offline size.** About 135 MB of art and photos. Whether the service worker caches all of it on a cheap phone
   is [Unverified]. Check on the lowest-end phone a centre would use.
6. **Two names.** The store says "Plant Cards" and the web says "Timber". Fine for now. Pick one before marketing
   spend. Whether either name can be trademarked in UK class 9/41 is [Unverified] and should be checked on the IPO
   register first.

---

## 5. Market

| Fact | Figure | Source |
|---|---|---|
| UK garden centres and retail nurseries | about **1,500** (HTA 2024). Savills: 1,500–2,300 | HTA, Savills |
| UK household spend on retail garden products | about **£9bn** (2025) | HTA |
| Visits to garden centres | about **203 million** (2024) | HTA |
| Top 10 operators | about **310 sites** | Savills |
| GCA members | "nearly 200" centres (2019–2021 figure; no current count found) | GCA / trade press |
| Main competing staff training | **GCA GROW**: 100+ online courses, the 100th launched May 2026, available to GCA and HTA members. HTA e-learning hub. Evergreen Academy (free, for stockists only). | GCA, HTA, trade press |

**Where Timber fits.** GROW and the HTA sell *courses*: modules you sit and complete. Timber is a *daily habit
tool for the actual range*: two minutes on the bench, on your own phone, with photographs of the plants you are
standing next to. That makes it a complement to GROW, not a competitor. [Inference] A partnership pitch ("GROW
teaches, Timber drills") may be easier than a head-to-head fight. [Speculation]

**The concentration matters.** About 310 sites sit with 10 operators, so ten sales conversations could in principle
reach a fifth of the market. [Inference]

---

## 6. Business model

The monetisation brief (2026-08-06) concluded **B2B first**. Every question gets easier on that route:
distribution through trade channels, charging by invoice, a card count bounded by one shop's range, and revenue
from tens of customers rather than tens of thousands. That reasoning still holds. Below it are the extra revenue
lines, ranked by how fast they could make money.

### 6.1 Core: per-site subscription for garden centres

- **Offer:** Timber for every staff phone, a deck for the centre's range, and a manager view of staff progress.
- **Price:** £20–50 per site per month (MONETISATION-BRIEF). [Speculation]
- **Maths** [Speculation]:

  | Sites | Revenue at £20–50/site/month |
  |---|---|
  | 10 | £2.4k–6k / yr |
  | 100 | £24k–60k / yr |
  | One top-10 group of about 30 sites | £7k–18k / yr from one signature |

- **Needs first:** accounts and a manager view (§3.3), the safety-gap fix (§4.3), and one pilot centre's
  testimonial.

### 6.2 Fast cash: printed card packs

The card art is the most distinctive thing about Timber. A printed pack of "50 plants every garden-centre worker
should know" could sell:
- at the till
- to horticulture students
- as a gift

Short-run card printers exist in the UK. Unit cost, minimum order and margin are **[Unverified]** and must be
quoted before committing. Why this line is worth testing:
- it needs no app-store approval and no accounts
- it markets the app (a QR code on the box)
- a garden centre can stock it like any gift item

[Inference] **This is the quickest route to first revenue.** [Speculation]

### 6.3 Shelf QR: the customer-facing bridge

A small QR code on the bench label opens that plant's **customer view**: photo, care, safety, retail price. The
view already exists (👥 *Show customer*). The pieces are:
- a URL per plant, for example `timber.html#p=<slug>`; deep links are [Unverified] as built and need checking
- a printable QR sheet for each centre

Centres could pay for this as "digital plant labels" on top of the staff licence. [Speculation] It also puts
Timber in front of the 203 million visitors.

### 6.4 Horticulture students

The RHS Level 2 and 3 qualifications include plant identification. Whether the current specification still requires
a named plant list is [Unverified] and should be checked before targeting it. A "college pack" could sell per
student or per college, with decks filtered to the course list. [Speculation]

### 6.5 Consumer

A one-off unlock (Anki-style, about $24.99 for its iOS app, per MONETISATION-BRIEF) or a free tier with extra
decks. Realistic income is **£0–100/month** without an ad budget (MONETISATION-BRIEF). [Speculation] Treat it as
marketing reach, not the business.

### 6.6 Later: grower or brand partnerships

Growers and plant brands launch new varieties every year and need staff to know them. A clearly labelled
"New for 2027" deck, paid for by the grower, is a plausible line once Timber is in several centres. [Speculation]
**Rule:** sponsorship can choose *which* plants appear. It never changes the *facts* on a card. Accuracy is the
product.

### 6.7 Later: data licensing

The 789-card dataset has an unusual mix: each card is checked against a label or the RHS, has a pH range, and has a
photo date. Garden-centre websites and EPOS systems could license it. [Speculation] Only consider this once
coverage (toxicity, trade) is complete.

---

## 7. Marketing plan

**Principle: sell where the buyers already are. Paid app installs don't pay back here.** UK cost per install is
about £1–2 on Android (MONETISATION-BRIEF), so paid acquisition never repays itself on a niche product. [Inference]

### 7.1 Proof first (weeks 0–6)
1. **Pilot at Oscar's own centre.** Get 5–10 colleagues using it for 4 weeks. Measure:
   - cards learned per person per week (screenshots of *My progress*)
   - one or two stories of a customer question answered from the app
2. **Those 12 colleagues are also the Play closed-test testers.** One effort clears two gates. [Inference]
3. Write a one-page case study: "X staff, Y plants learned in 4 weeks". Real numbers only.

### 7.2 Trade channels (weeks 6–16)
- **GCA and HTA.** Pitch the GROW team as a complement ("GROW teaches, Timber drills"). Ask about an
  associate-member or supplier route. The cost of associate membership is [Unverified].
- **Trade press.** HortWeek, Garden Forum and *Garden Centre Retail* run new-product and training stories. A press
  release built on the pilot numbers is free. [Inference]
- **Trade shows.** Glee (Birmingham, about September) and the HTA National Plant Show (NAEC Stoneleigh, 17–18 June
  2026 per the HTA page; the 2027 date is [Unverified]). Walking the floor with printed card packs costs little and
  puts the product in buyers' hands.
- **Direct outreach to the top-10 operators.** About 310 sites. Message the training or L&D lead, not the general
  inbox.

### 7.3 Organic and social (ongoing, low cost)
- The cards are visually shareable. Post one card a day on TikTok and Instagram: "Can you name this plant?" with
  the answer card flipped in the next frame. Gardening content does well on short video. [Unverified that it would
  work for Timber specifically]
- Reddit r/GardeningUK and r/horticulture: an honest "I built this on my shop floor" post. Only once, and only when
  the Play listing is live.
- App store optimisation for "plant flashcards", "plant quiz" and "garden plant ID training".

### 7.4 Messaging
- **To managers:** "New staff answer customer questions in weeks, not seasons." (Claim to be proven by the pilot.
  Until then, it is [Unverified].)
- **To staff:** "Two minutes a day. Your phone. The plants on your benches."
- **To customers** (QR): "Everything about this plant, from the people who sell it."

---

## 8. Growth plan

| Phase | Goal | Done when |
|---|---|---|
| **0. Ship what's built** (now – 2 weeks) | Publish r447 live. Fix the listing count. Start the Play closed test. | Live build number shows r447+. 12 testers opted in. |
| **1. Make it safe to sell** (2–6 weeks) | Fill or flag every blank toxicity entry. Settle the Gunnera and Parthenocissus cards. Replace the 2 AI images. Run the iPhone check. | No dealt card has a silent blank on safety. |
| **2. Pilot** (4–8 weeks, overlaps phase 1) | One centre, real staff, real numbers. | Case study written. Play production granted. |
| **3. Business features** (8–16 weeks) | Simple accounts, a manager progress view, per-centre decks, Stripe subscription, shelf QR deep links. | A second centre can be onboarded without Oscar being on site. |
| **4. First 10 sites** (4–9 months) | Trade press, GCA/HTA, a trade show, direct outreach to the groups. | 10 paying sites, or a clear answer on why not. |
| **5. Expand** (9–18 months) | iOS store, college packs, grower decks, printed packs in centres. | Revenue lines beyond subscriptions. |

**Content growth runs alongside all of this.** Keep dealing Forge batches, aiming for the core sellers in a typical
centre. MONETISATION-BRIEF estimated 200–400 cards cover what staff are actually asked about, and the deck is
already past that at 701. [Inference] The next content priority is **depth, not breadth**: safety, trade data and
the 95 drafted pH values.

### What to measure from day one
- Weekly active learners per site
- Cards learned per learner per week
- Review-due completion rate (whether spaced repetition is actually used)
- For the business: pilot → paid conversion, and churn after month 3

Today the app has **no analytics**, by design ("no tracking" is in the listing). For B2B, the manager view *is* the
analytics: progress a learner shares with their employer, under a clear opt-in. Keep the consumer version
tracking-free. [Inference]

---

## 9. Risks

| Risk | Why it matters | Mitigation |
|---|---|---|
| A wrong fact on a card (safety especially) | A customer acts on it; reputational and possibly legal exposure | The research gate already in place; fill the safety gap; a visible "checked against RHS / label" line; a disclaimer in the customer view |
| One-person dependency | All photos and trade data come from Oscar | The Forge pipeline already makes it a phone task. Later, let centres photograph their own range into it. |
| GCA GROW adds a flashcard feature | They own the channel | Partner early; Oscar's photo library and pipeline are hard to copy quickly [Inference] |
| Apple review | No iOS store presence | The PWA works in Safari today; B2B doesn't need a store |
| GitHub Pages as production hosting | Fine for a free app, thin for paying customers (no SLA) [Inference] | A custom domain plus a proper host when the first invoice goes out |
| Naming and trademark | "Timber" and "Plant Cards" are both [Unverified] as registrable | IPO search before any spend on branding |

---

## 10. The next five things to do, in order

1. **Say "go" on publishing r447.** The pH tile, photo dates, new flag and tidy layout go live.
2. **Send the Play Console closed-testing screenshot.** It gives the exact remaining list and the earliest
   production date.
3. **Recruit 12 testers from work.** That is the Play gate and the pilot in one move.
4. **Close the safety gap on the 374 cards.** Run the toxicity brief, or mark them "not yet checked" in the app.
5. **Get a quote for a 50-card printed pack.** It is the fastest route to the first pound and a marketing piece for
   everything else.

---

## Sources

- HTA garden industry statistics: https://hta.org.uk/industry-data/garden-statistics.html
- Savills garden centre research: https://www.savills.co.uk/research_articles/229130/394853-0 and
  https://pdf.euro.savills.co.uk/uk/commercial---other/garden-centre-spotlight-2023.pdf
- GCA GROW: https://gca.org.uk/gca-grow-information/ and
  https://gca.org.uk/our-e-learning-platform-grow-releases-milestone-100th-course-on-trees/
- GCA membership: https://gca.org.uk/weve-seen-record-numbers-of-new-members-join/ and
  https://www.insightdiy.co.uk/news/gca-welcomes-10-new-members-in-2021/10341.htm
- HTA learning: https://hta.org.uk/media/j24jopwx/hta-learning-and-development-prospectus.pdf
- Evergreen Academy: https://www.insightdiy.co.uk/news/evergreen-garden-care-launches-evergreen-academy/10621.htm
- Play testing requirements: Play Console Help answer 14151465 (as recorded in LEDGER.md, 2026)
- Pricing, cost-per-install and app-store facts: see the sources list in `MONETISATION-BRIEF.md`
