export interface SheetBox {
  bx: number;
  by: number;
  bw: number;
  bh: number;
}

export interface FruitPieceSpec {
  id: string;
  label: string;
  item: 1 | 2 | 3;
  x: number;
  y: number;
  w: number;
  rotation: number;
  mirror: boolean;
  layer: 'fruit' | 'corner';
  bobDur: number;
  bobDelay: number;
}

export interface ShadowSpec {
  id: string;
  cx: number;
  cy: number;
  w: number;
  h: number;
}

export interface HeroCutoutSpec {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export type SmoothieCategory = 'All' | 'Refreshing' | 'Creamy' | 'Tropical';

export const SMOOTHIE_CATEGORIES: SmoothieCategory[] = [
  'All',
  'Refreshing',
  'Creamy',
  'Tropical',
];

export interface NutritionFacts {
  servingSize: string;
  calories: string;
  sugar: string;
  protein: string;
}

export interface FlavourSpec {
  id: 'berry' | 'mango' | 'banana' | 'strawberry';
  name: string;
  backdrop: string;
  sheetUrl: string;
  items: {
    1: SheetBox;
    2: SheetBox;
    3: SheetBox;
  };
  cutout: HeroCutoutSpec;
  fruits: FruitPieceSpec[];
  categories: Exclude<SmoothieCategory, 'All'>[];
  blendTitle: string;
  tagline: string;
  ingredients: string;
  ingredientList: string[];
  allergens: string;
  nutritionSummary: string;
  nutritionFacts: NutritionFacts;
  origin: string;
  volume: string;
  priceSingle: number;
  pricePack: number;
}

function proxySheetUrl(originalUrl: string): string {
  return `https://images.higgs.ai/?default=1&output=webp&w=2048&q=85&url=${encodeURIComponent(
    originalUrl
  )}`;
}

const BERRY_SHEET = proxySheetUrl(
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_053958_8803e421-29b1-4c24-8efd-54cae3f479b4.png'
);
const BANANA_SHEET = proxySheetUrl(
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_053958_6cf14029-4bce-4c9a-b9fc-1c5b185082e3.png'
);
const STRAWBERRY_SHEET = proxySheetUrl(
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261117_055135_cbfb5a8d-c52b-4358-a6ee-d941c6c42285.png'
);

export function formatNaira(amount: number): string {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export const FLOOR_SHADOWS: ShadowSpec[] = [
  { id: 'left-fruit', cx: 345, cy: 650, w: 170, h: 24 },
  { id: 'bottle', cx: 720, cy: 708, w: 320, h: 30 },
  { id: 'right-fruit', cx: 1318, cy: 638, w: 160, h: 22 },
  { id: 'bottom-right-fruit', cx: 1045, cy: 760, w: 150, h: 22 },
];

export const LAYER_PARALLAX_FACTORS = {
  word: 0.4,
  shadow: 0.3,
  bottle: 0.15,
  fruit: 0.55,
  corner: 0.75,
} as const;

export const FLAVOURS: FlavourSpec[] = [
  {
    id: 'berry',
    name: 'Berry',
    backdrop: '#C2B0DC',
    sheetUrl: BERRY_SHEET,
    items: {
      1: { bx: 1209, by: 272, bw: 569, bh: 573 },
      2: { bx: 265, by: 1230, bw: 579, bh: 572 },
      3: { bx: 1192, by: 1192, bw: 626, bh: 641 },
    },
    cutout: {
      src: '/assets/agbalumo/berry.png',
      x: 561,
      y: 140,
      w: 318,
      h: 562,
    },
    fruits: [
      { id: 'b1', label: 'blueberry top-left', item: 2, x: 383, y: 178, w: 104, rotation: 0, mirror: false, layer: 'fruit', bobDur: 3.6, bobDelay: -1.1 },
      { id: 'b2', label: 'blackberry upper-right', item: 3, x: 960, y: 232, w: 118, rotation: 0, mirror: false, layer: 'fruit', bobDur: 4.3, bobDelay: -2.7 },
      { id: 'b3', label: 'raspberry mid-left', item: 1, x: 295, y: 478, w: 129, rotation: -8, mirror: false, layer: 'fruit', bobDur: 3.9, bobDelay: -0.4 },
      { id: 'b4', label: 'raspberry far-right', item: 1, x: 1247, y: 455, w: 123, rotation: 15, mirror: false, layer: 'fruit', bobDur: 4.7, bobDelay: -3.2 },
      { id: 'b5', label: 'blueberry lower-right', item: 2, x: 968, y: 590, w: 110, rotation: 30, mirror: false, layer: 'fruit', bobDur: 3.4, bobDelay: -1.9 },
      { id: 'b6', label: 'raspberry corner-bl', item: 1, x: -15, y: 590, w: 255, rotation: 0, mirror: false, layer: 'corner', bobDur: 4.8, bobDelay: -2.1 },
      { id: 'b7', label: 'blackberry corner-tr', item: 3, x: 1282, y: 40, w: 200, rotation: 0, mirror: false, layer: 'corner', bobDur: 4.2, bobDelay: -3.6 },
    ],
    categories: ['Refreshing', 'Creamy'],
    blendTitle: 'Acai Berry Velvet',
    tagline: 'Organic Amazonian acai, banana coins & wild blackberry.',
    ingredients: 'Thick-blended acai, crushed blackberries, banana slices, chia & toasted oats',
    ingredientList: [
      'Organic Amazonian acai berry puree (42%)',
      'Wild blackberries & whole blueberries',
      'Ripe Cavendish banana slices',
      'Black chia seeds & toasted wholegrain oat crumble',
      'Fresh garden mint',
    ],
    allergens: 'Contains oats (gluten-free certified). Prepared in a kitchen that also handles tree nuts.',
    nutritionSummary: '245 kcal · 6g fiber · 0g refined sugar',
    nutritionFacts: {
      servingSize: '420 ml',
      calories: '245 kcal',
      sugar: '18 g (natural)',
      protein: '6 g',
    },
    origin: 'Freshly blended · Antioxidant rich',
    volume: '420 ml pour',
    priceSingle: 12500,
    pricePack: 20000,
  },
  {
    id: 'mango',
    name: 'Mango',
    backdrop: '#E59D77',
    sheetUrl: BERRY_SHEET,
    items: {
      1: { bx: 1209, by: 272, bw: 569, bh: 573 },
      2: { bx: 265, by: 1230, bw: 579, bh: 572 },
      3: { bx: 1192, by: 1192, bw: 626, bh: 641 },
    },
    cutout: {
      src: '/assets/agbalumo/mango.png',
      x: 571,
      y: 140,
      w: 298,
      h: 562,
    },
    fruits: [
      { id: 'm1', label: 'blueberry top-left', item: 2, x: 383, y: 178, w: 104, rotation: -12, mirror: false, layer: 'fruit', bobDur: 4.0, bobDelay: -0.9 },
      { id: 'm2', label: 'blueberry upper-right', item: 2, x: 960, y: 232, w: 114, rotation: 18, mirror: true, layer: 'fruit', bobDur: 3.5, bobDelay: -2.3 },
      { id: 'm3', label: 'blackberry mid-left', item: 3, x: 295, y: 478, w: 124, rotation: -8, mirror: false, layer: 'fruit', bobDur: 4.5, bobDelay: -1.6 },
      { id: 'm4', label: 'blueberry far-right', item: 2, x: 1247, y: 455, w: 118, rotation: 15, mirror: false, layer: 'fruit', bobDur: 3.8, bobDelay: -3.1 },
      { id: 'm5', label: 'blackberry lower-right', item: 3, x: 968, y: 590, w: 112, rotation: 24, mirror: false, layer: 'fruit', bobDur: 4.3, bobDelay: -0.5 },
      { id: 'm6', label: 'blueberry corner-bl', item: 2, x: -15, y: 590, w: 245, rotation: 0, mirror: false, layer: 'corner', bobDur: 4.9, bobDelay: -2.5 },
      { id: 'm7', label: 'blackberry corner-tr', item: 3, x: 1282, y: 40, w: 200, rotation: 0, mirror: false, layer: 'corner', bobDur: 3.7, bobDelay: -1.4 },
    ],
    categories: ['Tropical', 'Refreshing'],
    blendTitle: 'Blueberry Mango Tango',
    tagline: 'Swirled wild blueberry & Alphonso mango nectar.',
    ingredients: 'Alphonso mango wedges, wild blueberry puree, garden mint, crushed ice',
    ingredientList: [
      'Sun-ripened Alphonso mango flesh (54%)',
      'Crushed wild blueberry swirl',
      'Pressed white coconut water',
      'Fresh lime juice & bruised mint leaves',
    ],
    allergens: 'Free from top 9 major allergens (contains coconut). 100% dairy-free & vegan.',
    nutritionSummary: '210 kcal · 110% Vitamin C · Dairy-free',
    nutritionFacts: {
      servingSize: '420 ml',
      calories: '210 kcal',
      sugar: '22 g (natural)',
      protein: '3 g',
    },
    origin: 'Small-batch spun · Zero syrups',
    volume: '420 ml pour',
    priceSingle: 13500,
    pricePack: 20000,
  },
  {
    id: 'banana',
    name: 'Banana',
    backdrop: '#C7A984',
    sheetUrl: BANANA_SHEET,
    items: {
      1: { bx: 1205, by: 228, bw: 596, bh: 597 },
      2: { bx: 230, by: 1181, bw: 624, bh: 648 },
      3: { bx: 1193, by: 1182, bw: 646, bh: 659 },
    },
    cutout: {
      src: '/assets/agbalumo/banana.png',
      x: 602,
      y: 94,
      w: 351,
      h: 610,
    },
    fruits: [
      { id: 'n1', label: 'angled coin top-left', item: 1, x: 387, y: 147, w: 123, rotation: 0, mirror: false, layer: 'fruit', bobDur: 3.7, bobDelay: -2.0 },
      { id: 'n2', label: 'chunk upper-right', item: 2, x: 970, y: 223, w: 136, rotation: -10, mirror: true, layer: 'fruit', bobDur: 4.5, bobDelay: -0.7 },
      { id: 'n3', label: 'face-on coin mid-left', item: 3, x: 298, y: 483, w: 132, rotation: 15, mirror: false, layer: 'fruit', bobDur: 3.3, bobDelay: -3.1 },
      { id: 'n4', label: 'chunk far-right', item: 2, x: 1245, y: 462, w: 150, rotation: 20, mirror: false, layer: 'fruit', bobDur: 4.8, bobDelay: -1.4 },
      { id: 'n5', label: 'face-on coin lower-right', item: 3, x: 950, y: 582, w: 130, rotation: -12, mirror: false, layer: 'fruit', bobDur: 4.0, bobDelay: -2.6 },
      { id: 'n6', label: 'face-on coin corner-bl', item: 3, x: 0, y: 585, w: 235, rotation: 0, mirror: false, layer: 'corner', bobDur: 4.6, bobDelay: -0.9 },
      { id: 'n7', label: 'angled coin corner-tr', item: 1, x: 1280, y: 30, w: 190, rotation: 0, mirror: false, layer: 'corner', bobDur: 3.9, bobDelay: -3.5 },
    ],
    categories: ['Creamy'],
    blendTitle: 'Cacao Banana Reserve',
    tagline: 'Roasted West African cacao, caramelized banana & oats.',
    ingredients: '70% single-origin cacao, ripe Cavendish banana, rolled oats, dark chocolate',
    ingredientList: [
      'Roasted Nigerian single-origin cacao nibs & dark chocolate drizzle',
      'Frozen caramelized Cavendish bananas',
      'Cold-pressed wholegrain oat milk',
      'Crushed roasted hazelnuts & rolled oats',
      'Pinch of sea salt & Madagascar vanilla',
    ],
    allergens: 'Contains tree nuts (hazelnuts) and oats. Vegan & dairy-free.',
    nutritionSummary: '295 kcal · 8g plant protein · Iron-rich cacao',
    nutritionFacts: {
      servingSize: '420 ml',
      calories: '295 kcal',
      sugar: '19 g (natural)',
      protein: '8 g',
    },
    origin: 'Creamy plant-based · Rich cocoa',
    volume: '420 ml pour',
    priceSingle: 11500,
    pricePack: 19000,
  },
  {
    id: 'strawberry',
    name: 'Strawberry',
    backdrop: '#E9A2B5',
    sheetUrl: STRAWBERRY_SHEET,
    items: {
      1: { bx: 1190, by: 216, bw: 561, bh: 653 },
      2: { bx: 257, by: 1168, bw: 604, bh: 662 },
      3: { bx: 1240, by: 1169, bw: 632, bh: 686 },
    },
    cutout: {
      src: '/assets/agbalumo/strawberry.png',
      x: 600,
      y: 90,
      w: 272,
      h: 612,
    },
    fruits: [
      { id: 's1', label: 'whole top-left', item: 1, x: 372, y: 142, w: 128, rotation: 0, mirror: false, layer: 'fruit', bobDur: 4.2, bobDelay: -1.6 },
      { id: 's2', label: 'half upper-right', item: 2, x: 955, y: 225, w: 117, rotation: 20, mirror: false, layer: 'fruit', bobDur: 3.4, bobDelay: -2.9 },
      { id: 's3', label: 'tilted whole mid-left', item: 3, x: 290, y: 455, w: 140, rotation: -10, mirror: false, layer: 'fruit', bobDur: 4.7, bobDelay: -0.5 },
      { id: 's4', label: 'tilted whole far-right', item: 3, x: 1250, y: 432, w: 135, rotation: 15, mirror: false, layer: 'fruit', bobDur: 3.8, bobDelay: -2.2 },
      { id: 's5', label: 'half lower-right', item: 2, x: 962, y: 558, w: 146, rotation: -15, mirror: false, layer: 'fruit', bobDur: 4.4, bobDelay: -3.7 },
      { id: 's6', label: 'whole corner-bl', item: 1, x: -10, y: 555, w: 245, rotation: 0, mirror: false, layer: 'corner', bobDur: 4.9, bobDelay: -1.0 },
      { id: 's7', label: 'whole corner-tr', item: 1, x: 1285, y: 35, w: 200, rotation: 20, mirror: false, layer: 'corner', bobDur: 3.6, bobDelay: -2.5 },
    ],
    categories: ['Refreshing', 'Tropical'],
    blendTitle: 'Crimson Berry Mason',
    tagline: 'Vine-ripened strawberries, tart raspberry & sweet banana.',
    ingredients: 'Crushed strawberries, red raspberries, banana coin, chilled coconut water',
    ingredientList: [
      'Hand-picked red strawberries (48%)',
      'Tart summer raspberries',
      'Sweet banana coins',
      'Chilled coconut water & organic date nectar',
    ],
    allergens: 'Free from dairy, soy, gluten, and nuts (contains coconut).',
    nutritionSummary: '195 kcal · 5g fiber · 100% real fruit',
    nutritionFacts: {
      servingSize: '420 ml',
      calories: '195 kcal',
      sugar: '17 g (natural)',
      protein: '3 g',
    },
    origin: '100% real fruit · Hand-finished',
    volume: '420 ml pour',
    priceSingle: 14000,
    pricePack: 20000,
  },
];
