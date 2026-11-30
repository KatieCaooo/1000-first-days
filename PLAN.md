# 1000 First Days: Project Plan (Feeding & Food)

_Living document. Last updated 2026-11-30. Companion file: [`sources.md`](sources.md) (source library + licences + disclaimer)._

---

## 1. Vision
A web/mobile app for new parents covering a baby's **first 1000 days**. It tells them what to feed their baby **this week**, based on age, culture and weaning style, using **only official, cited sources**.

- **Phase 1 (now):** Feeding & food
- **Later:** activities, sleep, medicines, development, etc.

## 2. Decisions made
| Topic | Decision |
|---|---|
| Markets | **Vietnamese parents** (VI + EN). Japan is **not** a separate market (decided 2026-11-30) |
| Sources | **International sources first; Vietnamese sources as an extra** (user, 2026-11-30: many Vietnamese parents trust international sources more). Display order: **🌍 WHO → 🇬🇧 NHS → 🇺🇸 AAP/CDC → 🇯🇵 MHLW → 🇻🇳 Bộ Y tế (QĐ 318/2026)**. Each claim shows its source label. Order is one setting in the app (`PRIORITY`) |
| Languages | **Vietnamese + English only** (decided 2026-11-30; Japanese UI dropped). Japanese sources are still used and quoted in the original, with VI/EN statements |
| Price | Free for now; monetization discussed later |
| Team | Solo, **portfolio project** |
| Content | **Purely expert / official content**: no community features, no user-generated advice |
| Medical review | No reviewer available, so the app **curates official sources** and never writes its own advice |
| Platform | Mobile-first web app that **works fully offline** (see §16) |
| Personalisation | Parent enters the baby's **birthday**, and the app calculates the current week and shows that week's card. Parents can **also browse any other week** (past or future) |
| Stage | Planning only; **no code yet** |

## 3. Non-negotiable content rules
1. **Every claim cites an official source** (publisher, document, year, page, link). No source means it doesn't ship.
2. **Close paraphrase only**: no blending sources into new numbers, no self-written tips.
3. **Conflicts are shown, not resolved**: consensus first, then "📍 In your country", then "Why the difference?"
4. **Disclaimer**: accepted at onboarding (versioned), linked on every screen, short version on high-risk screens. Draft text is in `sources.md` §0.
5. **Parents verify and take responsibility**: every card ends with "Check the original source and confirm with your doctor before deciding."
6. **Emergency first**: choking or allergic reaction shows "Call 115 (VN) / 119 (JP)" before anything else.
7. **Ranges, not exact targets.** No diagnosis or treatment; special cases (preemies with medical needs, diagnosed allergies, poor growth, special formulas) are referred to a doctor.
8. **If AI is added later:** it answers only from the reviewed claim database, with citations, and says "I don't know" otherwise.
9. **WHO Code / Nghị định 100/2014**: no formula-brand ads, sponsorships or manufacturer charts.

## 4. Source hierarchy
1. Official guidelines (MHLW, WHO, Bộ Y tế / Viện Dinh dưỡng; NHS / AAP / CDC where JP/VN are silent)
2. Systematic reviews
3. Key trials (cited only through official bodies)
4. ❌ Never: blogs, influencers, mom groups, brands, Vinmec/HelloBacsi-type sites as the final source, unreviewed AI output

Full list, licences and status: `sources.md`.

## 5. Content model: atomic "claims" → **`claims.csv`**
Screens, weekly cards and recipe notes are all assembled from claims, so a guideline change can be traced to every affected screen.

**Citation rule (user requirement, 2026-11-30):** every claim must give its source **precisely enough to find in seconds**:
- **PDF / downloadable file:** source title + direct link + **printed page number AND PDF page number** (the number the PDF viewer shows) + **section name**. Example: `printed p.34 (PDF page 39) · Ⅱ-2 §2(6) 離乳の進め方の目安 (stage chart)`
- **Web page:** source title + URL + **the exact section heading** on the page. Example: `Web page · section: "Should I still give my baby breast milk or first infant formula?"`
- **Verbatim quote** in the original language, so anyone can search the document for it (Ctrl+F)

**Page offsets (printed → PDF page):** G1 MHLW +5 · V1 QĐ 318 +6 · A2 JSPACI +0 · G3 WHO: exec summary p.x–xiii = PDF 12–15; p.20 = PDF 36.

**`claims.csv` columns:**
| Column | Meaning |
|---|---|
| claim_id | Stable ID: MLK milk · SOL start/meals/amount · TEX texture · FOD foods · MTH method · SEA seasoning · ALG allergy · SAF safety · WAT water · OTH other |
| topic, country | Topic; JP / VN / UK / US / WHO |
| age_from_wk, age_to_wk | Weeks the claim applies to (6m = 26, 12m = 52, 18m = 78, 24m = 104) |
| feeding_type | all / breast / formula / not_breastfed / eczema |
| claim_type | rule · guide (a number to use as a guide) · limit · warning · check (how to tell) · info · safety |
| statement_en | Plain-English paraphrase (VI/JA translations to be added) |
| quote_original, quote_lang | Verbatim text from the source |
| source_id, source_title, source_url | See `sources.md` |
| **location** | **Precise place: printed page + PDF page + section, or web section heading** |
| page_or_section | Short form used in WEEKLY.md |
| source_type, evidence_strength | e.g. national guideline; WHO strength/certainty where given |
| units | **Always explicit**: ml per feed / ml per DAY / ml per kg per DAY / ml per MEAL / g per MEAL |
| status | verified · partial · needs_quote |
| last_checked, notes | Date read; conflicts and caveats |

**v0.1 (2026-11-30): 130 claims.** JP 43 · VN 43 · UK 25 · US 12 · WHO 7. 128 verified; 2 to finish (SAF-004 partial, SAF-008 needs exact quote).

## 6. Week-by-week structure
- The app shows **"Week N"** (corrected age for preemies).
- Content comes from the **official age range** that week falls in. Values change only at source-defined boundaries; no invented week-level precision.
- Weeks in the same range can rotate safe extras: "coming up" previews, readiness checklists, official recipes.

### Weekly card template
```
WEEK N · Stage: <stage name> (<age range> · <source>)
🍼 Milk      Daily total (range, by weight) · feeds/day · interval
🥣 Solids    Meals/day · texture · new-food rule
🧪 New       Suggested food groups / allergen note
🥄 Method    Spoon / BLW / Mixed: which are supported at this stage
🧂 Seasoning What each source says
⏭  Coming up Next stage readiness signs
📚 Sources   [IDs + pages]   ⚠️ Check the source + ask your doctor
```

## 7. Milk plan
| Item | App shows | Source | Status |
|---|---|---|---|
| **"Daily total, not per feed"** | 🇯🇵 MHLW: _"Intake differs by child, so think about the **daily amount rather than the number of feeds**. Even if the daily guide amount isn't reached, there's no need to worry if the baby is well and gaining weight."_ | **G1 p.19, p.21** | ✅ **read** |
| How to judge "enough" | 🇯🇵 MHLW: growth curve + number of feeds + amount + wet/dirty diapers + mood | G1 p.17 | ✅ read |
| Feeding rhythm | 🇯🇵 MHLW: on demand at first; a rhythm (stable interval, number of feeds, amount) usually forms **from ~6–8 weeks**, varies by baby | G1 p.17–18 | ✅ read |
| Formula, daily total (wk 2 → 6m) | **"By the end of their first week, most will need around 150 to 200ml per kilo of their weight a day until they're 6 months old. This amount will vary from baby to baby."** | **NHS Wales** (M4) | ✅ read. ⚠️ The current **NHS England** page **no longer includes** this figure (it says only "the amount will vary from baby to baby"), so cite NHS Wales |
| Formula, weight rule (US) | "About 2½ oz (75 ml) a day for every pound (453 g) of body weight" (≈ 165 ml/kg); babies regulate their own intake day to day | AAP (M5) | ✅ read |
| Daily maximum | "Usually drink **no more than an average of about 32 oz (960 ml)** in 24 hours"; if baby consistently wants more or less, see the pediatrician | AAP (M5) | ✅ read |
| Per feed (formula) | Week 1: **30–60 ml** per feed · end of month 1: **90–120 ml**, every **3–4h** · by 6m: **180–240 ml × 4–5 feeds** | AAP (M5) | ✅ read |
| Feeds and interval (formula) | First days: **30–60 ml every 2–3h**, **8–12 feeds / 24h**; then every **3–4h**; "some feeds long, others short. That's OK" | CDC (M6) | ✅ read |
| Night feeds | Between 2–4 months (or > 5.4 kg) most formula-fed babies no longer need a middle-of-the-night feed (varies a lot) | AAP (M5) | ✅ read |
| Is it enough? | Weight gain + **~6 wet nappies a day** (from a few days after birth) + **at least 1 poo a day** in the first weeks | NHS England (M4b) | ✅ read |
| Hunger cues | Restless, rooting (turns head, opens mouth), sucking fist/fingers; **crying is a late sign** | NHS England (M4b) | ✅ read |
| Don't overfeed | Feed on demand; "a big feed does not mean your baby will go longer between feeds"; don't force the bottle | NHS (M4b, W2), AAP | ✅ read |
| Vitamin D (US) | Babies on **< ~950 ml formula/day or breast milk** need vitamin D drops | CDC (M6) | ✅ read. ⚠️ US rule; JP/VN differ, so show as US only |
| Breastfed | **No ml.** Feeds/day, hunger cues, diapers, growth | MHLW (G1 p.17), NHS | ✅ |
| After solids start | See §7a | | |

Requires **baby weight input** (with a reminder to update it).

### 7a. Milk after solids start: does the daily amount change?
**Short answer from the sources:** milk stays the **main drink until 12 months**. The amount **goes down gradually** as the baby eats more solids. **Only the NHS gives ml figures**, and only as rough guides by stage (no week-by-week schedule), so the app must not invent one.

| Source | What it says | Type of info | Status |
|---|---|---|---|
| **NHS: ~6 months** (W1) | Milk is still the **main source of nutrition**, **offer it on demand**. Offer milk feeds **after solids** (tummy is tiny) | Direction | ✅ read |
| **NHS: 7–9 months** (W2) | "Formula-fed babies may need **around 600 ml of milk a day**, but just use this as a guide." Breastfed babies adapt their feeds to how much food they eat. Don't force them to finish the bottle | **ml guide** | ✅ read |
| **NHS: 10–12 months** (W3) | "May be down to **about 3 milk feeds a day**." First formula: "may need **around 400 ml per day**, but just use this as a guide" | **ml guide + feeds** | ✅ read |
| **NHS: 12 months+** (W4, M7) | First infant formula is **not needed** after 12m (nor toddler, growing-up or goodnight milks). Whole or semi-skimmed cow's milk can be a main drink from 12m. As solids increase, "the amount of milk they want will decrease"; once eating plenty of solids several times a day, they **may drop a milk feed altogether** | Direction | ✅ read |
| **NHS** (all stages) | Babies under 12m **don't need snacks**; if hungry between meals, **offer extra milk feeds** | Rule | ✅ read |
| **MHLW 2019** (G1) | 5–6m: milk **"as much as the baby wants"** (p.30, p.34). 7–8m: milk **after each solid meal**, plus breast milk on demand, **formula ~3 times/day** (p.31). 9–11m: milk after meals, plus breast on demand, **formula ~2 times/day** (p.31). 12–18m: milk "according to weaning progress"; **finishing weaning ≠ stopping milk** (p.29 fn.12, p.31). When to stop milk is individual and the parent's choice (p.19) | **Feed count, no ml** | ✅ **read in the 2019 PDF** |
| **WHO** fact sheet (G4) | Breast milk can provide **half or more of energy at 6–12m** and **about one third at 12–24m** | Energy share | search summary, page to read |
| **Bộ Y tế / World Vision 2015** (G6) | Breast milk gives **more than half of energy at 6–12m, one third at 12–24m** (p.33). Babies **not** breastfed after 6m need **1–2 extra meals + 1–2 snacks** (p.33). Milk and juice **do not count** as complementary food (p.45) | Energy share, meal count | ✅ **read** |
| WHO 2023 (G3) | Continue breastfeeding **to 2 years or beyond** (Rec 1, p.x). No ml or feed counts | Direction | ✅ **read** |
| WHO (older NCBI chapter) | Energy needed from solids ≈ **200 kcal/day (6–8m), 300 (9–11m), 550 (12–23m)** | Energy, background | ⚠️ older source, not in WHO 2023; don't use |
| **AAP** (M5) | By 6m: 180–240 ml × 4–5 feeds; generally **≤ ~960 ml/24h**. **No figures after solids start** | ml at 6m only | ✅ read |
| **CDC** (M6, M8) | 6–12m: "Most 6 to 12-month-olds will need infant formula **or** solid foods about **5 to 6 times in 24 hours**." "As your baby gradually eats more solid foods, they will **gradually need less** infant formula." Milk/formula is still the **main nutrition 6–12m**. Start solids with **1–2 tablespoons**. From 12m: switch to whole cow's milk gradually (e.g. replace one formula feed at a time) | Direction + eating times | ✅ read |
| ~~NHS Whittington Trust leaflet~~ | ~~≤300–400 ml/day by 12m~~ | | ❌ **dropped**: the national NHS pages (W2, W3) now give the figures |

**Summary: formula ml by stage (all verified):**
| Age | Formula per day | Feeds | Source |
|---|---|---|---|
| Week 1 | 30–60 ml per feed | 8–12 / 24h, every 2–3h | AAP, CDC |
| Week 2 → 6m | **150–200 ml × kg** (NHS Wales) · ≈165 ml × kg (AAP) · max ~960 ml | every 3–4h; by 6m 4–5 feeds of 180–240 ml | NHS Wales, AAP, CDC |
| ~6m (solids start) | Still main nutrition, on demand; milk **after** solids | on demand | NHS, MHLW |
| **🇻🇳 V1 Bảng 8 (p.38)** | breast milk or other milk **per DAY**: **6m 760–800 · 7–8m 650–700 · 9–11m 600–650 · 12–23m 550–600 ml** ("for reference only") | n/a | V1 p.38 (MLK-039) ✅ |
| 7–9m | **~600 ml** ("just a guide") | JP: formula ~3×/day + after meals | NHS (W2), MHLW |
| 10–12m | **~400 ml** ("just a guide") | ~3 milk feeds (NHS); JP 9–11m: formula ~2×/day + after meals | NHS (W3), MHLW |
| 12m+ | First formula **not needed**; cow's milk as a drink | as solids increase, milk decreases | NHS (W4), CDC, MHLW |

**How the app will show it (draft):**
- **Weeks 22–35 (start → 8m):** "Milk is still the main food; offer it on demand, after solids. Formula-fed babies at 7–9m may need around 600 ml a day (NHS guide)."
- **Weeks 39–52 (9–12m):** "Your baby may be down to about 3 milk feeds a day; formula around 400 ml (NHS guide). Japan: formula about 2 times a day plus after meals. Breastfed babies adjust themselves."
- **Week 52+:** "Milk is no longer the main food. First formula isn't needed after 12m (NHS, CDC); cow's milk can be the main drink (NHS). Finishing weaning doesn't mean stopping breast milk (MHLW)."
- Every ml figure is shown with the source's own words **"just use this as a guide"**, and none for breastfed babies.
- **Excluded:** brand websites (e.g. baby-food companies) and research averages (e.g. breast-milk intake studies) are not guidelines.
⚠️ MHLW and Viện Dinh dưỡng publish no ml table, so the ml figures are labelled "UK NHS / US AAP / CDC".

## 8. Solids plan · ✅ VERIFIED from the source documents (page numbers = printed page numbers)

### 8.1 When to start
| Source | Start | Readiness signs |
|---|---|---|
| 🇯🇵 MHLW (G1 p.30) | **5–6 months**. Start = first time a smooth paste is given | Neck steady and can roll over; **sits for 5+ seconds**; pushes the spoon out with the tongue less; shows interest in food. Age is only a guide; watch for "wants to eat" signs |
| 🌍 WHO 2023 (G3 Rec 3, p.xi) | **6 months (180 days)**, while continuing breastfeeding (strong rec., low-certainty evidence) | not covered |
| 🇻🇳 Bộ Y tế 2015 (G6 p.45) | **6 months (180 days)**. Too early = less breastfeeding and diarrhoea; too late = malnutrition | not covered |
| 🇯🇵 MHLW (G1 p.33) | Don't delay the start or particular foods because of allergy worries; there's no evidence it helps | |

Before solids: **no juice or ion drinks** (G1 p.30); **no honey before 1 year** (G1 p.30).

### 8.2 🇯🇵 MHLW stage chart, full table (G1 p.34)
_"Everything below is only a guide; adjust to the child's appetite, growth and development."_

| | **Early 初期** 5–6m (~wk 22–26) | **Middle 中期** 7–8m (~wk 30–35) | **Late 後期** 9–11m (~wk 39–48) | **Completion 完了期** 12–18m (~wk 52–78) |
|---|---|---|---|---|
| Meals/day | **1** (1 spoon at a time) | **2** | **3** | **3** + 1–2 snacks as needed (p.31) |
| Milk | As much as the baby wants | After meals + breast on demand / formula ~3×/day (p.31) | After meals + breast on demand / formula ~2×/day (p.31) | According to weaning progress |
| Texture | **Smooth paste** (なめらかにすりつぶした) | **Tongue-mashable** (舌でつぶせる) | **Gum-mashable** (歯ぐきでつぶせる) | **Gum-chewable** (歯ぐきで噛める) |
| Grains (g) | Start with mashed rice porridge; then try mashed vegetables; when used to it, mashed tofu, white fish, egg yolk | Rice porridge (全がゆ) 50–80 | Rice porridge 90 → soft rice (軟飯) 80 | Soft rice 90 → rice 80 |
| Veg + fruit (g) | ↑ | 20–30 | 30–40 | 40–50 |
| **Protein, choose ONE:** fish (g) | ↑ | 10–15 | 15 | 15–20 |
| or meat (g) | | 10–15 | 15 | 15–20 |
| or tofu (g) | | 30–40 | 45 | 50–55 |
| or egg | | yolk 1 → whole egg 1/3 | whole egg 1/2 | whole egg 1/2–2/3 |
| or dairy (g) | | 50–70 | 80 | 100 |
| Teeth | | First teeth appear | ~8 front teeth around age 1 | First molars in the second half |
| Eating skill | Closes lips, swallows | Mashes with tongue and palate | Mashes with gums | Starts using teeth |

_Amounts are **per meal**. Hygiene: prepare food so it's easy to eat and clean._

### 8.3 How texture progresses (G1 p.32–33)
- Porridge: **mashed porridge → coarsely mashed → unmashed → soft rice (軟飯)**
- Vegetables and protein: start smooth, **gradually coarser**; from the middle stage, thicken (とろみ) to help swallowing
- Food must be cooked until soft enough for the baby to press in their mouth
- Move to the next texture when the eating skill for that stage is reached (table row "Eating skill"), not by date alone

### 8.4 Order of new foods (G1 p.32)
1. **Rice porridge**, 1 spoon at a time, increase while watching the baby
2. Then **potato, carrot and other vegetables, fruit**
3. Then **tofu, white fish, hard-boiled egg yolk**
4. Fish: **white → red → blue-skinned fish**; egg: **yolk → whole egg**; lean meat, pulses, vegetables (incl. green-yellow), seaweed; **fatty meat later**
5. Yogurt and low-salt, low-fat cheese are OK
6. **Cow's milk as a drink: after 1 year** (iron-deficiency prevention)
7. From 2 meals/day: combine **grain (main) + vegetable/fruit (side) + protein (main dish)**. You can **take portions from the family meal before seasoning it**
8. Breastfed babies: watch **iron and vitamin D** (start on time, include iron and vit-D foods). **Follow-up milk isn't needed** if weaning goes well

### 8.5 🇻🇳 Vietnam: **Quyết định 318/QĐ-BYT (30/01/2026)**, "Hướng dẫn ăn bổ sung cho trẻ em từ 6 tháng tuổi đến 23 tháng tuổi" (V1). ✅ READ
_The current official national guideline (Bộ Y tế, Cục Bà mẹ và Trẻ em; developed with Viện Dinh dưỡng). It **replaces the 2015 flipchart (G6)** as the primary VN source. Page numbers = printed page numbers._

**Start (p.2, p.15):** at **6 months (180 days)**, exclusive breastfeeding before that. Starting before 6m only if a health worker advises it (iron-deficiency risk, poor weight gain, frequent hunger despite enough milk, medical conditions). Starting after 8m is "late" (p.3).
**Readiness signs (p.15):** holds head steady; sits with support; reaches for or grasps food, or puts hands and toys in mouth; interested when adults eat; opens mouth and pushes food out with the tongue less.

| Age | Milk | Meals/day (minimum) | Amount per meal | Texture & skills |
|---|---|---|---|---|
| **6–8m** "nhai trệu trạo" | Breastfeed on demand, **at least 4–5 times/day** (p.30) | **1 meal (6m) → 2 meals (7–8m)**, soft or thick food (p.16) | Start **2–3 spoons** → **½ small bowl ≈ 100–120 ml** (p.16) | Smooth purée first, then larger pieces but still mashable by tongue and palate (p.28). Start with **1 spoon** of mashed porridge, add vegetables, then protein: egg yolk, tofu, chicken breast (p.28). Practise **soft finger food** (p.10) |
| **9–11m** "nhai tóp tép" | Breastfeed **at least 3–4 times/day** (p.30) | **3 meals** + optionally 1 snack (p.16) | **½–¾ bowl ≈ 150–170 ml** (p.16) | Thick porridge → **soft rice (cơm nát)**, chopped vegetables, gum chewing (p.30). Eat at family mealtimes; take soft, lightly-flavoured food from the family meal (p.28). **Self-feeding by hand** (banana, steamed sweet potato) (p.31) |
| **12–23m** "nhai thành thạo" | Breastfeed to 24m or longer (p.31) | **3 meals + 2 snacks** (p.16) | **¾–1 bowl ≈ 170–220 ml** (p.16) | Family food, soft and cut small, no strong seasoning; spoon self-feeding (p.29, p.31) |
| **Not breastfed, 6–23m** | **+2–3 cups of milk/day** | **+1–2 extra meals/day** (p.16) | | Under 12m: only formula suitable for the age if needed; **animal milk from 12m** (p.22) |

**Other rules from V1:**
- **Meal spacing:** main meals **3–4 hours apart** (stomach ~200–300 ml). Closer than 2h, the baby may refuse; longer than 5h, too hungry (p.16)
- **Under 1 year: breast milk first**, then complementary food (p.16)
- **Snacks:** 1–2/day between meals; fruit, tubers, dairy, **not** sweets or salty snacks (p.16)
- **Thickness:** thick, energy-dense food; thin porridge fills the baby without enough energy. Test: tilt the spoon and the porridge stays on it (p.17, p.26, fig. 1)
- **Don't stay on purées too long**: it delays chewing skills (p.17)
- **Cook foods separately**: "encourages letting the child eat each food separately rather than mixed", to taste each food's natural flavour (p.28). This matches Japanese-style weaning
- **New foods:** "**1 new food every 3–5 days**" to watch for allergy (p.30). Common allergens: milk, egg, peanut, wheat, soy, fish, shellfish (p.38)
- **Egg:** under 12 months, **yolk only** (p.26)
- **Honey:** none under 1 year (p.22)
- **Choking:** avoid nuts, cherry tomatoes, small grapes, hard raw vegetables, and sticky glutinous-rice foods (p.17, p.29)
- **Water** (cooled boiled): 6–8m **50–100 ml/day**; 9–11m **120–180 ml/day**; 12–23m **250–350 ml/day**, not counting milk or food; never instead of breast milk (p.15)
- **Responsive feeding:** don't force-feed; respond to hunger and fullness signs (p.3, p.18)
- **Sick child:** breastfeed more, small frequent soft meals; eat more for 2+ weeks after recovery (p.18)

_The 2015 flipchart (G6) is kept only as history. Its "2–3 meals at 6m" and "add fish sauce" were replaced by V1._

### 8.6 🌍 WHO 2023 (G3): what it does and doesn't cover
**Covers** (exec summary p.x–xii): continued breastfeeding to 2y+ (Rec 1); milks (Rec 2); start at 6m (Rec 3); **animal-source foods daily, fruit & veg daily**, pulses/nuts/seeds often, in a non-choking form (Rec 4); **no foods high in sugar, salt or trans fat; no sugary drinks; no sweeteners; limit 100% juice** (Rec 5); supplements in some contexts (Rec 6); **responsive feeding** (Rec 7).
**Does NOT cover:** meals per day, portion sizes, texture progression, finger foods, BLW. So the app uses MHLW and Bộ Y tế for these.
**Allergy note** (PDF p.36): evidence suggests **delaying** peanuts, and possibly milk, **may promote rather than prevent** allergy.

### 8.7 Weaning method by stage (verified)
| Stage | Spoon / purée | Self-feeding / finger food | Source |
|---|---|---|---|
| 5–8m | ✅ MHLW: flat weaning spoon at 7–8m; rounded spoon at 9–11m (p.31) | NHS: BLW or a mix from ~6m | G1, W1 |
| **9m+** | ✅ | ✅ **MHLW: hand-feeding (手づかみ食べ) starts around 9m and "should be actively encouraged" after 1 year** (p.31) | G1 |
| 12–18m | ✅ | ✅ Biting off with front teeth, learning bite size, then utensils (p.31) | G1 |
| All ages | **Responsive feeding**: let the child eat autonomously, following their hunger and fullness | | WHO Rec 7 |

⚠️ MHLW and Bộ Y tế don't mention BLW by name. **BLW content cites NHS only**, and the app shows it as "UK approach".

**NHS texture & method wording (read):**
- ~6m (W1): "Baby-led weaning means offering your baby only finger foods and letting them feed themselves from the start… Some parents prefer baby-led weaning to spoon feeding, while others **combine a bit of both**." Move on to mashed and finger foods **"as soon as they're ready"**; keep offering **lumpy textures from around 6 to 7 months** and stay with the baby
- 7–9m (W2): gradually move towards **3 meals a day**; more mashed, lumpier foods and finger foods; "it may take **10 tries or even more**" to accept a new food
- 10–12m (W3): **3 meals a day** plus milk feeds; mashed, lumpy, **chopped** and finger foods; bigger chunks of soft food
- 12m+ (W4): 3 meals + **2 healthy snacks**; family food in smaller portions, cut up small
- Allergens (W1): introduce **one at a time, in very small amounts**; once tolerated, **keep offering them** as part of the usual diet
- Signs of fullness (W1): closes mouth firmly or turns head away (matches WHO Rec 7, responsive feeding)
- ⚠️ UK-specific: raw or lightly cooked **British Lion** eggs are OK for babies. That **doesn't apply to VN/JP eggs**, so the app must not show it outside the UK

### 8.8 Salt, sugar, seasoning: a real conflict (all verified)
| Source | What it says |
|---|---|
| 🇯🇵 **MHLW** (G1 p.33) | **No seasoning needed at the start.** As weaning progresses, **if** salt or sugar is used, keep it **light (薄味)** and bring out the food's own taste. Small amounts of oil |
| 🌍 **WHO 2023** (Rec 5, p.xii) | Foods **high in sugar, salt or trans fat should not be consumed**; no sugary drinks; no sweeteners (6–23m) |
| 🇬🇧 **NHS** (W1) | **No added salt or sugar** (incl. stock cubes) before 12m |
| 🇻🇳 **Bộ Y tế 2026** (V1) | **No seasoning at the start**; use the food's natural sweetness (p.28, p.30). As weaning progresses, seasoning can be used gradually, but salt or sugar **only very lightly** (p.30). Cooking step 5: "a small amount of fish sauce or iodised salt **(if needed)**; **limit** fish sauce and salty seasoning for under-1s" (p.26). Listed as a **common mistake**: too much salt, sugar or fish sauce under 1 year; **sodium needs are met by breast milk and food** (p.31). 12–23m: still limit seasoning (p.29) |
| ~~🇻🇳 Bộ Y tế 2015 (G6 p.53)~~ | ~~"Add fish sauce to suit the child's taste"~~: **replaced by V1** |

**App display:** all four sources agree: **no seasoning at the start**. Japan and Vietnam allow **very light** seasoning later; the UK and WHO say no added salt or sugar under 12 months. The app shows "None at the start · later, light at most (JP/VN) · none before 12m (UK/WHO)".

### 8.9 Other conflicts found
| Topic | 🇯🇵 MHLW 2019 | 🌍 WHO 2023 | 🇻🇳 Bộ Y tế 2026 (V1) | 🇬🇧 NHS |
|---|---|---|---|---|
| Start age | 5–6m | 6m | 6m (earlier only on health-worker advice) | ~6m |
| Meals | 1 → 2 (7–8m) → 3 (9m) | not covered | **1 (6m) → 2 (7–8m) → 3 (9m)**: ✅ now matches Japan | gradually 3 by 7–9m |
| Snacks | from 12m (1–2) | not covered | 9–11m: optional 1; 12m+: 2 | **none <12m** (extra milk instead) |
| Egg | yolk → whole egg from 7–8m (1/3) | daily animal-source foods | **yolk only <12m** | whole egg from ~6m (UK Lion eggs) |
| Animal milk 6–11m (non-breastfed) | as a drink **after 1y** | formula **or full-fat animal milk** OK (conditional) | formula <12m; animal milk **from 12m** | not as a drink <12m |
| Follow-up formula | not needed if weaning goes well | **not recommended** 12–23m | not covered | not needed |
| New-food interval | 1 spoon at a time, increase slowly | not covered | **1 new food per 3–5 days** | one allergen at a time |
| Self-feeding | hand-feeding from ~9m | responsive feeding | soft finger food practice 6–8m; by hand 9–11m | BLW or mix from ~6m |
| 🇺🇸 CDC note | | | | CDC: 6–12m ≈ 3 meals + 2–3 snacks |

## 9. Allergens: verified so far
From **JSPACI 鶏卵アレルギー発症予防に関する提言 (2017-06-16)**, read in full:
- **Babies with eczema (アトピー性皮膚炎):** start **tiny amounts of cooked egg from 6 months, under a doctor's supervision**, ideally after the eczema is controlled (p.1). Severe or early eczema should see an allergy specialist (p.1).
- Do **not** start egg on your own if an egg allergy is already suspected; this is "extremely dangerous" (p.1, p.8).
- The PETIT trial amounts (0.2 g → 1.1 g cooked egg) are **one clinical-trial protocol, not a rule for all babies** (p.6).
- **Babies without eczema:** no evidence that egg timing affects allergy; follow the MHLW guide's stage chart; **don't delay** allergenic foods (p.7–8).
- Hard-boiled yolk (≤1/3, separated after boiling) has low allergen content (p.7).

**App rule:** the egg/allergen feature must ask "Does your baby have eczema?" and, if yes, show **"Talk to your doctor before starting egg"**, never a home protocol.

## 10. Food safety (sources found; pages to read)
- No honey under 12 months, including cooked or in foods (MHLW S1, CAA S2)
- Choking: quarter cherry tomatoes and grapes, no hard beans or nuts under 5, eat seated (CAA S3)
- Formula hygiene: water ≥70 °C, discard leftovers (WHO M2)
- Gaps: VN choking/food-safety guidance, fish mercury, reheating rice/cháo

## 11. MVP features (feeding only)
1. Baby profile: birthdate, prematurity (corrected age), country, feeding type, weight
2. **Week-by-week "Today" card** (§6)
3. Milk guide (§7)
4. Solids roadmap with JP/VN/WHO side by side (§8)
5. "Can my baby eat ___?": ~100 VN/JP foods (min age, prep, allergen, choking, source)
6. Official recipes only (option A); a rule-checked recipe builder (option B) later
7. Sources page + evidence badges + "Report a problem"
8. Disclaimer onboarding (§3)

## 12. Legal / ethical
- WHO Code + **Nghị định 100/2014/NĐ-CP**: no formula marketing
- Licences: MHLW = PDL1.0 (reuse with credit); WHO = CC BY-NC-SA 3.0 IGO (non-commercial); VN legal docs not copyrighted; Viện Dinh dưỡng/JSPACI/AAP = cite and paraphrase only
- Privacy: VN Decree 13/2023, JP APPI, GDPR; collect the minimum
- Liability waivers aren't fully enforceable; get a legal check before any commercial launch

## 13. Research status
| Document | Status |
|---|---|
| JSPACI egg recommendation (A2) | ✅ **Read in full** |
| MHLW 授乳・離乳の支援ガイド 2019 (G1) | ✅ **Read**: feeding (p.15–21) and weaning (p.29–35) sections + stage chart. The old mhlw.go.jp URL is dead (404); **now hosted by こども家庭庁** |
| WHO 2023 guideline (G3) | ✅ **Read**: all 7 recommendations, licence, allergy passage. User-downloaded copy in the project folder |
| Bộ Y tế/World Vision 2015 (G6) | ✅ **Read**: complementary feeding pages (p.33, 45–61) |
| Viện Dinh dưỡng 2019 (G5) | ✅ Read: a 2-page situation brief (statistics, policies), **no feeding guidance** → background only |
| NHS (formula Q&A, ~6m, 7–9m, 10–12m, 12m+, drinks & cups), NHS Wales formula Q&A, AAP formula schedule, CDC formula + 6–12m feeding | ✅ **Read 2026-11-30** |
| **Quyết định 318/QĐ-BYT (2026)**: VN complementary feeding guideline (V1) | ✅ **Read 2026-11-30** (p.1–31, 38). Replaces G6 as the primary VN source. ⚠️ Copy from thuvienphapluat.vn CDN; find the official Bộ Y tế portal copy for the citation link |

## 16. Technical requirements (decided 2026-11-30, planning only, no code yet)

### 16.1 Languages
- UI and content in **Vietnamese (default) and English**, with a switch in settings.
- Each claim needs `statement_vi` + `statement_en` (claims.csv: add `statement_vi`; no Japanese column).
- `quote_original` stays in the source language (JA/VI/EN) for citations; show a VI/EN translation beside JA quotes.

### 16.2 Offline-first
- After the first visit, the **whole app and all content work without internet**: weekly cards, food lists, claims, citations, disclaimer, emergency numbers.
- Content (claims, weekly cards) is **bundled with the app** as data files, not fetched on demand.
- **Citations offline:** source title, printed/PDF page, section and verbatim quote are stored locally, so they're readable offline. The **link** opens the original only when online (label it "needs internet"). Source PDFs are **not** bundled (size and licences).
- **Content updates:** when online, the app checks for a newer content version and updates quietly; it shows a "Content last updated: [date]" line so parents know how current it is.
- **Emergency card** (choking, allergic reaction, 115 / 119) must work offline, always one tap away.

### 16.3 Birthday → week
- Input: **baby's birthday**. Optional: **premature?** If yes, ask for the **due date** and use **corrected age** (PLAN §6).
- Week = completed weeks since birth (or since due date for corrected age).
- Content boundaries follow the sources: use **age in days** where the source gives days (e.g. "6 months = 180 days", WHO / V1), so a baby doesn't jump to solids a few days early because of week rounding.
- No account needed. **Birthday stays on the device only** (not sent anywhere). This is also simpler for privacy law (VN Decree 13/2023).
- Optional: more than one child profile (twins, siblings).

### 16.4 Browsing other weeks
- Home = **"This week"** card for the child's current week.
- A **timeline / week picker (weeks 1–78)** lets parents open any week, past or future.
- When viewing a week that isn't the child's current week, show a clear banner: **"You're viewing week X. Your baby is in week Y."** with a "Back to this week" button, so a parent never mistakes another week's advice for their baby's.
- "Coming up" previews on the current card (e.g. readiness signs 4 weeks before solids).
- Works **without a birthday too**: browse mode only, no "this week".

### 16.5 Things this decision affects
- `claims.csv`: add `statement_vi`; translate all 130 statements (and check each translation against the source).
- WEEKLY.md cards: VI + EN versions.
- Country display: still show 🇻🇳 first, with 🇯🇵 / 🇬🇧 / 🇺🇸 / 🌍 as "other guidelines"? (open question, see §14)

## 17. UI / UX direction (draft 2026-11-30)

### 17.1 Look & feel: "adorable, but trustworthy"
- Soft pastel backgrounds, rounded cards, a small friendly **mascot** (e.g. a baby animal) for empty states and celebrations ("Week 26! Time for first foods 🎉").
- **Theme colours: Blue 💙 / Pink 🩷**, plus a **neutral option** (e.g. mint or warm yellow). Present them as theme choices, not "boy/girl", since some parents want neutral or a sibling-shared phone. Theme can be **per child profile**.
- **Safety content is never "cute".** Warnings, allergy and emergency cards use a fixed, serious style (same colours in every theme: e.g. red/orange + icon + text label), so a pink or blue theme never softens a warning.
- **Readable first:** pastel for backgrounds only; text and buttons in deeper shades with ≥ 4.5:1 contrast. Never rely on colour alone (always icon + words).
- **Night mode:** parents use the app at 3am, so a dim dark theme (blue / pink / neutral variants).
- **Font with full Vietnamese diacritics** (e.g. Be Vietnam Pro, Nunito or Quicksand all support Vietnamese). Test with "ăn dặm, cháo bí đỏ, nước mắm".

### 17.2 Easy to use
- **One-handed:** bottom navigation, big tap targets (≥ 44 px), key actions within thumb reach.
- **Bottom tabs (4):** 🏠 This week · 🔍 Search · 📅 Weeks (timeline) · ⚙️ Settings (child profile, theme, language, disclaimer, sources).
- **This-week card:** key numbers first (milk ml/day · meals/day · ml per meal · texture), then "Mỗi ngày của bé" as flowing paragraphs, details folded below; sources as [n] markers + numbered list. *(Updated v0.4.)*
- **Week picker:** horizontal swipe of week chips, current week highlighted; banner when viewing another week (§16.4).
- **Plain language**, short sentences; numbers always with units (per feed / per day / per meal).
- **Onboarding in 3 steps:** language → baby's name and birthday (+ premature? due date) → disclaimer. Theme picker can be part of step 2.

### 17.3 Search (offline)
- Searches **foods, weekly cards, claims and topics** on the device. No internet needed.
- **Accent-insensitive Vietnamese:** "chao bi do" finds "cháo bí đỏ"; "mat ong" finds "mật ong".
- **Synonyms:** ăn dặm = ăn bổ sung; sữa công thức = formula; BLW = ăn dặm tự chỉ huy; VI ↔ EN terms.
- **Age-aware answers:** "Can my baby eat honey?" shows ❌ **Not yet: from 12 months** (based on the child's age), plus the source.
- Suggested searches and recent searches; a friendly "no result" message that says what's covered and suggests asking a doctor.

### 17.4 Ideas for later
- "Can my baby eat ___?" food list with age badges (✅ ready / ⏳ from week X / ❌ not before 12m)
- New-food tracker (fits VN's "1 new food every 3–5 days")
- Share a week card with grandparents (image or link)

## 18. Allergy feature: warnings + safe introduction (draft 2026-11-30)
_All content from claims ALG-001…026 in `claims.csv` (each with exact page/section)._

### 18.1 Important framing: the app does NOT "test" for allergies
- **Real allergy tests** (skin prick, blood IgE, oral food challenge) are done **only by doctors**. Sources: V1 p.34 ("see a doctor or dietitian for advice and any tests needed"), A2 p.7 (oral food challenge is doctor-led), G1 p.33 (follow a doctor's diagnosis), AL1 (don't cut out major foods yourself).
- What the app offers is **"safe introduction at home"**: introduce one food at a time, watch, record, and know when to get help. The wording must never say "test your baby".

### 18.2 Allergen warnings on foods
- Every food in the food list / search gets an **⚠️ allergen badge** if it's a common allergen. Badge style is fixed (not themed, §17.1).
- **Common allergens shown:**
  - 🇻🇳 V1 p.34, p.38: milk, egg, peanut, wheat, soy, fish, shellfish
  - 🇯🇵 G1 p.33: egg, cow's milk, wheat are the main ones in infants
  - 🇬🇧 AL1: + nuts, gluten (barley, rye), beans/lentils/peas, sesame and other seeds, celery, mustard, sulphur dioxide
- **Badge text:** "⚠️ Common allergen: introduce on its own, in a small amount, and watch your baby" + source.
- **Preparation notes** where the source gives them: nuts and seeds **finely ground or as nut butter**; shellfish **never raw or lightly cooked** (AL1); 🇻🇳 egg **yolk only before 12m** (V1 p.26).
- **Don't delay:** delaying allergenic foods doesn't prevent allergy and may increase it (G1 p.33, AL1, G3 p.20).

### 18.3 "Introducing a new food" guide (step by step, sourced)
1. **Before you start:** if your baby has **eczema** or a **diagnosed food allergy**, talk to your doctor first (G1 p.33, A2 p.1, AL1). 🇬🇧 NHS also includes **family history**; 🇯🇵 JSPACI says family history alone isn't high-risk (A2 p.3): show both.
2. **One new food at a time** (V1 p.34, AL1). 🇻🇳 **1 new food every 3–5 days** (V1 p.30).
3. **Small amount first**: "very small amounts" (AL1); "1 spoon" (G1 p.32, V1 p.28). Can be given on its own or mixed into porridge (V1 p.38).
4. **Watch:** most reactions appear **within minutes, up to 2 hours**; cow's milk allergy **up to 3 days** (AL1); "minutes to a few hours" (V1 p.34).
5. **Record it** in a food diary (V1 p.34) → app's **new-food tracker** (date, food, amount, reaction yes/no).
6. **If tolerated, keep giving it regularly** as part of the usual diet (AL1, W1).
7. **If a mild reaction:** stop that food and talk to a doctor; don't cut out major foods on your own (AL1, G1 p.33).

### 18.4 Signs to watch (symptom checklist)
- **Skin:** red rash, hives, itching, swollen lips or face, worse eczema (V1 p.34, AL1)
- **Eyes / nose:** red itchy watery eyes, sneezing, runny or blocked nose (AL1, V1 p.34)
- **Breathing:** wheezing, coughing, difficulty breathing (V1 p.34, AL1)
- **Tummy:** pain, vomiting, diarrhoea, constipation (V1 p.34, AL1)

### 18.5 🚨 Emergency: anaphylaxis (works offline, top of screen, no theme)
- **Signs:** swelling of face, lips, throat or tongue; difficulty breathing; fast or irregular heartbeat; dizziness or fainting; symptoms appearing together and suddenly (V1 p.34, G1 p.33, AL1)
- **Action:** **"Call 115 (VN) / 119 (JP) NOW, or go to the nearest hospital immediately"** (V1 p.34: "đưa trẻ đến cơ sở y tế ngay lập tức"; AL1: "medical emergency")
- Big call button; shown before any other text.

### 18.6 New-food tracker (app feature)
- Log: food, date, amount, reaction (none / mild / see doctor), note.
- Shows "⏳ next new food from [date]" using the 3–5-day rule (V1).
- Highlights allergens introduced and "keep offering" reminders (AL1).
- Data stays on the device (§16.3); can be shown to a doctor.

### 18.7 Not included (no source / not safe to self-manage)
- Home "test" amounts or protocols for allergic babies (e.g. PETIT egg steps are doctor-supervised only, A2 p.6–7)
- Advice on treating a reaction at home (antihistamines, adrenaline): doctor's job

## 19. Implementation status: app v0.1 (2026-11-30)
Code in **`app/`** (see `app/README.md`). React + TypeScript + Vite PWA.

**Built:**
- Onboarding: language → baby (name, birthday, premature + due date, feeding type, eczema, theme) → disclaimer (versioned); "skip, just browse" option
- **This week**: week picker 1–78, "viewing another week" banner, stage headline (cites claims; replaced by key-number tiles in v0.4), claims grouped by topic; top-priority source shown, others under "Other guidelines (n)"; every claim → source sheet (title, printed + PDF page + section, quote, link "needs internet", VI-review note)
- **Search**: offline, accent-insensitive, word-start matching, synonyms; food list with age-aware badges; weeks; facts
- **Food sheet**: per-source verdicts; allergen badge; warnings; **"Sources differ"** badge when any source is stricter (safety rule)
- **Allergy tab**: "the app does not test for allergies" notice, 6-step new-food guide, symptoms, allergen list, **new-food diary** (on device, next new food date), emergency button
- **Emergency sheet**: call 115 (+ 119/999/911 note), anaphylaxis signs from ALG-011/020/025; works offline
- Settings: profile, theme (blue/pink/mint), dark mode (auto/light/dark), language VI/EN, sources list, disclaimer, delete all data
- Content pipeline: `claims.csv` + `content/stages.json` + `content/foods.json` → generated JSON; build fails on unknown claim IDs
- **Tests: 19 passing** (age, corrected age, search, content integrity, safety verdicts). **Checked:** production build, phone-size screenshots, **offline reload works**

**Content added for the app:**
- `claims.csv`: `statement_vi` + `vi_status` for all 151 claims (**all marked `needs_review`**: user to check)
- `content/stages.json`: 11 week bands; boundaries start at the week containing the month boundary (7 months = day 213 → week 31)
- `content/foods.json`: 25 foods

**Decisions made while building:**
- Food headline: **highest-priority source, unless another applicable source is stricter, in which case show "Sources differ"**. Found during testing: WHO's conditional "animal milk OK at 6–11m (not breastfed)" was showing ✅ for cow's milk at 7 months. WHO's rule now applies only to not-breastfed babies, and conflicts show "Sources differ"
- Week numbers: "week N" = week of life (week 1 = days 0–6); claims use completed weeks (N−1)

**Known gaps / next:**
- Review all Vietnamese statements (`vi_status = needs_review`)
- ~~Stage headlines mention formula ml for breastfed babies~~ → fixed v0.2 (below)
- ~~Verdict text uses week numbers~~ → fixed v0.2 (below)
- SAF-004 / SAF-008 still incomplete; Bộ Y tế portal link for V1
- Multiple child profiles; share card; hosting/deploy

## 14. Open questions / later
- ~~Is Japan a target market?~~ **Decided:** no. VN sources first, international (WHO, JP, UK, US) as "Other guidelines"
- Monetization (must respect the WHO Code / Decree 100)
- Native app vs PWA
- US/UK expansion
- Activities, sleep, medicines modules

## 15. Next steps
1. ~~Read G1, G3, G5, G6~~ ✅ done 2026-11-30
2. ~~Read the NHS / AAP / CDC pages~~ ✅ done 2026-11-30
3. ~~Find newer Vietnamese guidance~~ ✅ found **QĐ 318/QĐ-BYT (2026)** and read it
4. ~~Draft the week 1–78 table~~ ✅ draft v0.1 in **`WEEKLY.md`** (2026-11-30)
5. Review WEEKLY.md together; resolve its open items
6. ~~Start the claim spreadsheet~~ ✅ `claims.csv` v0.1, 130 claims with precise locations (2026-11-30)
7. Finish SAF-004 (read V1 p.20) and SAF-008 (copy CAA wording); find the Bộ Y tế portal link for V1
8. Add VI / JA translations of `statement_en`

### v0.2 (2026-11-30)
- *(Superseded in v0.4 by `keys`.)* **Breastfed summaries:** `stages.json` stages can have a `breast` variant (headline + claims) with no formula amounts; shown only when profile feeding = breast (mixed/formula keep the default). Added for w1, m1, m2-4, m7-8, m10-11, m12-15. Test: no breastfed headline contains "formula"/"công thức"/"ml".
- **Month wording:** food badges say "Tránh đến 12 tháng" / "Từ 6 tháng" / "Tránh đến 5 tuổi" instead of week numbers (`weeksToAge()` in content.ts; test checks every rule week maps to a month/year).
- **Vietnamese review sheet:** `review/vi-review.csv` (268 rows: 151 claims, stage titles/headlines, food names/rules/warnings). Columns: kind, id, country, english, vietnamese_draft, your_fix, comment. Opens in Excel/Numbers/Google Sheets (UTF-8 BOM). After review, corrections are merged back into claims.csv / content JSON and vi_status set to `reviewed`.
- **Git:** repo initialised at project root, nothing committed yet. `.gitignore` excludes node_modules, dist, generated content, and source PDFs (link to official URLs instead of redistributing).
- Tests: 23 passing; build clean (precache 20 entries).

- **Hosting:** code on GitHub `KatieCaooo/1000-first-days` (private, branch `main`); Netlify deploys from GitHub on every push using `netlify.toml` (base `app`, `npm run build`, publish `dist`, Node 20; `sw.js` and the manifest are no-cache so updates reach users).

### v0.3 (2026-11-30): weekly page redesign (user feedback: "repetitive, vague from week 19, sounds like AI")
- **Problem:** the week page listed every claim overlapping the age, so long-running claims (0–52 wk) repeated every week; amounts (ml/g) were buried; headlines were terse fragments joined by "·".
- **"Mỗi ngày của bé" card** (`plan` rows in `content/stages.json`): per stage, concrete milk per day, feeds, meals, amount per meal (VN QĐ 318 Bảng 8 + MHLW p.34 table), texture, foods, seasoning, water. Each row is 1–3 natural sentences that name the source in the text ("theo NHS Anh…", "Bộ Y tế VN đưa con số…") and carry source chips (one per country; tapping opens every fact behind it). Rows are filtered by feeding type (breast / formula / mixed = both).
- **Writing rule:** natural parent-friendly sentences, no fragment lists; every sentence must be supported by a cited claim. Three unsourced phrases were removed in review (e.g. "frequent feeding brings in more milk").
- **Formula calculator:** optional weight in the profile → "Bé 6,5 kg → khoảng 980–1300 ml/ngày" from UK 150–200 ml/kg/day, with an AAP ~960 ml/day warning when above it.
- **Honesty about weeks:** official guidance is monthly, so the hero says "Tuần 3/4 của giai đoạn · Hướng dẫn chính thức chia theo tháng…", plus a "Sắp tới" card previewing the next stage.
- **Details & sources:** only facts that start in this stage are shown; older ones are collapsed under "Vẫn áp dụng từ trước (n)".
- Tests: 27 (plan rows cited, breastfed sees no formula rows, every stage from week 19 has ml/g amounts, per-kg maths).
- `review/vi-review.csv` re-exported (now includes daily_plan rows).

### v0.4 (2026-12-01): readable facts + concrete hero card
- **Topic sections** ("Details & sources") render as one paragraph per source country, with [n] reference markers and a numbered source list (document, page, section) at the bottom; warnings stay in highlighted boxes.
- **All 151 claims rewritten** (VI + EN) as natural sentences: same numbers, same meaning, no country prefixes (the source tag shows it), no ALL-CAPS. Quotes, locations and links unchanged. vi_status stays `needs_review`.
- **Hero card = key numbers, not slogans** (user: "đừng ghi mấy câu chung chung"): `keys` in stages.json replaces `headline`/`breast`. From 6 months every stage shows **milk per day (ml) · solid meals per day · ml per meal · texture**; before 6 months: per-feed ml / feeds per day / ml×kg rule / "no solids yet". Each value is cited; breastfed babies see breast-milk rows only (VN Bảng 8 ml/day applies to breast milk too). The "Coming up" card shows the next stage's numbers.
- Tests updated (27): every stage ≥ 6 months has the 4 key facts with ml; breastfed sees no formula rows.
- **v0.4.1:** "Mỗi ngày của bé" rendered as 3 flowing paragraphs (🍼 Sữa · 🥣 Ăn dặm · 💧 Gia vị & nước uống) with [n] markers and one numbered source list at the bottom, instead of one labelled sentence per row (user: "mỗi phần 1 câu, đọc rất khó chịu"). Mixed/unknown feeding: rows prefixed "Nếu bé bú mẹ: / Nếu bé bú sữa công thức:".

**Writing rules (from user feedback, v0.3–v0.4):**
1. Concrete numbers over slogans: every stage says how much milk per day, how many meals, how much per meal, what texture.
2. Natural, flowing paragraphs: never a list of one-sentence fragments, no "·"-joined phrases, no ALL CAPS.
3. Sources sit under the text as numbered references [n], not interleaved chips after every sentence.
4. Nothing unsourced: every sentence must be backed by a cited claim; soft "filler" phrases count too.

