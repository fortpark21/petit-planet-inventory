# Petit Planet – Inventory Helper / ตัวช่วยจัดคลัง

**Open:** https://fortpark21.github.io/petit-planet-inventory/ · English: https://fortpark21.github.io/petit-planet-inventory/?lang=en (or the English button)

> **Fan-made tool. Not affiliated with or endorsed by HoYoverse.** Game names, icons and data belong to HoYoverse.
> **เครื่องมือแฟนเมด ไม่เกี่ยวข้องกับ HoYoverse** ชื่อ รูปไอคอน และข้อมูลเกมเป็นของ HoYoverse

## English
Paste inventory screenshots (Ctrl+V or drag files). The page finds the slots, reads background colour, stars, counts and icons,
then suggests what to sell, keep or cook, and builds a cooking plan (money-focused or energy-focused, 5 dishes per round,
"done" ticks subtract the ingredients). It only reads screenshots and gives advice — it never touches the game.

**Privacy:** everything runs in your browser. Screenshots never leave your computer; data you teach it is saved only in your browser (localStorage). The page counts visits with [GoatCounter](https://www.goatcounter.com/) (no cookies): it sends only that the page was opened (page path, page title, referrer, screen width), never your screenshots or inventory.

## ภาษาไทย
วางภาพหน้าคลัง (Ctrl+V หรือลากไฟล์) โปรแกรมหาช่อง อ่านสีพื้น ดาว จำนวน และไอคอน แล้วแนะนำว่าอะไรขาย เก็บ หรือเอาไปทำอาหาร
พร้อมแผนทำอาหาร (เน้นเงิน หรือ เน้นพลัง ทำรอบละ 5 จาน ติ๊ก "ทำแล้ว" แล้วหักวัตถุดิบ) อ่านภาพและแนะนำอย่างเดียว ไม่กดอะไรในเกม

**ความเป็นส่วนตัว:** ทำงานในเบราว์เซอร์ของคุณทั้งหมด ภาพหน้าจอไม่ถูกส่งไปไหน สิ่งที่สอนโปรแกรมเก็บไว้ในเบราว์เซอร์ของคุณเท่านั้น หน้าเว็บนับคนเข้าด้วย GoatCounter (ไม่ใช้คุกกี้) ส่งแค่ว่ามีการเปิดหน้า (path หน้า ชื่อหน้า เว็บที่มาก่อน ความกว้างจอ) ไม่ส่งภาพหน้าจอหรือข้อมูลคลัง

## Data sources / ที่มาของข้อมูล
- Item icons in `images/`: downloaded from [gameta.gg](https://gameta.gg/petit-planet) (© HoYoverse) — รูปไอคอนจาก gameta.gg
- Item, price and recipe data (`data.js`): compiled from fan sites including gameta.gg, gamewith.ai, meowdb.com, games.gg, plus in-game checks
- Selling and cooking rules are the author's own play style (edit them in the Settings tab / `config.js`)

## Files / ไฟล์
- `RULES.md` every sell/keep/cook rule in plain words (กฎกลาง) · `SPEC.md` one-page spec · `i18n.js` English page
- `index.html` the app · `core.js` logic · `config.js` rules · `data.js` item data · `icons.js` icon signatures · `digits.js` number templates
- Developer scripts (`build_*.js`, `build_data.py`, `fetch_images.js`, `measure_icons.js`) expect a local `../PetitPlanetDB` database
- `node test.js` needs the author's sample screenshots, which are not published
- `node test_rules.js` and `node test_i18n.js` need no screenshots (sell/keep rules, English phrases)
