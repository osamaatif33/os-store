// Seed data for "OS Store", a fictional everyday-carry and desk shop. Prices in EGP.
const slug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const P = (category, name, brand, price, description, _emoji, _hue, stock, colors = [], extra = {}) =>
  ({ category, name, brand, price, description, image: `/img/${slug(name)}.jpg`, stock, colors, ...extra });

module.exports.products = [
  P('Bags', 'Cairo Daypack 18L', 'OS Basics', 1290, 'Water-resistant 18L backpack with a padded 15-inch laptop sleeve and hidden back pocket.', '🎒', 20, 24, ['Black', 'Olive', 'Sand'], { featured: true, compareAt: 1490 }),
  P('Bags', 'Canvas Tote', 'OS Basics', 390, 'Heavy cotton canvas tote with an inside zip pocket. Holds 12 kg.', '👜', 35, 60, ['Natural', 'Black']),
  P('Bags', 'Minimal Sling', 'Nomad', 650, 'Compact crossbody sling for phone, keys and a wallet.', '👝', 280, 31, ['Black', 'Rust']),
  P('Tech', 'GaN Charger 65W', 'Voltix', 890, 'Three-port 65W fast charger. Charges a laptop and phone at the same time.', '🔌', 200, 42, ['White', 'Black'], { featured: true }),
  P('Tech', 'Braided USB-C Cable 2m', 'Voltix', 190, '100W USB-C cable, braided nylon, tested for 10,000 bends.', '🧵', 195, 120, ['Black', 'Grey']),
  P('Tech', 'Wireless Earbuds Air', 'Sonique', 1490, 'Bluetooth 5.3 earbuds with active noise cancelling and 28 hours of battery with the case.', '🎧', 260, 5, ['White', 'Black'], { featured: true, compareAt: 1790 }),
  P('Tech', 'Power Bank 20,000 mAh', 'Voltix', 1150, '20,000 mAh with 45W output and a digital percentage display.', '🔋', 130, 18),
  P('Tech', 'Aluminium Laptop Stand', 'Deskly', 540, 'Folding stand that raises your laptop to eye level. Packs flat.', '💻', 215, 27, ['Silver', 'Space Grey']),
  P('Tech', 'Bluetooth Speaker Mini', 'Sonique', 780, 'Pocket speaker, IPX6 water resistant, 12 hour battery.', '🔊', 15, 0, ['Black', 'Blue']),
  P('Desk', 'Oak Desk Mat', 'Deskly', 620, 'Felt and cork desk mat, 80 x 40 cm, non-slip back.', '🟫', 30, 33, ['Grey', 'Walnut']),
  P('Desk', 'LED Desk Lamp', 'Deskly', 950, 'Dimmable lamp with three colour temperatures and a USB charging port.', '💡', 48, 14, ['White', 'Black'], { featured: true }),
  P('Desk', 'Mechanical Keyboard 75%', 'Keyra', 2450, 'Hot-swappable 75% keyboard with tactile switches and PBT keycaps.', '⌨️', 270, 8, ['Cream', 'Slate'], { compareAt: 2790 }),
  P('Desk', 'Gel Pen Pack (10)', 'Paperly', 130, '0.5 mm black gel pens, fast drying, smooth.', '🖊️', 230, 150),
  P('Home', 'Ceramic Mug 350 ml', 'Hayati', 210, 'Hand-glazed stoneware mug, dishwasher safe.', '☕', 20, 55, ['White', 'Terracotta', 'Sage']),
  P('Home', 'Insulated Bottle 750 ml', 'Hayati', 560, 'Keeps drinks cold for 24 hours or hot for 12. Leak-proof lid.', '🧴', 175, 38, ['Steel', 'Black', 'Teal'], { featured: true }),
  P('Home', 'Soy Candle Jasmine', 'Hayati', 320, 'Hand-poured soy wax candle, 40 hour burn time.', '🕯️', 50, 22),
  P('Home', 'Linen Throw Blanket', 'Hayati', 1150, 'Washed linen throw, 130 x 170 cm, gets softer with every wash.', '🛋️', 38, 11, ['Oat', 'Charcoal']),
  P('Home', 'Pour-Over Coffee Set', 'Hayati', 780, 'Glass pour-over brewer with a reusable filter. Makes up to 600 ml.', 'x', 0, 12, [], { featured: true }),
  P('Home', 'French Press 600 ml', 'Hayati', 690, 'Borosilicate glass press with a stainless steel filter.', '🫖', 28, 16),
  P('Fitness', 'Yoga Mat 6 mm', 'Flexa', 680, 'Non-slip TPE mat with alignment lines and a carry strap.', '🧘', 160, 20, ['Purple', 'Teal']),
  P('Fitness', 'Shaker Bottle 700 ml', 'Flexa', 190, 'Leak-proof shaker with a whisk ball and measurement marks.', '🥤', 100, 66, ['Black', 'Blue']),
];
