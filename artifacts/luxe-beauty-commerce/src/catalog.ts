import type { Category, ProductCard, ProductDetail } from '@workspace/api-client-react';

export const showcaseCategories: Category[] = [
  { id: 1, slug: 'hair', name: 'Wigs & Human Hair', description: 'Hair that feels entirely your own.', imageUrl: '/lume-hair-editorial.jpg', productCount: 2 },
  { id: 2, slug: 'dresses', name: 'Dresses & Clothing', description: 'Pieces for the days that matter.', imageUrl: '/images/lume-dress.jpg', productCount: 2 },
  { id: 3, slug: 'makeup', name: 'Makeup & Cosmetics', description: 'A little colour, a lot of you.', imageUrl: '/images/lume-makeup.jpg', productCount: 2 },
  { id: 4, slug: 'skincare', name: 'Skincare', description: 'A considered everyday ritual.', imageUrl: '/images/lume-skincare.jpg', productCount: 2 },
  { id: 5, slug: 'handbags', name: 'Bags & Accessories', description: 'Finishing touches with staying power.', imageUrl: '/images/lume-handbag.jpg', productCount: 2 },
  { id: 6, slug: 'shoes', name: 'Shoes', description: 'Good things start at your feet.', imageUrl: '/images/lume-shoes.jpg', productCount: 2 },
  { id: 7, slug: 'fragrance', name: 'Perfumes & Fragrances', description: 'A scent that stays with you.', imageUrl: '/images/lume-fragrance.jpg', productCount: 2 },
  { id: 8, slug: 'jewelry', name: 'Jewelry', description: 'The little things you keep.', imageUrl: '/images/lume-jewelry.jpg', productCount: 2 },
];

type ProductSeed = {
  id: number;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  description: string;
  priceGhs: number;
  compareAtPriceGhs?: number | null;
  images: string[];
  colors: string[];
  sizes: string[];
  badge?: ProductCard['badge'];
};

const seeds: ProductSeed[] = [
  {
    id: 101, slug: 'the-nia-body-wave', name: 'The Nia Body Wave', categorySlug: 'hair', categoryName: 'Wigs & Human Hair',
    description: 'Soft, natural movement with a full-bodied wave and an easy, believable finish.',
    priceGhs: 1850, images: ['/lume-hair-editorial.jpg', '/images/lume-fashion.jpg'],
    colors: ['Natural black', 'Dark brown'], sizes: ['14 in', '18 in', '22 in'], badge: 'new',
  },
  {
    id: 102, slug: 'the-ama-sleek-lace', name: 'The Ama Sleek Lace', categorySlug: 'hair', categoryName: 'Wigs & Human Hair',
    description: 'A smooth, polished look with a softly pre-plucked hairline and natural sheen.',
    priceGhs: 2250, compareAtPriceGhs: 2490, images: ['/lume-hair-editorial.jpg', '/lume-editorial-hero.jpg'],
    colors: ['Natural black', 'Soft black'], sizes: ['16 in', '20 in', '24 in'], badge: 'sale',
  },
  {
    id: 201, slug: 'the-efua-evening-dress', name: 'The Efua Evening Dress', categorySlug: 'dresses', categoryName: 'Dresses & Clothing',
    description: 'A sculpted silhouette in a warm, fluid fabric made for long evenings.',
    priceGhs: 980, images: ['/images/lume-dress.jpg', '/images/lume-fashion.jpg'],
    colors: ['Champagne', 'Black'], sizes: ['S', 'M', 'L', 'XL'], badge: 'new',
  },
  {
    id: 202, slug: 'the-sade-linen-set', name: 'The Sade Linen Set', categorySlug: 'dresses', categoryName: 'Dresses & Clothing',
    description: 'An easy matching set in breathable linen for warm days and late lunches.',
    priceGhs: 760, compareAtPriceGhs: 850, images: ['/images/lume-fashion.jpg', '/images/lume-dress.jpg'],
    colors: ['Soft white', 'Terracotta'], sizes: ['S', 'M', 'L', 'XL'], badge: 'sale',
  },
  {
    id: 301, slug: 'soft-focus-lip-colour', name: 'Soft Focus Lip Colour', categorySlug: 'makeup', categoryName: 'Makeup & Cosmetics',
    description: 'A comfortable, satin-finish lip colour that wears beautifully through the day.',
    priceGhs: 145, images: ['/images/lume-makeup.jpg', '/lume-editorial-hero.jpg'],
    colors: ['Rosewood', 'Nude muse', 'Berry'], sizes: [], badge: 'new',
  },
  {
    id: 302, slug: 'the-everyday-glow-palette', name: 'The Everyday Glow Palette', categorySlug: 'makeup', categoryName: 'Makeup & Cosmetics',
    description: 'A thoughtful edit of soft, blendable shades for a little light, whenever you need it.',
    priceGhs: 220, images: ['/images/lume-makeup.jpg', '/images/lume-skincare.jpg'],
    colors: [], sizes: ['Warm edit', 'Soft edit'], badge: null,
  },
  {
    id: 401, slug: 'dew-ritual-face-oil', name: 'Dew Ritual Face Oil', categorySlug: 'skincare', categoryName: 'Skincare',
    description: 'A lightweight finishing oil that leaves skin feeling nourished and comfortable.',
    priceGhs: 285, images: ['/images/lume-skincare.jpg', '/lume-editorial-hero.jpg'],
    colors: [], sizes: ['30 ml'], badge: 'new',
  },
  {
    id: 402, slug: 'quiet-morning-cleanser', name: 'Quiet Morning Cleanser', categorySlug: 'skincare', categoryName: 'Skincare',
    description: 'A gentle daily cleanser for a fresh, calm start and an unhurried evening.',
    priceGhs: 190, images: ['/images/lume-skincare.jpg', '/images/lume-makeup.jpg'],
    colors: [], sizes: ['150 ml'], badge: null,
  },
  {
    id: 501, slug: 'the-ada-shoulder-bag', name: 'The Ada Shoulder Bag', categorySlug: 'handbags', categoryName: 'Bags & Accessories',
    description: 'A beautifully proportioned everyday bag with room for the things you reach for.',
    priceGhs: 640, images: ['/images/lume-handbag.jpg', '/images/lume-fashion.jpg'],
    colors: ['Caramel', 'Black'], sizes: ['One size'], badge: 'new',
  },
  {
    id: 502, slug: 'the-daylight-tote', name: 'The Daylight Tote', categorySlug: 'handbags', categoryName: 'Bags & Accessories',
    description: 'A relaxed carryall with a clean, considered shape for workdays and weekends.',
    priceGhs: 420, compareAtPriceGhs: 490, images: ['/images/lume-handbag.jpg', '/images/lume-dress.jpg'],
    colors: ['Sand', 'Espresso'], sizes: ['One size'], badge: 'sale',
  },
  {
    id: 601, slug: 'the-ama-heel', name: 'The Ama Heel', categorySlug: 'shoes', categoryName: 'Shoes',
    description: 'A graceful heel with a cushioned insole and a shape that carries you through.',
    priceGhs: 590, images: ['/images/lume-shoes.jpg', '/images/lume-fashion.jpg'],
    colors: ['Nude', 'Black'], sizes: ['37', '38', '39', '40', '41'], badge: 'new',
  },
  {
    id: 602, slug: 'the-weekend-slide', name: 'The Weekend Slide', categorySlug: 'shoes', categoryName: 'Shoes',
    description: 'An easy, polished slide designed for slow mornings and everywhere after.',
    priceGhs: 340, images: ['/images/lume-shoes.jpg', '/images/lume-handbag.jpg'],
    colors: ['Cocoa', 'Soft gold'], sizes: ['37', '38', '39', '40', '41'], badge: null,
  },
  {
    id: 701, slug: 'after-hours-eau-de-parfum', name: 'After Hours Eau de Parfum', categorySlug: 'fragrance', categoryName: 'Perfumes & Fragrances',
    description: 'Warm amber, soft florals and a quiet musk, made for the hours that feel like yours.',
    priceGhs: 390, images: ['/images/lume-fragrance.jpg', '/lume-editorial-hero.jpg'],
    colors: [], sizes: ['30 ml', '50 ml'], badge: 'new',
  },
  {
    id: 702, slug: 'sunlit-skin-mist', name: 'Sunlit Skin Mist', categorySlug: 'fragrance', categoryName: 'Perfumes & Fragrances',
    description: 'A gentle, bright fragrance that settles close and feels effortless.',
    priceGhs: 245, images: ['/images/lume-fragrance.jpg', '/images/lume-skincare.jpg'],
    colors: [], sizes: ['30 ml'], badge: null,
  },
  {
    id: 801, slug: 'the-gold-hour-hoops', name: 'The Gold Hour Hoops', categorySlug: 'jewelry', categoryName: 'Jewelry',
    description: 'A light-catching pair with a softly sculpted profile, made for every day.',
    priceGhs: 210, images: ['/images/lume-jewelry.jpg', '/lume-editorial-hero.jpg'],
    colors: ['Soft gold', 'Silver'], sizes: ['One size'], badge: 'new',
  },
  {
    id: 802, slug: 'the-everyday-chain', name: 'The Everyday Chain', categorySlug: 'jewelry', categoryName: 'Jewelry',
    description: 'A delicate chain that layers beautifully or feels complete on its own.',
    priceGhs: 175, images: ['/images/lume-jewelry.jpg', '/images/lume-fashion.jpg'],
    colors: ['Soft gold', 'Silver'], sizes: ['16 in', '18 in'], badge: null,
  },
];

const buildVariants = (seed: ProductSeed, index: number) => {
  const colors = seed.colors.length ? seed.colors : [null];
  const sizes = seed.sizes.length ? seed.sizes : [null];
  return colors.flatMap((color, colorIndex) => sizes.map((size, sizeIndex) => ({
    id: seed.id * 100 + colorIndex * 10 + sizeIndex + 1,
    sku: `${seed.slug.toUpperCase().replaceAll('-', '-')}-${colorIndex + 1}${sizeIndex + 1}`,
    color,
    size,
    stock: 8 + ((index + colorIndex + sizeIndex) % 14),
    priceDeltaGhs: 0,
  })));
};

export const showcaseProducts: ProductDetail[] = seeds.map((seed, index) => ({
  ...seed,
  compareAtPriceGhs: seed.compareAtPriceGhs ?? null,
  rating: 0,
  reviewCount: 0,
  badge: seed.badge ?? null,
  stock: 8 + (index % 14),
  createdAt: new Date(Date.UTC(2026, 10, 20 - index)).toISOString(),
  details: `${seed.description} Designed to feel considered, comfortable and easy to make your own. Preview item details only; final product specifications will be confirmed before the store opens.`,
  ingredients: seed.categorySlug === 'skincare' || seed.categorySlug === 'makeup' ? 'Full ingredient and care information will be confirmed before launch.' : null,
  variants: buildVariants(seed, index),
  reviews: [],
  relatedProducts: [],
}));

const cardFromDetail = ({ details: _details, ingredients: _ingredients, variants: _variants, reviews: _reviews, relatedProducts: _relatedProducts, ...card }: ProductDetail): ProductCard => card;

export const showcaseCards: ProductCard[] = showcaseProducts.map(cardFromDetail);

for (const product of showcaseProducts) {
  product.relatedProducts = showcaseProducts
    .filter((candidate) => candidate.id !== product.id && candidate.categorySlug === product.categorySlug)
    .slice(0, 2)
    .map(cardFromDetail);
}

export const showcaseHome = {
  categories: showcaseCategories,
  banners: [{
    id: 1,
    eyebrow: 'The Lumé woman',
    title: 'For the art of becoming',
    subtitle: 'Beauty, fashion and the small details that make a woman feel entirely herself.',
    imageUrl: '/lume-editorial-hero.jpg',
    ctaLabel: 'Explore the collection',
    ctaHref: '/shop',
    active: true,
  }],
  newArrivals: showcaseCards.filter((product) => product.badge === 'new').slice(0, 4),
  bestSellers: showcaseCards.slice(0, 4),
  trending: showcaseCards.slice(4, 8),
  testimonials: [],
};

export const categoryImageFor = (slug: string) =>
  showcaseCategories.find((category) => category.slug === slug)?.imageUrl || '/lume-editorial-hero.jpg';
