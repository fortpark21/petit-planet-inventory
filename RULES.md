# กฎกลาง / Central rules

ไฟล์นี้คือกฎทั้งหมดที่โปรแกรมใช้ เขียนให้คนอ่าน ส่วนตัวเลขที่โปรแกรมใช้จริงอยู่ใน `config.js` และลำดับการเช็กอยู่ในฟังก์ชัน `rule()` ใน `core.js`
ถ้าแก้กฎ ให้แก้ทั้งไฟล์นี้ `config.js` และเทสต์ใน `test.js` ไปพร้อมกัน

This file lists every rule the tool uses, in plain words. The numbers live in `config.js`; the check order is `rule()` in `core.js`.
Change all three (this file, `config.js`, `test.js`) together.

## 1. ขาย / เก็บ / ทำอาหาร (เช็กจากบนลงล่าง ข้อแรกที่ตรงชนะ) — Sell / keep / cook (first match wins)

| # | เงื่อนไข / Condition | ผล / Result |
|---|---|---|
| 1 | Radiant (ติ๊กเองรายชนิด) | ห้ามขาย ห้ามทำอาหาร ห้ามหมัก / never sell, cook or compost |
| 2 | อาหาร (dish) | เก็บไว้ (ยังไม่มีกฎขาย) / keep (no selling rule yet) |
| 3 | พืชผล ผลไม้ เห็ด ดอกไม้ | เก็บไว้ทำอาหาร / keep for cooking |
| 4 | สัตว์พื้นทองที่โปรแกรมอ่านได้ต่ำกว่า 3★ หรืออ่านไม่ได้ และยังไม่ได้กดยืนยันดาว | ต้องตรวจ ห้ามขึ้นว่าขายได้ / gold creature read below 3★, stars not confirmed by you: check, never shown as sellable |
| 5 | ของมีพิษ `noCook` (ตอนนี้: ปูใบ้หลังเต่าแดง Red Egg Crab) | ทำอาหารไม่ได้ ขายได้ เก็บ 2 / can't be cooked; sell all but 2 |
| 6 | แมลง 1★ ทุกสีพื้น (เลือกได้ในหน้าตั้งค่า: `bugMode`) | **เก็บไว้ทำปุ๋ย** (ค่าเริ่มต้น): เก็บหมด ไม่ขาย ไม่ทำอาหาร · **ขายได้**: ข้ามข้อนี้ ไปใช้กฎแมลงข้อถัดไปตามสีพื้น / keep for compost (default) or sell: follow the normal bug rules below |
| 7 | พื้นทอง 3★ | เอาไปทำอาหาร ห้ามขายสด / cook, never sell raw |
| 8 | พื้นทอง 1–2★ (กดยืนยันดาวแล้ว) | เก็บ 2 ที่เหลือขาย / sell all but 2 |
| 9 | อ่านดาวไม่ได้ (สีอื่น) | ไม่รู้ ให้คนดู / unknown, check by hand |
| 10 | แมลงพื้นม่วง | เก็บ 2 ที่เหลือขาย / sell all but 2 |
| 11 | ปลา/สัตว์ทะเล พื้นม่วง ทุกดาว | ห้ามขาย ใช้ทำอาหารได้ / never sell, may cook |
| 12 | ปลาพื้นขาว 1★ | ห้ามขาย เก็บไว้ทำอาหาร / never sell, cook |
| 13 | สัตว์ทะเลพื้นขาว 1–2★ (ปู กุ้ง หอย เม่น) | ห้ามขายสด ทำอาหารแล้วขายเป็นอาหาร / never sell raw, cook |
| 14 | ทุกอย่าง 3★ (ที่เหลือ) | ทำอาหาร ได้มากกว่าขายสด / cook |
| 15 | แมลงพื้นขาว 2★ | ขายหรือหมัก; ผีเสื้อ ด้วง หิ่งห้อย เก็บ 2 / sell or compost; keep 2 butterflies, beetles, fireflies |
| 16 | ปลาพื้นขาว 2★ | ทำอาหารถ้าคุ้มกว่า ไม่งั้นขาย / cook if worth more, else sell |
| 17 | อื่น ๆ | เก็บไว้ก่อน / keep for now |

**แมลงเควส / Quest bugs** (`questBugs`): ผีเสื้อไหม Silk Moth, ด้วงดิน Ground Beetle, ด้วงกว่าง Kabuto Beetle, ผึ้ง Honey Bee, หิ่งห้อย Firefly, ด้วงเต่าเขียว Green Tortoise Beetle
ขึ้นว่า **"สำหรับเควส (เก็บไว้ 2 ชิ้น)"** ทุกครั้งที่กฎให้เก็บไว้ทำปุ๋ยหรือให้ขาย และเก็บไว้อย่างน้อย 2 ชิ้นเสมอ ไม่ว่าเลือกเก็บหรือขาย (Radiant, ทองรอยืนยันดาว, 3★ ใช้กฎเดิม)
Shown as "For quests (keep 2)" and always keep 2, whichever 1★ bug option is picked.

**เก็บขั้นต่ำ / Always keep:** ทุกไอเทมเหลืออย่างน้อย **2 ชิ้นต่อ ชื่อ + สีพื้น + ดาว** (ทั้งตอนขายและทำอาหาร) ไว้ทำเควส
Every item keeps at least **2 per name + background + stars** (selling and cooking), for quests.

## 2. ราคา / Prices
- ราคาขายสด = ราคาฐาน × ดาว (1★ ×1, 2★ ×1.1, 3★ ×1.3) — raw price = base × star factor
- ราคาจาน = ผลรวมราคาขายสดของวัตถุดิบ × ความชำนาญ (1 ×1, 2 ×1.10, 3 ×1.15) — dish price = sum of ingredient raw prices × mastery
  (ฟิตจากยอดขายจริง 8 ครั้ง; ชำนาญ 1 ยังไม่ได้ทดสอบ) — fitted to 8 real sales; mastery 1 untested
- ไม่รู้ราคา = ไม่เดา (ไม่นับ) — unknown price is never guessed
- ผลไม้ เห็ด พริกที่ไม่มีราคา ใช้ในแผนได้ โดยไม่นับทั้งในราคาจานและต้นทุน; เน้นเงินจะข้ามจานที่คิดเงินไม่ได้เลยและแจ้งเหตุผล — unpriced fruit, mushrooms and chili can be planned but count as neither price nor cost; Money mode skips dishes with no known value and says why

## 3. วัตถุดิบในสูตร / Recipe ingredients
- "ปลา" ไม่รับปลากระเบน (Ray / Stingray / Whipray) — rays don't count as Fish (tested in game)
- "Seafood" = สัตว์ชายฝั่งเท่านั้น ไม่รวมปลา — Seafood means shore creatures only
- "(Rare or better)" = พื้นม่วงขึ้นไป, "(Stellar or better)" = พื้นทอง

## 4. แผนทำอาหาร / Cooking plan
- **เน้นเงิน / Money:** เลือกจานที่ได้เงินมากกว่าขายวัตถุดิบสดมากที่สุดทีละจาน — pick the dish with the biggest gain over selling raw
- **เน้นพลัง / Energy:** เลือกจานที่ได้พลัง (Strength) มากที่สุดต่อโดที่เสียไป ของห้ามขาย = ต้นทุน 0 — most Strength per Dough given up; no-sell items cost 0
- ต้นทุนวัตถุดิบ = ราคาขายสดที่เสียไป — ingredient cost = raw price you give up
- หนึ่งขั้น = ปรุงหนึ่งรอบ ไม่เกิน 5 จาน วัตถุดิบเรียงม่วง/ทองก่อน ขาวท้ายสุด — one step = one cooking round, max 5 dishes
- ติ๊ก "ทำแล้ว" = หักวัตถุดิบรอบนั้นออกจากคลัง (ภาพคลังที่ใหม่กว่าการติ๊กใช้ตัวเลขจากภาพแทน) — "done" subtracts that round's ingredients
