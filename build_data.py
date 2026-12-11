# อ่าน PetitPlanetDB/csv + images/images.csv (อ่านอย่างเดียว) -> data.js ; รันซ้ำเมื่อ DB เปลี่ยน
# items: k = fish|bug|shore|crop|fruit|mushroom|flower|dish, f = ไฟล์ภาพใน PetitPlanetDB/images (ถ้ามี)
import csv, json, re, os
HERE = os.path.dirname(os.path.abspath(__file__))
DB = os.path.join(HERE, '..', 'PetitPlanetDB')
rd = lambda n: list(csv.DictReader(open(os.path.join(DB, 'csv', n + '.csv'), encoding='utf-8')))
num = lambda s: int(float(s)) if s not in ('', None) else None
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower().replace("'", '')).strip('-')
IMG = {(r['category'], r['file']): r for r in csv.DictReader(open(os.path.join(DB, 'images', 'images.csv'), encoding='utf-8-sig'))}
has = lambda f: f if any(k[1] == f for k in IMG) else None
I = []
for x in rd('fish'):  I.append(dict(n=x['name'], th=x['name_th'], k='fish', sub=x['region'], p=num(x['sell_price']), f=has(f"fish/{x['gameta_slug']}.png")))
for x in rd('bugs'):  I.append(dict(n=x['name'], th=x['name_th'], k='bug', sub=x['where'], p=num(x['sells_for_dough']), f=has(f"bug/{x['gameta_slug']}.png")))
for x in rd('shore_dwellers'): I.append(dict(n=x['name'], th=x['name_th'], k='shore', sub=x['type'], p=num(x['sells_for_dough']), f=has(f"shore/{x['gameta_slug']}.png")))
for x in rd('crops'):  # ราคา = คุณภาพ Normal
    try: p = json.loads(x['sell_price_by_quality']).get('Normal')
    except Exception: p = None
    I.append(dict(n=x['name'], th=x['name_th'] or x['name'], k='crop', sub=x['category'], p=p, f=has(f"crop/{slug(x['name'])}.png")))
# ผลจากต้นไม้/ของเก็บได้: ชื่ออังกฤษตามที่สูตรอาหารใช้ (ราคาไม่มีใน DB = ไม่ทราบ)
TREE = {'apple-tree': ('Apple', 'fruit', 'Fruit'), 'plum-tree': ('Plum', 'fruit', 'Fruit'), 'mango-tree': ('Mango', 'fruit', 'Fruit'),
        'avocado-tree': ('Avocado', 'fruit', 'Fruit'), 'cactus': ('Cactus Fruit', 'fruit', 'Fruit'), 'bamboo': ('Bamboo Shoot', 'fruit', 'Vegetable'),
        'shiitake-mushroom': ('Shiitake Mushroom', 'mushroom', 'Mushroom'), 'enoki-mushroom': ('Enoki Mushroom', 'mushroom', 'Mushroom'),
        'oyster-mushroom': ('Oyster Mushroom', 'mushroom', 'Mushroom')}
for x in rd('trees'):
    if x['slug'] in TREE:
        n, k, sub = TREE[x['slug']]; th = json.loads(x['fruit_or_wood_drops'] or '[]')
        th = x['name_th'] if k == 'mushroom' else (th[0] if th else n)
        I.append(dict(n=n, th=th, k=k, sub=sub, p=None, f=has(f"{k}/{x['slug']}.png")))
for x in rd('flowers_th'):  # listed_value = ราคาขาย (ตรงกับ flowers.csv)
    I.append(dict(n=x['name_th'], th=x['name_th'], k='flower', sub=x['species'], p=num(x['listed_value']), f=has(f"flower/{x['name_th']}.png")))
R = []
dish_img = {r['name_th']: f for (c, f), r in IMG.items() if c == 'dish'}
for x in rd('recipes'):
    try: ing = [(i['name'], i['quantity']) for i in json.loads(x['ingredients'])]
    except Exception: ing = []
    m = re.search(r'Chef Lv\.?\s*(\d+)', x['unlock'])
    R.append(dict(d=x['dish'], th=x['name_th'], ing=ing, p=num(x['sell_price_dough']),
                  lv=int(m.group(1)) if m else None, unlock=x['unlock'], conflict=x['conflict'],
                  e=int(e.group(1)) if (e := re.search(r'Strength \+(\d+)', x['buff_or_effect'] or '')) else num(x.get('strength'))))  # พลัง: buff_or_effect ก่อน ไม่มีตัวเลขค่อยใช้คอลัมน์ strength (เพิ่ม 2026-12-12) ไม่มีเลย = None
    f = has(f"dish/{slug(x['dish'])}.png") or next((v for t, v in dish_img.items() if t and x['name_th'].endswith(t)), None)
    I.append(dict(n=x['dish'], th=x['name_th'] or x['dish'], k='dish', sub=x['gameta_category'], p=num(x['sell_price_dough']), f=f))
names = [i['n'] for i in I]
assert len(names) == len(set(names)), [n for n in names if names.count(n) > 1]
open(os.path.join(HERE, 'data.js'), 'w', encoding='utf-8').write(
    'window.DATA=' + json.dumps(dict(items=I, recipes=R), ensure_ascii=False) + ';')
from collections import Counter
print(len(I), 'items', dict(Counter(i['k'] for i in I)), '| มีภาพ', dict(Counter(i['k'] for i in I if i['f'])), '|', len(R), 'recipes')
