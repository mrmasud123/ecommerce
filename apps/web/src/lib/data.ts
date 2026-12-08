// Catalogue data for the storefront.
//
// This is temporary sample data so the website can be reviewed. In the next phase products,
// categories and banners come from the API and are managed in the admin panel.
// Prices are in BDT. Product photos are not added yet: `image` is empty, and the site shows a
// category placeholder until real photos are uploaded.

export type CategorySlug =
  | "home-kitchen"
  | "smart-gadgets"
  | "home-lifestyle"
  | "fashion-accessories"
  | "personal-care"
  | "gift-utility";

export type Category = {
  slug: CategorySlug;
  name: string;
  description: string;
  image?: string;
};

export type HomeSection = "featured" | "best-sellers" | "trending" | "new-arrivals" | "special-offers";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  price: number; // selling price, BDT
  regularPrice?: number; // shown struck through when higher than price
  stock: number;
  image?: string; // product photo URL (empty until real photos are added)
  description: string;
  highlights: string[];
  section: HomeSection; // the one homepage section this product appears in
  isNew?: boolean;
};

export const categories: Category[] = [
  { slug: "home-kitchen", name: "Home & Kitchen", description: "Cookware, storage and kitchen tools" },
  { slug: "smart-gadgets", name: "Smart Gadgets", description: "Audio, wearables and smart home" },
  { slug: "home-lifestyle", name: "Home & Lifestyle", description: "Decor, lighting and organisation" },
  { slug: "fashion-accessories", name: "Fashion & Accessories", description: "Bags, watches and everyday style" },
  { slug: "personal-care", name: "Personal Care", description: "Grooming and beauty devices" },
  { slug: "gift-utility", name: "Gift & Utility", description: "Thoughtful gifts and handy tools" },
];

export const homeSections: { id: HomeSection; title: string; subtitle: string }[] = [
  { id: "featured", title: "Featured Products", subtitle: "Hand-picked favourites from every category" },
  { id: "best-sellers", title: "Best Sellers", subtitle: "What customers are ordering most" },
  { id: "trending", title: "Trending Products", subtitle: "Popular right now" },
  { id: "new-arrivals", title: "New Arrivals", subtitle: "Just added to the store" },
  { id: "special-offers", title: "Special Offers", subtitle: "Limited-time prices on selected items" },
];

export const products: Product[] = [
  // Home & Kitchen
  {
    id: "p-101", slug: "electric-kettle-1-8l", name: "Stainless Steel Electric Kettle 1.8L",
    category: "home-kitchen", price: 1290, regularPrice: 1650, stock: 24, section: "featured",
    description: "Boils water in minutes with automatic shut-off and boil-dry protection. A cordless base makes pouring easy.",
    highlights: ["1.8 litre capacity", "Auto shut-off and boil-dry protection", "360° cordless base"],
  },
  {
    id: "p-102", slug: "non-stick-frying-pan-26cm", name: "Non-Stick Frying Pan 26cm",
    category: "home-kitchen", price: 1150, regularPrice: 1450, stock: 18, section: "best-sellers",
    description: "Granite-coated pan that needs very little oil and cleans in seconds. Works on gas and electric stoves.",
    highlights: ["26 cm cooking surface", "Granite non-stick coating", "Heat-resistant handle"],
  },
  {
    id: "p-103", slug: "manual-vegetable-chopper", name: "Manual Vegetable Chopper",
    category: "home-kitchen", price: 690, regularPrice: 950, stock: 40, section: "special-offers",
    description: "Chop onions, garlic and vegetables in seconds with a simple pull cord. No electricity needed.",
    highlights: ["Sharp stainless steel blades", "Pull-cord operation", "Easy to clean"],
  },
  {
    id: "p-104", slug: "3-tier-steel-lunch-box", name: "3-Tier Stainless Steel Lunch Box",
    category: "home-kitchen", price: 850, stock: 30, section: "trending",
    description: "Leak-resistant lunch box with three separate containers for rice, curry and side dishes.",
    highlights: ["Three stackable containers", "Food-grade stainless steel", "Locking clips"],
  },
  {
    id: "p-105", slug: "silicone-spatula-set", name: "Silicone Spatula Set (5 pcs)",
    category: "home-kitchen", price: 450, regularPrice: 600, stock: 55, section: "new-arrivals", isNew: true,
    description: "Heat-resistant silicone spatulas that won't scratch non-stick pans.",
    highlights: ["Set of 5 sizes", "Heat-resistant up to 230°C", "Safe for non-stick cookware"],
  },
  {
    id: "p-106", slug: "airtight-food-containers-6pcs", name: "Airtight Food Storage Containers (6 pcs)",
    category: "home-kitchen", price: 990, regularPrice: 1290, stock: 22, section: "featured",
    description: "Keep rice, lentils, spices and snacks fresh with airtight, stackable containers.",
    highlights: ["6 containers in 3 sizes", "Airtight locking lids", "Clear body to see contents"],
  },

  // Smart Gadgets
  {
    id: "p-201", slug: "wireless-earbuds", name: "True Wireless Earbuds with Charging Case",
    category: "smart-gadgets", price: 1890, regularPrice: 2490, stock: 35, section: "best-sellers",
    description: "Clear sound, touch controls and up to 20 hours of playback with the charging case.",
    highlights: ["Bluetooth 5.3", "Up to 20 hours with case", "Touch controls"],
  },
  {
    id: "p-202", slug: "smart-watch-fitness", name: "Smart Watch with Fitness Tracking",
    category: "smart-gadgets", price: 2450, regularPrice: 3200, stock: 20, section: "featured",
    description: "Track steps, heart rate and sleep, and get call and message notifications on your wrist.",
    highlights: ["1.8\" touch display", "Heart rate and sleep tracking", "7-day battery life"],
  },
  {
    id: "p-203", slug: "power-bank-10000mah", name: "10000mAh Slim Power Bank",
    category: "smart-gadgets", price: 1350, regularPrice: 1700, stock: 0, section: "trending",
    description: "Pocket-size power bank with fast charging for phones and earbuds.",
    highlights: ["10000mAh capacity", "Fast charging output", "Dual USB ports"],
  },
  {
    id: "p-204", slug: "portable-bluetooth-speaker", name: "Portable Bluetooth Speaker",
    category: "smart-gadgets", price: 1550, stock: 16, section: "new-arrivals", isNew: true,
    description: "Rich sound in a compact, splash-resistant body. Great for home and travel.",
    highlights: ["10W output", "Splash resistant", "Up to 8 hours playback"],
  },
  {
    id: "p-205", slug: "rechargeable-mini-fan", name: "Rechargeable Mini Table Fan",
    category: "smart-gadgets", price: 890, regularPrice: 1150, stock: 45, section: "special-offers",
    description: "Quiet, rechargeable fan that keeps you cool during load-shedding.",
    highlights: ["3 speed settings", "USB rechargeable", "Up to 6 hours per charge"],
  },
  {
    id: "p-206", slug: "smart-led-bulb-wifi", name: "Smart Wi-Fi LED Bulb",
    category: "smart-gadgets", price: 650, regularPrice: 850, stock: 60, section: "featured",
    description: "Control brightness and colour from your phone, or set schedules for your lights.",
    highlights: ["Phone app control", "Millions of colours", "Standard E27 fitting"],
  },

  // Home & Lifestyle
  {
    id: "p-301", slug: "led-desk-lamp", name: "Rechargeable LED Desk Lamp",
    category: "home-lifestyle", price: 1250, stock: 28, section: "trending",
    description: "Eye-friendly reading lamp with adjustable brightness and a flexible neck.",
    highlights: ["3 colour modes", "Touch dimmer", "Built-in rechargeable battery"],
  },
  {
    id: "p-302", slug: "aroma-diffuser", name: "Ultrasonic Aroma Diffuser",
    category: "home-lifestyle", price: 1450, regularPrice: 1850, stock: 14, section: "new-arrivals", isNew: true,
    description: "Fills your room with a soft mist and your favourite essential oil scent.",
    highlights: ["300 ml water tank", "7-colour mood light", "Auto shut-off"],
  },
  {
    id: "p-303", slug: "silent-wall-clock", name: "Silent Wall Clock 12\"",
    category: "home-lifestyle", price: 790, stock: 33, section: "best-sellers",
    description: "Minimal wall clock with a silent sweep movement — no ticking sound.",
    highlights: ["12 inch dial", "Silent movement", "Runs on one AA battery"],
  },
  {
    id: "p-304", slug: "cushion-covers-set-4", name: "Cushion Covers (Set of 4)",
    category: "home-lifestyle", price: 650, regularPrice: 850, stock: 50, section: "special-offers",
    description: "Soft, washable cushion covers that refresh your sofa in minutes.",
    highlights: ["16\" × 16\" size", "Hidden zipper", "Machine washable"],
  },
  {
    id: "p-305", slug: "foldable-storage-box", name: "Foldable Fabric Storage Box",
    category: "home-lifestyle", price: 550, stock: 70, section: "featured",
    description: "Keep clothes, toys and accessories tidy. Folds flat when not in use.",
    highlights: ["Folds flat", "Sturdy handles", "Fits most shelves"],
  },
  {
    id: "p-306", slug: "4-layer-shoe-rack", name: "4-Layer Shoe Rack",
    category: "home-lifestyle", price: 1690, regularPrice: 2100, stock: 12, section: "trending",
    description: "Space-saving rack that holds up to 12 pairs of shoes. Easy to assemble, no tools needed.",
    highlights: ["Holds up to 12 pairs", "Tool-free assembly", "Rust-resistant frame"],
  },

  // Fashion & Accessories
  {
    id: "p-401", slug: "mens-leather-wallet", name: "Men's Leather Wallet",
    category: "fashion-accessories", price: 750, regularPrice: 990, stock: 38, section: "best-sellers",
    description: "Slim wallet with card slots, a cash compartment and RFID protection.",
    highlights: ["Genuine leather", "6 card slots", "RFID blocking"],
  },
  {
    id: "p-402", slug: "womens-tote-bag", name: "Women's Everyday Tote Bag",
    category: "fashion-accessories", price: 1290, regularPrice: 1690, stock: 21, section: "featured",
    description: "Roomy tote with an inner zip pocket — fits a laptop, a water bottle and more.",
    highlights: ["Fits 14\" laptop", "Inner zip pocket", "Water-resistant material"],
  },
  {
    id: "p-403", slug: "uv400-sunglasses", name: "Polarised UV400 Sunglasses",
    category: "fashion-accessories", price: 690, stock: 44, section: "new-arrivals", isNew: true,
    description: "Lightweight polarised sunglasses that cut glare and block harmful UV rays.",
    highlights: ["Polarised lenses", "UV400 protection", "Comes with case"],
  },
  {
    id: "p-404", slug: "analog-wrist-watch", name: "Classic Analog Wrist Watch",
    category: "fashion-accessories", price: 1490, regularPrice: 1990, stock: 17, section: "special-offers",
    description: "A clean, classic watch that goes with both office and casual outfits.",
    highlights: ["Stainless steel case", "Water resistant", "Leather strap"],
  },
  {
    id: "p-405", slug: "laptop-backpack", name: "Water-Resistant Laptop Backpack",
    category: "fashion-accessories", price: 1850, regularPrice: 2350, stock: 19, section: "trending",
    description: "Padded laptop compartment, USB charging port and plenty of pockets for daily use.",
    highlights: ["Fits up to 15.6\" laptop", "USB charging port", "Water-resistant fabric"],
  },
  {
    id: "p-406", slug: "leather-belt", name: "Men's Leather Belt",
    category: "fashion-accessories", price: 590, stock: 52, section: "best-sellers",
    description: "Durable leather belt with a polished metal buckle.",
    highlights: ["Genuine leather", "Adjustable length", "Metal buckle"],
  },

  // Personal Care
  {
    id: "p-501", slug: "hair-dryer-1200w", name: "Foldable Hair Dryer 1200W",
    category: "personal-care", price: 1390, regularPrice: 1750, stock: 26, section: "featured",
    description: "Compact hair dryer with hot and cool settings. Folds for easy storage and travel.",
    highlights: ["1200W power", "2 heat + cool setting", "Foldable handle"],
  },
  {
    id: "p-502", slug: "rechargeable-trimmer", name: "Rechargeable Beard Trimmer",
    category: "personal-care", price: 1190, regularPrice: 1550, stock: 31, section: "best-sellers",
    description: "Precise trimming with adjustable length settings and a long-lasting battery.",
    highlights: ["20 length settings", "60 minutes runtime", "Washable blades"],
  },
  {
    id: "p-503", slug: "electric-toothbrush", name: "Rechargeable Electric Toothbrush",
    category: "personal-care", price: 1450, stock: 15, section: "new-arrivals", isNew: true,
    description: "Sonic toothbrush with a 2-minute timer for a deeper clean.",
    highlights: ["Sonic vibration", "2-minute smart timer", "2 brush heads included"],
  },
  {
    id: "p-504", slug: "facial-cleansing-brush", name: "Facial Cleansing Brush",
    category: "personal-care", price: 890, regularPrice: 1190, stock: 0, section: "special-offers",
    description: "Soft silicone brush that gently cleans pores. Waterproof and rechargeable.",
    highlights: ["Soft silicone bristles", "Waterproof", "USB rechargeable"],
  },
  {
    id: "p-505", slug: "digital-weight-scale", name: "Digital Body Weight Scale",
    category: "personal-care", price: 990, regularPrice: 1290, stock: 23, section: "trending",
    description: "Accurate digital scale with a tempered glass platform and an easy-to-read display.",
    highlights: ["Up to 180 kg", "Tempered glass top", "Auto on/off"],
  },
  {
    id: "p-506", slug: "ceramic-hair-straightener", name: "Ceramic Hair Straightener",
    category: "personal-care", price: 1590, stock: 13, section: "featured",
    description: "Ceramic plates heat up quickly for smooth, frizz-free hair.",
    highlights: ["Ceramic plates", "Adjustable temperature", "Heats in 60 seconds"],
  },

  // Gift & Utility
  {
    id: "p-601", slug: "insulated-water-bottle", name: "Insulated Steel Water Bottle 750ml",
    category: "gift-utility", price: 750, regularPrice: 950, stock: 48, section: "best-sellers",
    description: "Keeps drinks cold for 24 hours or hot for 12 hours. Leak-proof lid.",
    highlights: ["750 ml capacity", "Double-wall insulation", "Leak-proof lid"],
  },
  {
    id: "p-602", slug: "premium-gift-hamper", name: "Premium Gift Hamper Box",
    category: "gift-utility", price: 1990, stock: 10, section: "special-offers",
    description: "A ready-to-gift box with a mug, notebook, pen and treats. Perfect for birthdays and Eid.",
    highlights: ["Gift-wrapped box", "Mug, notebook and pen", "Personal message card"],
  },
  {
    id: "p-603", slug: "photo-frame-set", name: "Photo Frame Set (3 pcs)",
    category: "gift-utility", price: 890, stock: 27, section: "new-arrivals", isNew: true,
    description: "Three wooden-finish frames to display your favourite memories on a wall or table.",
    highlights: ["3 frames, 2 sizes", "Wall or table stand", "Glass front"],
  },
  {
    id: "p-604", slug: "multi-tool-pocket-knife", name: "Multi-Tool Pocket Knife",
    category: "gift-utility", price: 650, stock: 36, section: "trending",
    description: "Compact stainless steel multi-tool with knife, scissors, screwdriver and opener.",
    highlights: ["11 tools in one", "Stainless steel", "Compact and foldable"],
  },
  {
    id: "p-605", slug: "travel-organizer-pouch", name: "Travel Organizer Pouch",
    category: "gift-utility", price: 790, regularPrice: 990, stock: 41, section: "featured",
    description: "Keep chargers, cables and small items organised in your bag.",
    highlights: ["Multiple elastic loops", "Water-resistant", "Zip closure"],
  },
  {
    id: "p-606", slug: "desk-organizer", name: "Wooden Desk Organizer",
    category: "gift-utility", price: 690, stock: 29, section: "new-arrivals", isNew: true,
    description: "Keep pens, phone and stationery tidy on your desk.",
    highlights: ["Phone stand slot", "4 compartments", "Natural wood finish"],
  },
];

export const heroSlides = [
  {
    eyebrow: "Welcome to Alimon Express",
    title: "Discover Smart Products for Everyday Life.",
    subtitle: "Home, kitchen, gadgets and lifestyle essentials — delivered all over Bangladesh with Cash on Delivery.",
    cta: { label: "Shop Now", href: "/shop" },
    category: "smart-gadgets" as CategorySlug,
    image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1920&q=80", // demo photo — replace with client banner
  },
  {
    eyebrow: "Home & Kitchen",
    title: "Kitchen tools that make every day easier.",
    subtitle: "Cookware, storage and smart helpers for a tidier, faster kitchen.",
    cta: { label: "Shop Home & Kitchen", href: "/shop?category=home-kitchen" },
    category: "home-kitchen" as CategorySlug,
    image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1920&q=80", // demo photo — replace with client banner
  },
  {
    eyebrow: "Home & Lifestyle",
    title: "Little upgrades for a better home.",
    subtitle: "Lighting, decor and organisers that make your space feel new.",
    cta: { label: "Shop Home & Lifestyle", href: "/shop?category=home-lifestyle" },
    category: "home-lifestyle" as CategorySlug,
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1920&q=80", // demo photo — replace with client banner
  },
  {
    eyebrow: "Smart Gadgets",
    title: "Sound, style and smart tech for less.",
    subtitle: "Headphones, watches and everyday gadgets at prices you'll love.",
    cta: { label: "Shop Gadgets", href: "/shop?category=smart-gadgets" },
    category: "smart-gadgets" as CategorySlug,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1920&q=80", // demo photo — replace with client banner
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function productsInSection(section: HomeSection): Product[] {
  return products.filter((p) => p.section === section);
}

// Same category first, then others; never the product itself.
export function relatedProducts(product: Product, limit = 8): Product[] {
  const same = products.filter((p) => p.category === product.category && p.id !== product.id);
  const others = products.filter((p) => p.category !== product.category);
  return [...same, ...others].slice(0, limit);
}
