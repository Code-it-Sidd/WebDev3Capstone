// Fallback catalog data used only when no backend API is reachable (e.g., frontend-only demo hosting)
export const DEMO_CATEGORIES = [
  {
    _id: 'cat-electronics',
    name: 'Electronics & Audio',
    slug: 'electronics',
    description: 'Smart gadgets, headphones, noise-canceling audio gear, and modern accessories.',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
  },
  {
    _id: 'cat-fashion',
    name: 'Fashion & Apparel',
    slug: 'fashion',
    description: 'Contemporary streetwear, minimal jackets, footwear, and premium organic cotton tees.',
    imageUrl: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&auto=format&fit=crop&q=80',
  },
  {
    _id: 'cat-home-workspace',
    name: 'Home & Workspace',
    slug: 'home-workspace',
    description: 'Ergonomic workspace items, desk pads, ambient lamps, and modern minimalist ceramics.',
    imageUrl: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&auto=format&fit=crop&q=80',
  },
  {
    _id: 'cat-lifestyle',
    name: 'Watches & Lifestyle',
    slug: 'lifestyle',
    description: 'Precision timepieces, minimalist sunglasses, leather wallets, and daily carry.',
    imageUrl: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
  },
];

const categoryBySlug = Object.fromEntries(DEMO_CATEGORIES.map((c) => [c.slug, c]));

export const DEMO_PRODUCTS = [
  {
    _id: 'prod-1',
    slug: 'aura-wireless-noise-cancelling-headphones',
    title: 'Aura Wireless Noise-Cancelling Headphones',
    description: 'Custom acoustic architecture delivering immersive spatial audio, 40-hour battery life, active noise cancellation, and plush memory-foam ear cushions.',
    price: 249.99,
    compareAtPrice: 299.99,
    category: categoryBySlug.electronics,
    stock: 25,
    rating: 4.8,
    numReviews: 42,
    isFeatured: true,
    images: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80',
    ],
    variants: [{ name: 'Color', options: ['Matte Black', 'Silver Cloud', 'Midnight Navy'] }],
  },
  {
    _id: 'prod-2',
    slug: 'horizon-minimalist-mechanical-watch',
    title: 'Horizon Minimalist Mechanical Watch',
    description: 'Sapphire crystal glass, 316L stainless steel case, genuine Italian leather strap, and automatic mechanical movement with 42-hour power reserve.',
    price: 189.5,
    compareAtPrice: 220.0,
    category: categoryBySlug.lifestyle,
    stock: 14,
    rating: 4.9,
    numReviews: 38,
    isFeatured: true,
    images: [
      'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80',
    ],
    variants: [{ name: 'Strap', options: ['Tan Leather', 'Charcoal Leather', 'Milanese Mesh'] }],
  },
  {
    _id: 'prod-3',
    slug: 'urban-heritage-waterproof-bomber-jacket',
    title: 'Urban Heritage Waterproof Bomber Jacket',
    description: 'Water-repellent recycled shell with breathable micro-fleece lining, hidden zip pockets, and clean rib-knit cuffs designed for all-season city wear.',
    price: 129.0,
    compareAtPrice: 160.0,
    category: categoryBySlug.fashion,
    stock: 30,
    rating: 4.6,
    numReviews: 19,
    isFeatured: true,
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1548883354-7622d03aca27?w=800&auto=format&fit=crop&q=80',
    ],
    variants: [
      { name: 'Size', options: ['S', 'M', 'L', 'XL'] },
      { name: 'Color', options: ['Olive Green', 'Jet Black'] },
    ],
  },
  {
    _id: 'prod-4',
    slug: 'nordic-oak-aluminum-ergonomic-desk-shelf',
    title: 'Nordic Oak & Aluminum Ergonomic Desk Shelf',
    description: 'Solid European oak riser shelf with powder-coated aluminum legs and dual storage bays for laptops, notebooks, and audio interfaces.',
    price: 145.0,
    compareAtPrice: 175.0,
    category: categoryBySlug['home-workspace'],
    stock: 12,
    rating: 4.7,
    numReviews: 27,
    isFeatured: true,
    images: [
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80',
    ],
    variants: [{ name: 'Finish', options: ['Natural Oak', 'Smoked Walnut'] }],
  },
  {
    _id: 'prod-5',
    slug: 'pulse-studio-wireless-mechanical-keyboard',
    title: 'Pulse Studio Wireless Mechanical Keyboard',
    description: 'Hot-swappable switches, PBT dye-sub keycaps, RGB backlighting with multi-device Bluetooth 5.2 and USB-C connectivity.',
    price: 119.99,
    compareAtPrice: 139.99,
    category: categoryBySlug.electronics,
    stock: 22,
    rating: 4.8,
    numReviews: 54,
    isFeatured: false,
    images: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80'],
    variants: [{ name: 'Switch', options: ['Gateron Red (Linear)', 'Gateron Brown (Tactile)', 'Gateron Blue (Clicky)'] }],
  },
  {
    _id: 'prod-6',
    slug: 'classic-heavyweight-french-terry-hoodie',
    title: 'Classic Heavyweight French Terry Hoodie',
    description: 'Crafted from 450 GSM 100% organic combed ring-spun cotton. Pre-shrunk relaxed fit with double-needle ribbed hems.',
    price: 79.0,
    compareAtPrice: 95.0,
    category: categoryBySlug.fashion,
    stock: 40,
    rating: 4.5,
    numReviews: 31,
    isFeatured: false,
    images: ['https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop&q=80'],
    variants: [
      { name: 'Size', options: ['S', 'M', 'L', 'XL'] },
      { name: 'Color', options: ['Heather Grey', 'Oatmeal', 'Washed Black'] },
    ],
  },
  {
    _id: 'prod-7',
    slug: 'terra-ceramic-pour-over-coffee-station',
    title: 'Terra Ceramic Pour-Over Coffee Station',
    description: 'Hand-thrown stoneware dripper with double-walled borosilicate carafe, wooden base stand, and precision flow guide.',
    price: 54.0,
    compareAtPrice: 65.0,
    category: categoryBySlug['home-workspace'],
    stock: 18,
    rating: 4.9,
    numReviews: 16,
    isFeatured: false,
    images: ['https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80'],
    variants: [{ name: 'Color', options: ['Sandstone', 'Matte Charcoal'] }],
  },
  {
    _id: 'prod-8',
    slug: 'lumina-aluminum-led-desk-task-light',
    title: 'Lumina Aluminum LED Desk Task Light',
    description: 'Ultra-thin architectural LED lamp with adjustable color temperature (2700K-5000K), smooth touch dimming, and anti-glare diffuser.',
    price: 88.0,
    compareAtPrice: 110.0,
    category: categoryBySlug['home-workspace'],
    stock: 9,
    rating: 4.6,
    numReviews: 22,
    isFeatured: false,
    images: ['https://images.unsplash.com/photo-1534353436294-0dbd4bdac845?w=800&auto=format&fit=crop&q=80'],
    variants: [{ name: 'Color', options: ['Space Grey', 'Anodized Silver'] }],
  },
  {
    _id: 'prod-9',
    slug: 'apex-polarized-acetate-sunglasses',
    title: 'Apex Polarized Acetate Sunglasses',
    description: 'Handcrafted Italian Mazzucchelli acetate frames, 100% UV400 polarized Zeiss lenses, and reinforced 5-barrel hinges.',
    price: 95.0,
    compareAtPrice: 125.0,
    category: categoryBySlug.lifestyle,
    stock: 15,
    rating: 4.7,
    numReviews: 14,
    isFeatured: false,
    images: ['https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80'],
    variants: [{ name: 'Frame', options: ['Tortoise Shell', 'Gloss Black', 'Crystal Honey'] }],
  },
  {
    _id: 'prod-10',
    slug: 'verve-portable-bluetooth-waterproof-speaker',
    title: 'Verve Portable Bluetooth Waterproof Speaker',
    description: '360-degree high-definition sound with dual passive radiators, IP67 dust/waterproof rating, and 20 hours continuous playtime.',
    price: 74.99,
    compareAtPrice: 89.99,
    category: categoryBySlug.electronics,
    stock: 35,
    rating: 4.6,
    numReviews: 60,
    isFeatured: false,
    images: ['https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&auto=format&fit=crop&q=80'],
    variants: [{ name: 'Color', options: ['Storm Grey', 'Ocean Teal', 'Crimson Red'] }],
  },
];

export function filterDemoProducts({ keyword = '', category = 'all', sort = 'newest', minPrice = '', maxPrice = '' }) {
  let list = [...DEMO_PRODUCTS];

  if (keyword) {
    const q = keyword.toLowerCase();
    list = list.filter(
      (p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }
  if (category && category !== 'all') {
    list = list.filter((p) => p.category?.slug === category || p.category?._id === category);
  }
  if (minPrice !== '') {
    list = list.filter((p) => p.price >= Number(minPrice));
  }
  if (maxPrice !== '') {
    list = list.filter((p) => p.price <= Number(maxPrice));
  }

  if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);

  return list;
}
