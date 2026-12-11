# Spec (1 page) — Petit Planet Inventory Helper

**Problem.** Petit Planet inventories hold hundreds of creatures in 3 background colours × 3 star levels. Deciding what to sell, keep for quests, compost or cook — and in which cooking rounds — takes long and is easy to get wrong.

**Users.** Petit Planet players on PC/phone who can take inventory screenshots. Thai first, English second.

**What it does**
1. Paste or drop inventory screenshots (several pages at once).
2. Finds every circle slot; reads background colour, stars, count, and the item (icon match against 602 game icons, or names the player taught).
3. Applies the rules in `RULES.md` → each slot gets: sell N / keep / never sell / unknown.
4. Builds "My stock" across screenshots (newer shot of an item replaces the older count).
5. Cooking plan from the whole stock: money-focused or energy-focused, split into rounds of ≤5 dishes, ingredients shown as icons (purple/gold first, white last). Ticking "done" subtracts the round's ingredients.

**Non-goals.** Never presses anything in the game (not a bot). No accounts, no server, no AI calls. Never guesses a price.

**Privacy.** Runs fully in the browser. Screenshots and taught names stay in the browser (localStorage). Nothing is uploaded.

**Data.** `data.js` is built from the PetitPlanetDB (fan-collected; prices, recipes, Strength) by `build_data.py`. Icons in `images/` are from gameta.gg (© HoYoverse).

**Quality bar**
- `node test.js` passes (real screenshots with known answers; not published).
- Item names: 0 wrong guesses on the test set (unknown is fine, wrong is not).
- Dish price formula matches 8 real in-game sales within ±1 Dough.
- Every item keeps ≥2 per name+background+stars after any plan and after ticking every round.

**Open questions.** Prices for 59 dishes and flower seasons are unknown in the DB; mastery 1 multiplier untested; does Strength change with stars/mastery?
