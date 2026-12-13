// ไฟล์ตั้งค่าเดียว: กฎ + ค่าการอ่านภาพ. แก้ในหน้า "ตั้งค่า" ได้ (เก็บทับใน localStorage) หรือแก้ไฟล์นี้
window.CONFIG = {
  reserve: 2,
  // ของมีพิษ: เกมไม่ให้ทำอาหาร (บอสเห็นในเกม + gamewith) -> ขายได้ เก็บ reserve ทุกสีพื้น/ดาว
  noCook: ["Red Egg Crab"],
  batch: 5,                        // เกมปรุงได้ทีละ 5 จาน (หนึ่งขั้นในแผน = หนึ่งรอบปรุง)
  keepMin: 2,                      // เหลือทุกไอเทม (ต่อชื่อ) อย่างน้อยเท่านี้ไว้ทำเควสวันถัดไป ทั้งตอนขายและทำอาหาร
  // ราคาจาน = ผลรวมราคาขายสดวัตถุดิบ × ตัวคูณความชำนาญ (ฟิตจากยอดขายจริง 8 ครั้ง; ชำนาญ 1 = เดา ยังไม่ได้ทดสอบ)
  starValue: {1: 1, 2: 1.1, 3: 1.3}, // ราคาขายสดตามดาว เทียบ 1★ (2★ จากจุดเดียว, 3★ จากหอก 60 -> 78)
  mastery: {1: 1, 2: 1.10, 3: 1.15}, defaultMastery: 3,               // เก็บสำรองพื้นฐาน (ชิ้น)
  keep1Star: ["bug"],             // 1★ ชนิดนี้เก็บไว้ทำปุ๋ย ไม่ขาย ไม่ทำอาหาร ทุกสีพื้น
  // แมลง 1★ ผู้เล่นเลือกเองในหน้า "ตั้งค่า": "compost" = เก็บไว้ทำปุ๋ยทั้งหมด (ค่าเริ่มต้น), "sell" = ขายได้ตามกฎแมลงปกติ (ยังเหลือ keepMin ไว้ทำเควส)
  bugMode: "compost",
  // แมลงเควส: ขึ้นว่า "สำหรับเควส (เก็บไว้ 2 ชิ้น)" และเก็บไว้ reserve ชิ้นเสมอ ไม่ว่าเลือกเก็บหรือขาย (ชื่ออังกฤษตาม data.js)
  questBugs: ["Silk Moth", "Ground Beetle", "Kabuto Beetle", "Honey Bee", "Firefly", "Green Tortoise Beetle"],
  noSellWhite1Star: ["fish"],
  noSellWhite12Star: ["shore"],   // พื้นขาว 1-2★ ปู กุ้ง หอย เม่น ฯลฯ ห้ามขายสด เก็บไว้ทำอาหาร (ขายเป็นอาหารแทน)      // พื้นขาว 1★ ชนิดนี้ห้ามขาย เก็บไว้ทำอาหาร
  noSellPurple: ["fish", "shore"], // พื้นม่วง ปลา/สัตว์ทะเล (ปู หอย กุ้ง เม่น ฯลฯ) ห้ามขายทุกดาว แต่ใช้ทำอาหารได้
  keepWhiteBugs: ["butterfly", "swallowtail", "beetle", "chafer", "firefly", "ผีเสื้อ", "ด้วง", "หิ่งห้อย"], // แมลงขาว 2★ ที่เก็บสำรอง (ชื่อมีคำนี้)
  // วัตถุดิบในสูตร -> ไอเทมในคลัง (ชื่อตรงตัว เช่น Carrot/Apple จับเองอัตโนมัติ; ที่ไม่เจอ = วัตถุดิบอื่น เช่น Milk/Egg/Meat). ข้อสันนิษฐาน แก้ได้
  ingredientMap: {
    // ปลากระเบน (ชื่อมีคำว่า Ray, Stingray, Whipray) ใส่ช่อง "ปลา" ไม่ได้: บอสลองในเกม ซุปปลาตามฤดูกาลรับปลากระเบนแดงไม่ได้
    "Fish": {k: ["fish"], notName: ["Ray", "Stingray", "Whipray"]},
    "Freshwater Fish": {k: ["fish"], notSub: ["Coastal Waters"], notName: ["Ray", "Stingray", "Whipray"]},
    "Saltwater Fish": {k: ["fish"], sub: ["Coastal Waters"], notName: ["Ray", "Stingray", "Whipray"]},
    "Seafood": {k: ["shore"]}, // สัตว์ชายฝั่งเท่านั้น: บอสลองในเกม สตูว์ซีฟู้ดอบใส่ปลาไม่ได้
    "Shellfish": {k: ["shore"], sub: ["Shells"]},
    "Shrimp": {k: ["shore"], sub: ["Shrimp"]},
    "Crab": {k: ["shore"], sub: ["Crab"]},
    "Lobster": {k: ["shore"], sub: ["Lobster"]},
    "Sea Urchin": {k: ["shore"], sub: ["Urchins and stars"]},
    "Fruit": {k: ["crop", "fruit"], sub: ["Fruit"]},
    "Vegetable": {k: ["crop", "fruit"], sub: ["Vegetable"]},
    "Grain": {k: ["crop"], sub: ["Grain"]},
    "Mushroom": {k: ["mushroom"]},
    "Flower": {k: ["flower"]},
    "Fruit or Flower": {any: [{k: ["crop", "fruit"], sub: ["Fruit"]}, {k: ["flower"]}]}
  },
  // "(Rare or better)" ฯลฯ -> ความหายากขั้นต่ำของสัตว์ (ข้อสันนิษฐาน)
  quality: {"Rare or better": 1, "Stellar or better": 2, "Rare": 1},
  rarityOrder: ["white", "purple", "gold"],
  // หมวดสำหรับจัดกลุ่มในหน้าคลังของฉัน (แสดงผลเท่านั้น)
  groups: {creature: {th: "สิ่งมีชีวิต", k: ["fish", "bug", "shore"]}, plant: {th: "พืชผล ผลไม้ ดอกไม้", k: ["crop", "fruit", "mushroom", "flower"]}, dish: {th: "อาหาร", k: ["dish"]}},
  vision: {
    // หาวงกลมอัตโนมัติ: พิกเซลที่ต่างจากพื้นหน้าคลัง > bgDist, กลมพอ (round), ขนาดใกล้มัธยฐาน (sizeTol)
    detect: {pageBg: null /* null = หาเอง หรือใส่ [r,g,b] */, bgDist: 30, erode: 2, minR: 10, maxRFrac: 0.5, round: 0.85, sizeTol: 0.35},
    rarityRef: {white: [[203,203,198]], purple: [[159,133,165]], gold: [[211,166,60]], teal: [[132,181,187]]}, // สีพื้นอ้างอิง (teal = พื้นฟ้าของพืช/อาหาร ยังไม่รู้ความหมาย นับเท่าขาวตอนทำอาหาร) (เรียนเพิ่มได้จากการแก้ช่อง)
    emptyDist: 25,                      // สีพื้นวงกลมใกล้สีพื้นหลังคลังเท่านี้ = ช่องว่าง
    sparkle: {color: [255,254,214], tol: 22, rMin: 0.7, rMax: 1.3, rCenter: 0.88, minArea: 4}, // ✦ สีครีม บนขอบวงมุมซ้ายบน (ระยะจากศูนย์กลาง rMin..rMax ×R)
    count: {darkLum: 110, haloLum: 180, haloRingDist: 20, halo: 0.4, minH: 0.2, minFill: 0.3, maxDigitDist: 0.25}, // เลขมุมขวาล่าง: พิกเซลมืดกว่า darkLum
    web: {ks: [1.35, 1.55, 1.75, 1.95], maxDist: 60, minMargin: 12, minRatio: 0.25}, // ไอคอนเว็บ: ขนาดตัวไอเทม = k×R (หลายขนาด), ระยะยอมรับ, ต้องห่างอันดับสอง >= minMargin และ >= minRatio×ระยะ (ภาพจริง 10 ภาพ: ถูก 91% ผิด 0, ไอเทมอื่นถูกเดาชื่อ 1/259)
    sig: {bgDist: 45, maxDist: 35}      // ลายนิ้วมือไอคอน: ตัดสีพื้น / ระยะยอมรับ
  }
};
