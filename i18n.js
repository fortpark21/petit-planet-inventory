// English page: ?lang=en or the TH/EN button. Translates the rendered page (longest Thai phrase first) and item names from data.js.
// The app itself stays Thai-first; logic is untouched. shortcut: phrase table, not keyed strings; a new Thai UI string shows in Thai until added here.
(function () {
  const q = new URLSearchParams(location.search).get('lang');
  if (q) localStorage.setItem('ppi.lang', q);
  const lang = window.LANG = q || localStorage.getItem('ppi.lang') || 'th';
  document.addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('lang'); if (!b) return;
    b.textContent = lang === 'en' ? 'ไทย' : 'English';
    b.onclick = () => { localStorage.setItem('ppi.lang', lang === 'en' ? 'th' : 'en'); location.href = location.pathname; };
  });
  if (lang !== 'en') return;
  document.documentElement.lang = 'en';
  const P = {
    'จัดคลัง Petit Planet': 'Petit Planet Inventory', 'วางภาพคลังเพื่อเริ่ม': 'Paste inventory screenshots to start',
    'เลือกภาพ': 'Choose images', 'หาช่องใหม่': 'Find slots again', 'เพิ่มช่องเอง': 'Add slot by hand', 'สอนช่องที่ยังไม่รู้': 'Teach unknown slots',
    'วางภาพคลังที่นี่': 'Drop inventory screenshots here', 'หรือลากภาพหน้าคลังมาวาง (หลายภาพพร้อมกันได้)': 'or drag inventory screenshots here (several at once is fine)',
    'เครื่องมือหาช่อง ดาว และจำนวนเอง': 'The tool finds slots, stars and counts by itself',
    'ของทุกหมวดรวมไว้ใน "คลังของฉัน" ใช้คำนวณเมนูอาหาร': 'Everything goes into "My stock", used for the cooking plan',
    'ภาพนี้': 'This image', 'คลังของฉัน': 'My stock', 'สอนช่อง': 'Teach slot', 'ทำอาหาร': 'Cooking', 'ตั้งค่า': 'Settings',
    'ยังไม่รู้ชื่อ': 'Unknown name', 'ช่อง สอนต่อ': 'slots — teach next', 'คลิกเพื่อสอนชื่อ': 'click to teach the name',
    'ทั้งหมด': 'All', 'ขายได้': 'Sellable', 'ห้ามขายสด': 'never sell raw', 'ห้ามขายทุกดาว': 'never sell (any stars)', 'ห้ามขาย': 'Never sell', 'ต้องตรวจ': 'Check', 'ไอเทมอื่น': 'Other item',
    'แตะวงกลมหรือปุ่ม "เลือกภาพ" แล้วเลือกภาพหน้าคลัง (เลือกหลายภาพพร้อมกันได้)': 'Tap the circle or "Choose images", then pick inventory screenshots (several at once is fine)',
    'ผังปลูกผัก ↗': 'Farm planner ↗', 'ครัวในสวน ↗': 'Kitchen garden ↗', 'เปิดในแท็บใหม่': 'Opens in a new tab', 'เครื่องมืออื่น': 'Other tools',
    'แมลง 1★ เก็บไว้ทำปุ๋ยหรือขาย': 'Bug 1★: keep for compost or sell', 'สำหรับเควส (เก็บไว้ 2 ชิ้น)': 'For quests (keep 2)', 'ที่เหลือเก็บไว้ทำปุ๋ย': 'keep the rest for compost',
    'ขึ้นว่าสำหรับเควส (เก็บไว้ 2 ชิ้น) เสมอ ไม่ว่าเลือกแบบไหน': 'always show "For quests (keep 2)", whichever you pick', 'แมลงเควส': 'Quest bugs', 'แมลง 1★: ขายได้': 'Bug 1★: sell',
    'เก็บไว้ทำอาหาร': 'keep for cooking', 'เก็บไว้ทำปุ๋ย': 'keep for compost', 'เก็บไว้ก่อน': 'keep for now', 'ที่เหลือขาย/หมัก': 'sell or compost the rest', 'ที่เหลือขาย': 'sell the rest',
    'ขายเป็นอาหารแทน': 'sell as dishes instead', 'ไม่ใช้ทำอาหาร': 'not for cooking', 'ใช้ทำอาหารได้': 'may be cooked', 'ทำอาหารถ้าคุ้มสุด ไม่งั้นขาย': 'cook if worth more, else sell',
    'เอาไปทำอาหาร ได้มากกว่าขายสด': 'cook it, worth more than selling raw', 'มีพิษ ทำอาหารไม่ได้': 'Poisonous, cannot be cooked', 'ยังไม่มีกฎขายสำหรับ': 'No selling rule yet for ', 'แบบนี้': '',
    'ยังไม่มีกฎขาย': 'no selling rule yet', 'ไม่ขาย': 'do not sell', 'ขายหรือหมัก': 'sell or compost', 'อ่านดาวไม่ได้': 'Could not read stars', 'อ่านจำนวนไม่ได้': 'Could not read count', 'ยังไม่รู้ชื่อไอเทม': 'Item name unknown',
    'ไม่เกี่ยวข้อง (ข้าม)': 'not relevant (skipped)', 'ห้ามขาย/ทำอาหาร/หมัก': 'never sell / cook / compost',
    'สัตว์ทะเล': 'Sea creature', 'ปลาขาว': 'White fish', 'แมลงขาว': 'White bug', 'แมลงม่วง': 'Purple bug', 'แมลง': 'Bug', 'ปลา': 'Fish', 'ผีเสื้อ': 'butterfly', 'ด้วง': 'beetle', 'หิ่งห้อย': 'firefly',
    'สิ่งมีชีวิต': 'Creatures', 'พืชผล ผลไม้ ดอกไม้': 'Crops, fruit, flowers', 'อาหาร': 'Dishes', 'ยังไม่มี': 'none yet', 'รายการ': 'items', 'เห็นล่าสุด': 'last seen',
    'วางภาพทุกหน้าคลังรวมกันได้ ไม่ต้องแยกหมวด ภาพที่ซ้อนกันไม่นับซ้ำ ภาพใหม่อัปเดตเฉพาะไอเทมที่เห็น ของที่ไม่อยู่ในภาพคงจำนวนเดิมพร้อมเวลาที่เห็นล่าสุด':
      'Paste all inventory pages together, no need to sort by category. Overlapping shots are not counted twice. A new shot updates only the items it shows; others keep their count and last-seen time.',
    'ล้างคลัง เริ่มสแกนใหม่ทั้งหมด': 'Clear stock and rescan everything', 'ภาพที่วางรอบนี้ยังไม่รู้ชื่อหรือจำนวน': 'Slots in this batch with unknown name or count:',
    '(ไม่นับรวม) สอนในแท็บภาพนี้ หรือกด "ไอเทมอื่น" ถ้าไม่เกี่ยวข้อง': '(not counted). Teach them in "This image", or press "Other item" if not relevant.',
    'คลิกช่องบนภาพหรือในรายการเพื่อแก้หรือสอนชื่อ': 'Click a slot on the image or in the list to fix it or teach its name',
    'เลเวลทำอาหาร': 'Cooking level', 'สมมติว่ามีวัตถุดิบที่ไม่อยู่ในคลัง (นม ไข่ เนื้อ ฯลฯ)': 'Assume I have ingredients not in my stock (milk, eggs, meat…)',
    'คิดจากคลังของฉันทุกหมวด': 'Based on all of My stock', 'ของที่มีทั้งหมด': 'Everything I have:', 'ทำตามลำดับนี้': 'Cook in this order', 'เป้าหมาย': 'Goal',
    'เน้นเงิน': 'Money', 'เน้นพลัง': 'Energy',
    'หนึ่งขั้น = ปรุงหนึ่งรอบ (เกมทำได้ทีละ': 'One step = one cooking round (the game cooks up to', 'จาน) วัตถุดิบเรียงม่วง/ทองก่อน ขาวท้ายสุด': 'dishes at a time). Ingredients: purple/gold first, white last',
    'ปรุงรอบนั้นเสร็จแล้วติ๊ก "ทำแล้ว" ของจะถูกหักออกจากคลัง': 'after cooking a round tick "Done" and its ingredients leave your stock', 'เหลือทุกไอเทมไว้': 'keeps every item at', 'ชิ้นทำเควส': 'for quests',
    'เน้นพลัง: ทำเมนูที่ได้พลังมากที่สุดต่อโดที่เสียไป (โดที่เสีย = ราคาขายสดของวัตถุดิบ ของที่ห้ามขายสด = 0 โด)': 'Energy: dishes with the most Strength per Dough given up (Dough given up = raw price of the ingredients; never-sell items = 0)',
    'ทำจากบนลงล่าง พอพลังพอแล้วหยุดได้': 'cook top to bottom and stop when you have enough', 'พลัง = ค่า Strength ในฐานข้อมูล': 'energy = Strength value in the database',
    'เหลือทำอีก': 'Still to cook:', 'ได้พลังรวม': 'Total Strength', 'ได้มากกว่าขายวัตถุดิบสด': 'more than selling raw', 'เสียโดจากการไม่ขายวัตถุดิบสด': 'Dough given up by not selling raw:',
    'ราคาจาน = ราคาขายสดวัตถุดิบรวม × ความชำนาญ': 'dish price = sum of raw prices × mastery', 'ทำแล้ว': 'Done', 'ใส่จานละ': 'Per dish:', 'ชิ้น ใช้ของในรอบนี้ให้หมดพอดี': 'items; this round uses exactly these',
    'สะสม': 'total', 'พลัง': 'Strength', 'เสีย': 'gives up', 'รอบ': 'Round', 'จาน': 'dishes', 'ความชำนาญ': 'Mastery', 'ชำนาญ': 'Mastery',
    'ของที่เหลือหลังทำอาหารและขาย': 'What is left after cooking and selling', 'สูตรที่ปลดล็อกแล้ว': 'Unlocked recipes', 'ติ๊กให้อัตโนมัติตามเลเวล สูตร Secret ต้องติ๊กเอง': 'Ticked automatically by level; tick Secret recipes yourself',
    'ค้นหาสูตร': 'Search recipes', 'สูตรที่ข้าม': 'Skipped recipes:', 'สูตร (ข้อมูลไม่ครบหรือไม่ทราบราคา)': 'recipes (missing data or unknown price)', 'ไม่มีข้อมูลพลังในฐานข้อมูล': 'no Strength value in the database',
    'สูตรในฐานข้อมูลไม่สมบูรณ์': 'recipe data incomplete', 'ต้องใช้วัตถุดิบที่ไม่อยู่ในคลังของฉัน (ติ๊ก "สมมติว่ามีวัตถุดิบ..." เพื่อรวม)': 'needs ingredients not in My stock (tick "Assume I have ingredients…" to include)',
    'วางภาพคลังก่อน แล้วเมนูแนะนำจะขึ้นที่นี่': 'Paste inventory screenshots first; the plan appears here',
    'ยังไม่มีเมนูที่ทำได้ ลองติ๊กสูตรที่ปลดล็อกแล้ว วางภาพหมวดที่ยังไม่มี หรือติ๊ก "สมมติว่ามีวัตถุดิบ..."': 'No dish can be made yet. Tick unlocked recipes, paste missing categories, or tick "Assume I have ingredients…"',
    'เอาติ๊กออก = คืนวัตถุดิบเข้าคลัง': 'Untick = put the ingredients back', 'วางภาพคลังใหม่แล้ว ตัวเลขจากภาพใหม่จะใช้แทน': 'a newer screenshot replaces these numbers', 'เริ่มใหม่ (คืนวัตถุดิบทุกขั้น)': 'Start over (put everything back)', 'ขั้น': 'steps',
    'สำรองสิ่งที่สอนไว้': 'Back up what you taught', 'จำไอคอนไว้': 'Icons remembered:', 'ตัว เก็บไฟล์สำรองไว้เผื่อล้างเบราว์เซอร์หรือย้ายเครื่อง': '— keep a backup file in case you clear the browser or switch devices',
    'ส่งออกเป็นไฟล์': 'Export to file', 'นำเข้าไฟล์': 'Import file', 'กฎและการอ่านภาพ': 'Rules and image reading', 'แก้ค่าแบบละเอียด (JSON)': 'Advanced settings (JSON)', 'บันทึกค่า': 'Save', 'คืนค่าเริ่มต้น': 'Reset to defaults',
    'เช่น reserve = จำนวนที่เก็บสำรอง, noSellPurple = ชนิดพื้นม่วงที่ห้ามขาย, keep1Star = ชนิดที่ 1★ เก็บไม่ขาย': 'e.g. reserve = how many to keep, noSellPurple = purple kinds never sold, keep1Star = kinds kept at 1★',
    'ช่องที่': 'Slot', 'ชื่อไอเทม (พิมพ์ไทยหรืออังกฤษ แล้วเลือกจากรายการ)': 'Item name (type Thai or English, then pick from the list)', 'เช่น ปลากะตัก หรือ Anchovy': 'e.g. Anchovy',
    'ความหายาก': 'Background', 'ดาว': 'stars', 'จำนวน (ไม่มีเลขในช่อง = 1)': 'Count (no number in the slot = 1)', 'Radiant (ตัวสัตว์สีทอง ห้ามขาย)': 'Radiant (golden creature, never sell)',
    'บันทึกแล้วไปช่องถัดไปที่ยังไม่รู้': 'Save and go to the next unknown slot', 'ไอเทมอื่น (ข้ามทุกครั้ง)': 'Other item (always skip)', 'ลบช่องนี้': 'Delete this slot',
    'เช่น เศษไม้ วัสดุ เครื่องมือ: จำไอคอนนี้แล้วข้ามทุกครั้ง': 'e.g. wood, materials, tools: remember this icon and always skip it',
    'ขาว': 'White', 'ม่วง': 'Purple', 'ทอง': 'Gold', 'ฟ้า': 'Teal', 'เก็บ': 'Keep', 'ขาย': 'Sell', 'ภาพ': 'Image', 'ช่อง': 'slots', 'พบ': 'Found', 'กด': 'Press', 'จาก': 'of', 'ชิ้น': 'items', 'เพิ่ม': 'Add', 'โด': 'Dough',
    'คืนวัตถุดิบแล้ว': 'Ingredients put back', 'หักวัตถุดิบออกจากคลังแล้ว': 'Ingredients removed from stock', 'จำแล้ว ไอคอนนี้จะถูกข้ามทุกครั้ง': 'Remembered: this icon will always be skipped',
    'ช่องว่าง ข้ามไม่ได้': 'Empty slot, cannot skip', 'ทุกช่องรู้จักแล้ว': 'All slots are known', 'นำเข้าแล้ว': 'Imported', 'ลบช่องแล้ว': 'Slot deleted', 'ล้างคลังแล้ว วางภาพทั้งหมดได้เลย': 'Stock cleared, paste all screenshots',
    'เพิ่มช่องแล้ว': 'Slot added', 'ไฟล์นี้ไม่ใช่ไฟล์สำรองของเครื่องมือนี้': 'This is not a backup file from this tool', 'ไม่พบชื่อนี้ใน PetitPlanetDB เลือกจากรายการที่ขึ้นมา': 'Name not found in the database; pick from the list',
    'JSON ไม่ถูกต้อง': 'Invalid JSON', 'เปิดไฟล์': 'Opening file', 'เกิน 1 วัน': 'over 1 day ago', 'Radiant: ห้ามขาย': 'Radiant: never sell',
    'ไม่ทราบราคาวัตถุดิบ': 'unknown ingredient price', 'ไม่ทราบราคา จึงไม่นับ': 'No known price, not counted',
    'ใช้เมื่อสอนผิด แล้วอ่านภาพเพี้ยน ลบแล้วกู้ไม่ได้ (ส่งออกเป็นไฟล์ไว้ก่อนได้) ค่าที่แก้มือในภาพที่เปิดอยู่จะถูกล้างด้วย ของที่บันทึกใน "คลังของฉัน" จากครั้งก่อนไม่เปลี่ยน ต้องกด "ล้างคลัง" แล้ววางภาพใหม่': 'Use after a wrong lesson makes reading go off. Cannot be undone (export a backup first). Manual fixes on open images are cleared too. Entries saved in "My stock" earlier stay; clear the stock and paste again.',
    'ลืมสิ่งที่สอน': 'Forget what you taught', 'ลืมสีที่สอน': 'Forget colours', 'ลืมเลขที่สอน': 'Forget digits', 'ลืมไอคอนที่สอน': 'Forget icons', 'ลืมแล้ว': 'Forgotten',
    'ลืมสีทั้งหมดที่สอนไว้?': 'Forget all taught colours?', 'ลืมตัวเลขทั้งหมดที่สอนไว้?': 'Forget all taught digits?',
    'ลืมไอคอนทั้งหมดที่สอนไว้? เครื่องหมาย Radiant และ "ไอเทมอื่น" จะหายด้วย ต้องสอน Radiant ใหม่ก่อนขาย': 'Forget all taught icons? Radiant and "Other item" marks go too. Teach Radiant again before selling.',
    'ทอง: กดยืนยันดาวก่อน (อาจเป็น 3★)': 'Gold: confirm the stars first (could be 3★)',
    'เว็บแฟนเมด ไม่เกี่ยวข้องกับ HoYoverse': 'Fan-made, not affiliated with HoYoverse',
    'ม.ค.': 'Jan', 'ก.พ.': 'Feb', 'มี.ค.': 'Mar', 'เม.ย.': 'Apr', 'พ.ค.': 'May', 'มิ.ย.': 'Jun', 'ก.ค.': 'Jul', 'ส.ค.': 'Aug', 'ก.ย.': 'Sep', 'ต.ค.': 'Oct', 'พ.ย.': 'Nov', 'ธ.ค.': 'Dec'
  };
  let RX = null, M = null;
  const build = () => {
    M = Object.assign({}, P);
    for (const it of (window.DATA || {items: []}).items) if (it.th && /[฀-๿]/.test(it.th)) M[it.th] = it.n;
    for (const r of (window.DATA || {recipes: []}).recipes) if (r.th && /[฀-๿]/.test(r.th)) M[r.th] = r.d;
    const keys = Object.keys(M).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    RX = new RegExp(keys.join('|'), 'g');
  };
  const tr = s => {
    if (!/[฀-๿]/.test(s)) return s;
    if (!RX) build();
    return s.replace(RX, m => M[m]).replace(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (25\d\d)\b/g, (_, mo, y) => mo + " " + (+y - 543)); // พ.ศ. -> ค.ศ. only right after a month
  };
  window.T = tr; // for tests and canvas labels
  const SKIP = {SCRIPT: 1, STYLE: 1, TEXTAREA: 1};
  const run = root => {
    if (root.nodeType === 3) { if (!SKIP[root.parentNode && root.parentNode.nodeName]) { const v = tr(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; } return; }
    if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (!SKIP[n.parentNode.nodeName]) { const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
    for (const e of [root, ...root.querySelectorAll('[placeholder],[aria-label],[title]')])
      for (const a of ['placeholder', 'aria-label', 'title']) { const v = e.getAttribute && e.getAttribute(a); if (v) { const t = tr(v); if (t !== v) e.setAttribute(a, t); } }
  };
  document.addEventListener('DOMContentLoaded', () => {
    document.title = tr(document.title); run(document.body);
    new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') run(m.target); else m.addedNodes.forEach(run); } })
      .observe(document.body, {childList: true, subtree: true, characterData: true});
  });
})();
