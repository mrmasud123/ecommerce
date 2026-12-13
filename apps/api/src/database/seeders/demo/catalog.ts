// Demo catalogue: the sample products the storefront was designed with.
// Loaded by the "demo" seeder (npm run db:seed --workspace=api -- demo). Prices in BDT.
// `section` says which home page row a product is meant for; the seeder turns it into
// real data (featured flag, sales and view counts, creation order). Photos aren't included:
// the storefront shows a category placeholder until one is uploaded in the admin panel.

export type DemoSection =
  'featured' | 'best-sellers' | 'trending' | 'new-arrivals' | 'special-offers';

export type DemoCategory = {
  slug: string;
  name: string;
  description: string;
  icon: string;
};

export type DemoProduct = {
  name: string;
  category: string; // a DemoCategory slug
  section: DemoSection;
  price: number;
  oldPrice?: number;
  stock: number;
  description: string;
  highlights: string[];
};

export const demoCategories: DemoCategory[] = [
  {
    slug: 'home-kitchen',
    name: 'Home & Kitchen',
    description: 'Cookware, storage and kitchen tools',
    icon: 'cooking-pot',
  },
  {
    slug: 'smart-gadgets',
    name: 'Smart Gadgets',
    description: 'Audio, wearables and smart home',
    icon: 'smartphone',
  },
  {
    slug: 'home-lifestyle',
    name: 'Home & Lifestyle',
    description: 'Decor, lighting and organisation',
    icon: 'sofa',
  },
  {
    slug: 'fashion-accessories',
    name: 'Fashion & Accessories',
    description: 'Bags, watches and everyday style',
    icon: 'shirt',
  },
  {
    slug: 'personal-care',
    name: 'Personal Care',
    description: 'Grooming and beauty devices',
    icon: 'sparkles',
  },
  {
    slug: 'gift-utility',
    name: 'Gift & Utility',
    description: 'Thoughtful gifts and handy tools',
    icon: 'gift',
  },
];

export const demoProducts: DemoProduct[] = [
  {
    name: 'Stainless Steel Electric Kettle 1.8L',
    category: 'home-kitchen',
    section: 'featured',
    price: 1290,
    oldPrice: 1650,
    stock: 24,
    description:
      'Boils water in minutes with automatic shut-off and boil-dry protection. A cordless base makes pouring easy.',
    highlights: [
      '1.8 litre capacity',
      'Auto shut-off and boil-dry protection',
      '360° cordless base',
    ],
  },
  {
    name: 'Non-Stick Frying Pan 26cm',
    category: 'home-kitchen',
    section: 'best-sellers',
    price: 1150,
    oldPrice: 1450,
    stock: 18,
    description:
      'Granite-coated pan that needs very little oil and cleans in seconds. Works on gas and electric stoves.',
    highlights: [
      '26 cm cooking surface',
      'Granite non-stick coating',
      'Heat-resistant handle',
    ],
  },
  {
    name: 'Manual Vegetable Chopper',
    category: 'home-kitchen',
    section: 'special-offers',
    price: 690,
    oldPrice: 950,
    stock: 40,
    description:
      'Chop onions, garlic and vegetables in seconds with a simple pull cord. No electricity needed.',
    highlights: [
      'Sharp stainless steel blades',
      'Pull-cord operation',
      'Easy to clean',
    ],
  },
  {
    name: '3-Tier Stainless Steel Lunch Box',
    category: 'home-kitchen',
    section: 'trending',
    price: 850,
    stock: 30,
    description:
      'Leak-resistant lunch box with three separate containers for rice, curry and side dishes.',
    highlights: [
      'Three stackable containers',
      'Food-grade stainless steel',
      'Locking clips',
    ],
  },
  {
    name: 'Silicone Spatula Set (5 pcs)',
    category: 'home-kitchen',
    section: 'new-arrivals',
    price: 450,
    oldPrice: 600,
    stock: 55,
    description:
      "Heat-resistant silicone spatulas that won't scratch non-stick pans.",
    highlights: [
      'Set of 5 sizes',
      'Heat-resistant up to 230°C',
      'Safe for non-stick cookware',
    ],
  },
  {
    name: 'Airtight Food Storage Containers (6 pcs)',
    category: 'home-kitchen',
    section: 'featured',
    price: 990,
    oldPrice: 1290,
    stock: 22,
    description:
      'Keep rice, lentils, spices and snacks fresh with airtight, stackable containers.',
    highlights: [
      '6 containers in 3 sizes',
      'Airtight locking lids',
      'Clear body to see contents',
    ],
  },
  {
    name: 'True Wireless Earbuds with Charging Case',
    category: 'smart-gadgets',
    section: 'best-sellers',
    price: 1890,
    oldPrice: 2490,
    stock: 35,
    description:
      'Clear sound, touch controls and up to 20 hours of playback with the charging case.',
    highlights: ['Bluetooth 5.3', 'Up to 20 hours with case', 'Touch controls'],
  },
  {
    name: 'Smart Watch with Fitness Tracking',
    category: 'smart-gadgets',
    section: 'featured',
    price: 2450,
    oldPrice: 3200,
    stock: 20,
    description:
      'Track steps, heart rate and sleep, and get call and message notifications on your wrist.',
    highlights: [
      '1.8" touch display',
      'Heart rate and sleep tracking',
      '7-day battery life',
    ],
  },
  {
    name: '10000mAh Slim Power Bank',
    category: 'smart-gadgets',
    section: 'trending',
    price: 1350,
    oldPrice: 1700,
    stock: 0,
    description:
      'Pocket-size power bank with fast charging for phones and earbuds.',
    highlights: ['10000mAh capacity', 'Fast charging output', 'Dual USB ports'],
  },
  {
    name: 'Portable Bluetooth Speaker',
    category: 'smart-gadgets',
    section: 'new-arrivals',
    price: 1550,
    stock: 16,
    description:
      'Rich sound in a compact, splash-resistant body. Great for home and travel.',
    highlights: ['10W output', 'Splash resistant', 'Up to 8 hours playback'],
  },
  {
    name: 'Rechargeable Mini Table Fan',
    category: 'smart-gadgets',
    section: 'special-offers',
    price: 890,
    oldPrice: 1150,
    stock: 45,
    description:
      'Quiet, rechargeable fan that keeps you cool during load-shedding.',
    highlights: [
      '3 speed settings',
      'USB rechargeable',
      'Up to 6 hours per charge',
    ],
  },
  {
    name: 'Smart Wi-Fi LED Bulb',
    category: 'smart-gadgets',
    section: 'featured',
    price: 650,
    oldPrice: 850,
    stock: 60,
    description:
      'Control brightness and colour from your phone, or set schedules for your lights.',
    highlights: [
      'Phone app control',
      'Millions of colours',
      'Standard E27 fitting',
    ],
  },
  {
    name: 'Rechargeable LED Desk Lamp',
    category: 'home-lifestyle',
    section: 'trending',
    price: 1250,
    stock: 28,
    description:
      'Eye-friendly reading lamp with adjustable brightness and a flexible neck.',
    highlights: [
      '3 colour modes',
      'Touch dimmer',
      'Built-in rechargeable battery',
    ],
  },
  {
    name: 'Ultrasonic Aroma Diffuser',
    category: 'home-lifestyle',
    section: 'new-arrivals',
    price: 1450,
    oldPrice: 1850,
    stock: 14,
    description:
      'Fills your room with a soft mist and your favourite essential oil scent.',
    highlights: ['300 ml water tank', '7-colour mood light', 'Auto shut-off'],
  },
  {
    name: 'Silent Wall Clock 12"',
    category: 'home-lifestyle',
    section: 'best-sellers',
    price: 790,
    stock: 33,
    description:
      'Minimal wall clock with a silent sweep movement — no ticking sound.',
    highlights: ['12 inch dial', 'Silent movement', 'Runs on one AA battery'],
  },
  {
    name: 'Cushion Covers (Set of 4)',
    category: 'home-lifestyle',
    section: 'special-offers',
    price: 650,
    oldPrice: 850,
    stock: 50,
    description:
      'Soft, washable cushion covers that refresh your sofa in minutes.',
    highlights: ['16" × 16" size', 'Hidden zipper', 'Machine washable'],
  },
  {
    name: 'Foldable Fabric Storage Box',
    category: 'home-lifestyle',
    section: 'featured',
    price: 550,
    stock: 70,
    description:
      'Keep clothes, toys and accessories tidy. Folds flat when not in use.',
    highlights: ['Folds flat', 'Sturdy handles', 'Fits most shelves'],
  },
  {
    name: '4-Layer Shoe Rack',
    category: 'home-lifestyle',
    section: 'trending',
    price: 1690,
    oldPrice: 2100,
    stock: 12,
    description:
      'Space-saving rack that holds up to 12 pairs of shoes. Easy to assemble, no tools needed.',
    highlights: [
      'Holds up to 12 pairs',
      'Tool-free assembly',
      'Rust-resistant frame',
    ],
  },
  {
    name: "Men's Leather Wallet",
    category: 'fashion-accessories',
    section: 'best-sellers',
    price: 750,
    oldPrice: 990,
    stock: 38,
    description:
      'Slim wallet with card slots, a cash compartment and RFID protection.',
    highlights: ['Genuine leather', '6 card slots', 'RFID blocking'],
  },
  {
    name: "Women's Everyday Tote Bag",
    category: 'fashion-accessories',
    section: 'featured',
    price: 1290,
    oldPrice: 1690,
    stock: 21,
    description:
      'Roomy tote with an inner zip pocket — fits a laptop, a water bottle and more.',
    highlights: [
      'Fits 14" laptop',
      'Inner zip pocket',
      'Water-resistant material',
    ],
  },
  {
    name: 'Polarised UV400 Sunglasses',
    category: 'fashion-accessories',
    section: 'new-arrivals',
    price: 690,
    stock: 44,
    description:
      'Lightweight polarised sunglasses that cut glare and block harmful UV rays.',
    highlights: ['Polarised lenses', 'UV400 protection', 'Comes with case'],
  },
  {
    name: 'Classic Analog Wrist Watch',
    category: 'fashion-accessories',
    section: 'special-offers',
    price: 1490,
    oldPrice: 1990,
    stock: 17,
    description:
      'A clean, classic watch that goes with both office and casual outfits.',
    highlights: ['Stainless steel case', 'Water resistant', 'Leather strap'],
  },
  {
    name: 'Water-Resistant Laptop Backpack',
    category: 'fashion-accessories',
    section: 'trending',
    price: 1850,
    oldPrice: 2350,
    stock: 19,
    description:
      'Padded laptop compartment, USB charging port and plenty of pockets for daily use.',
    highlights: [
      'Fits up to 15.6" laptop',
      'USB charging port',
      'Water-resistant fabric',
    ],
  },
  {
    name: "Men's Leather Belt",
    category: 'fashion-accessories',
    section: 'best-sellers',
    price: 590,
    stock: 52,
    description: 'Durable leather belt with a polished metal buckle.',
    highlights: ['Genuine leather', 'Adjustable length', 'Metal buckle'],
  },
  {
    name: 'Foldable Hair Dryer 1200W',
    category: 'personal-care',
    section: 'featured',
    price: 1390,
    oldPrice: 1750,
    stock: 26,
    description:
      'Compact hair dryer with hot and cool settings. Folds for easy storage and travel.',
    highlights: ['1200W power', '2 heat + cool setting', 'Foldable handle'],
  },
  {
    name: 'Rechargeable Beard Trimmer',
    category: 'personal-care',
    section: 'best-sellers',
    price: 1190,
    oldPrice: 1550,
    stock: 31,
    description:
      'Precise trimming with adjustable length settings and a long-lasting battery.',
    highlights: ['20 length settings', '60 minutes runtime', 'Washable blades'],
  },
  {
    name: 'Rechargeable Electric Toothbrush',
    category: 'personal-care',
    section: 'new-arrivals',
    price: 1450,
    stock: 15,
    description: 'Sonic toothbrush with a 2-minute timer for a deeper clean.',
    highlights: [
      'Sonic vibration',
      '2-minute smart timer',
      '2 brush heads included',
    ],
  },
  {
    name: 'Facial Cleansing Brush',
    category: 'personal-care',
    section: 'special-offers',
    price: 890,
    oldPrice: 1190,
    stock: 0,
    description:
      'Soft silicone brush that gently cleans pores. Waterproof and rechargeable.',
    highlights: ['Soft silicone bristles', 'Waterproof', 'USB rechargeable'],
  },
  {
    name: 'Digital Body Weight Scale',
    category: 'personal-care',
    section: 'trending',
    price: 990,
    oldPrice: 1290,
    stock: 23,
    description:
      'Accurate digital scale with a tempered glass platform and an easy-to-read display.',
    highlights: ['Up to 180 kg', 'Tempered glass top', 'Auto on/off'],
  },
  {
    name: 'Ceramic Hair Straightener',
    category: 'personal-care',
    section: 'featured',
    price: 1590,
    stock: 13,
    description: 'Ceramic plates heat up quickly for smooth, frizz-free hair.',
    highlights: [
      'Ceramic plates',
      'Adjustable temperature',
      'Heats in 60 seconds',
    ],
  },
  {
    name: 'Insulated Steel Water Bottle 750ml',
    category: 'gift-utility',
    section: 'best-sellers',
    price: 750,
    oldPrice: 950,
    stock: 48,
    description:
      'Keeps drinks cold for 24 hours or hot for 12 hours. Leak-proof lid.',
    highlights: ['750 ml capacity', 'Double-wall insulation', 'Leak-proof lid'],
  },
  {
    name: 'Premium Gift Hamper Box',
    category: 'gift-utility',
    section: 'special-offers',
    price: 1990,
    stock: 10,
    description:
      'A ready-to-gift box with a mug, notebook, pen and treats. Perfect for birthdays and Eid.',
    highlights: [
      'Gift-wrapped box',
      'Mug, notebook and pen',
      'Personal message card',
    ],
  },
  {
    name: 'Photo Frame Set (3 pcs)',
    category: 'gift-utility',
    section: 'new-arrivals',
    price: 890,
    stock: 27,
    description:
      'Three wooden-finish frames to display your favourite memories on a wall or table.',
    highlights: ['3 frames, 2 sizes', 'Wall or table stand', 'Glass front'],
  },
  {
    name: 'Multi-Tool Pocket Knife',
    category: 'gift-utility',
    section: 'trending',
    price: 650,
    stock: 36,
    description:
      'Compact stainless steel multi-tool with knife, scissors, screwdriver and opener.',
    highlights: ['11 tools in one', 'Stainless steel', 'Compact and foldable'],
  },
  {
    name: 'Travel Organizer Pouch',
    category: 'gift-utility',
    section: 'featured',
    price: 790,
    oldPrice: 990,
    stock: 41,
    description: 'Keep chargers, cables and small items organised in your bag.',
    highlights: ['Multiple elastic loops', 'Water-resistant', 'Zip closure'],
  },
  {
    name: 'Wooden Desk Organizer',
    category: 'gift-utility',
    section: 'new-arrivals',
    price: 690,
    stock: 29,
    description: 'Keep pens, phone and stationery tidy on your desk.',
    highlights: ['Phone stand slot', '4 compartments', 'Natural wood finish'],
  },
];
