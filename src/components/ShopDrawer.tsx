import React, { useEffect, useState } from 'react';
import { X, Plus, Check, ArrowUpRight, ChevronDown, Star } from 'lucide-react';
import {
  FlavourSpec,
  FLAVOURS,
  SMOOTHIE_CATEGORIES,
  SmoothieCategory,
  formatNaira,
} from '../data/flavours';

export interface CartItemInput {
  id: string;
  name: string;
  variant: string;
  price: number;
  accentColor: string;
  imageUrl?: string;
}

export interface FlavourReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

type ReviewStore = Record<FlavourSpec['id'], FlavourReview[]>;

const REVIEWS_STORAGE_KEY = 'agbalumo_flavour_reviews_v1';

const INITIAL_REVIEWS: ReviewStore = {
  berry: [
    {
      id: 'rev-berry-1',
      author: 'Tolu A.',
      rating: 5,
      comment: 'Thick, tart, and genuinely refreshing. The chia crunch on top makes it.',
      date: '2 days ago',
    },
    {
      id: 'rev-berry-2',
      author: 'Chidi N.',
      rating: 4,
      comment: 'Not overly sweet at all—tastes like real crushed blackberries.',
      date: '5 days ago',
    },
  ],
  mango: [
    {
      id: 'rev-mango-1',
      author: 'Amaka O.',
      rating: 5,
      comment: 'Bright mango up front with a cool blueberry finish. Best midday pour.',
      date: '1 day ago',
    },
    {
      id: 'rev-mango-2',
      author: 'Seyi K.',
      rating: 5,
      comment: 'Super smooth texture and the fresh mint cuts through the richness.',
      date: '4 days ago',
    },
  ],
  banana: [
    {
      id: 'rev-banana-1',
      author: 'Zainab M.',
      rating: 5,
      comment: 'Tastes like a rich cacao dessert without any heavy dairy crash.',
      date: '3 days ago',
    },
    {
      id: 'rev-banana-2',
      author: 'Dapo E.',
      rating: 4,
      comment: 'Love the toasted hazelnut & cacao nib texture on top.',
      date: '1 week ago',
    },
  ],
  strawberry: [
    {
      id: 'rev-strawberry-1',
      author: 'Nneka U.',
      rating: 5,
      comment: 'Pure summer strawberry flavour with just the right raspberry tang.',
      date: '2 days ago',
    },
    {
      id: 'rev-strawberry-2',
      author: 'Femi B.',
      rating: 4,
      comment: 'Light, crisp, and chilled perfectly on arrival.',
      date: '6 days ago',
    },
  ],
};

function loadReviews(): ReviewStore {
  try {
    const raw = window.localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return INITIAL_REVIEWS;
    const parsed = JSON.parse(raw) as Partial<ReviewStore>;
    return {
      berry: Array.isArray(parsed.berry) ? parsed.berry : INITIAL_REVIEWS.berry,
      mango: Array.isArray(parsed.mango) ? parsed.mango : INITIAL_REVIEWS.mango,
      banana: Array.isArray(parsed.banana) ? parsed.banana : INITIAL_REVIEWS.banana,
      strawberry: Array.isArray(parsed.strawberry) ? parsed.strawberry : INITIAL_REVIEWS.strawberry,
    };
  } catch {
    return INITIAL_REVIEWS;
  }
}

interface ShopDrawerProps {
  isOpen: boolean;
  activeFlavour: FlavourSpec;
  activeCategory: SmoothieCategory;
  onSelectCategory: (category: SmoothieCategory) => void;
  onSelectFlavour: (index: number) => void;
  onAddToCart: (item: CartItemInput) => void;
  onOpenCart: () => void;
  cartCount: number;
  onClose: () => void;
}

export const ShopDrawer: React.FC<ShopDrawerProps> = ({
  isOpen,
  activeFlavour,
  activeCategory,
  onSelectCategory,
  onSelectFlavour,
  onAddToCart,
  onOpenCart,
  cartCount,
  onClose,
}) => {
  const [packMode, setPackMode] = useState<'single' | 'pack'>('single');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});

  const [reviewsByFlavour, setReviewsByFlavour] = useState<ReviewStore>(() => loadReviews());
  const [ratingInput, setRatingInput] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [authorInput, setAuthorInput] = useState<string>('');
  const [commentInput, setCommentInput] = useState<string>('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(reviewsByFlavour));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviewsByFlavour]);

  useEffect(() => {
    setReviewError(null);
    setReviewSuccess(false);
  }, [activeFlavour.id]);

  if (!isOpen) return null;

  const toggleAccordion = (key: string) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const triggerAddedFeedback = (id: string) => {
    setJustAddedId(id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === id ? null : curr));
    }, 1200);
  };

  const handleAddActive = () => {
    const isPack = packMode === 'pack';
    const itemId = `${activeFlavour.id}-${packMode}`;
    onAddToCart({
      id: itemId,
      name: activeFlavour.blendTitle,
      variant: isPack ? `Duo Pack · 2 × ${activeFlavour.volume}` : `Single Jar · ${activeFlavour.volume}`,
      price: isPack ? activeFlavour.pricePack : activeFlavour.priceSingle,
      accentColor: activeFlavour.backdrop,
      imageUrl: activeFlavour.cutout.src,
    });
    triggerAddedFeedback(itemId);
  };

  const handleAddCollectionItem = (flavour: FlavourSpec) => {
    const itemId = `${flavour.id}-single`;
    onAddToCart({
      id: itemId,
      name: flavour.blendTitle,
      variant: `Single Jar · ${flavour.volume}`,
      price: flavour.priceSingle,
      accentColor: flavour.backdrop,
      imageUrl: flavour.cutout.src,
    });
    triggerAddedFeedback(flavour.id);
  };

  const getFlavourStats = (id: FlavourSpec['id']) => {
    const list = reviewsByFlavour[id] ?? [];
    if (list.length === 0) return { avg: 0, count: 0 };
    const sum = list.reduce((acc, r) => acc + r.rating, 0);
    return { avg: sum / list.length, count: list.length };
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedComment = commentInput.trim();
    if (ratingInput < 1 || ratingInput > 5) {
      setReviewError('Please choose a rating between 1 and 5 stars.');
      return;
    }
    if (!trimmedComment) {
      setReviewError('Please write a short comment before posting.');
      return;
    }

    const newReview: FlavourReview = {
      id: `rev-${Date.now()}`,
      author: authorInput.trim() || 'Guest',
      rating: ratingInput,
      comment: trimmedComment,
      date: 'Just now',
    };

    setReviewsByFlavour((prev) => ({
      ...prev,
      [activeFlavour.id]: [newReview, ...(prev[activeFlavour.id] ?? [])],
    }));
    setCommentInput('');
    setAuthorInput('');
    setRatingInput(5);
    setReviewError(null);
    setReviewSuccess(true);
    window.setTimeout(() => setReviewSuccess(false), 2200);
  };

  const visibleFlavours =
    activeCategory === 'All'
      ? FLAVOURS
      : FLAVOURS.filter((f) => f.categories.includes(activeCategory));

  const activeItemId = `${activeFlavour.id}-${packMode}`;
  const activeReviews = reviewsByFlavour[activeFlavour.id] ?? [];
  const activeStats = getFlavourStats(activeFlavour.id);
  const featuredAccordionOpen = !!openAccordions[`featured-${activeFlavour.id}`];
  const displayStars = hoverRating ?? ratingInput;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shop Agbalumo smoothies"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-[540px] flex-col bg-[#FAF9F6] text-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/8 px-6 py-5">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-zinc-500 uppercase">
              Agbalumo Bar
            </p>
            <h2 className="mt-0.5 text-xl font-semibold tracking-tight text-zinc-900">
              Signature Pours &amp; Packs
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {cartCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCart();
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-black/10 px-3 text-xs font-semibold tracking-wide text-zinc-900 transition-colors hover:bg-black/5 whitespace-nowrap shrink-0 tabular-nums"
              >
                Cart ({cartCount})
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shop drawer"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-black/5 hover:text-zinc-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* Flavour selector bar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-500">Featured Blend</span>
            <div className="flex items-center gap-1 rounded-lg bg-black/[0.04] p-1">
              {visibleFlavours.map((flavour) => {
                const realIdx = FLAVOURS.findIndex((f) => f.id === flavour.id);
                const isSelected = flavour.id === activeFlavour.id;
                return (
                  <button
                    key={flavour.id}
                    type="button"
                    onClick={() => onSelectFlavour(realIdx)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-white text-zinc-900 shadow-sm'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {flavour.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Blend Featured Card */}
          <div className="border-b border-black/8 pb-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-[164px_1fr]">
              <div
                className="flex h-[218px] items-center justify-center rounded-xl p-4 transition-colors duration-300"
                style={{ backgroundColor: activeFlavour.backdrop }}
              >
                <img
                  src={activeFlavour.cutout.src}
                  alt={activeFlavour.blendTitle}
                  referrerPolicy="no-referrer"
                  className="h-full w-auto object-contain drop-shadow-[0_12px_20px_rgba(32,18,48,0.22)]"
                />
              </div>

              <div className="flex flex-col justify-between">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-semibold text-zinc-900">
                      {activeFlavour.blendTitle}
                    </h3>
                    <span className="text-base font-semibold text-zinc-900 tabular-nums shrink-0">
                      {formatNaira(
                        packMode === 'pack'
                          ? activeFlavour.pricePack
                          : activeFlavour.priceSingle
                      )}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500 tabular-nums">
                    <span className="inline-flex items-center gap-1 font-medium text-zinc-800">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {activeStats.avg.toFixed(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {activeStats.count} {activeStats.count === 1 ? 'review' : 'reviews'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeFlavour.volume}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                    {activeFlavour.tagline}
                  </p>
                  <p className="mt-2 text-xs text-zinc-500">
                    {activeFlavour.categories.join(' · ')} <span aria-hidden="true">·</span>{' '}
                    {activeFlavour.origin}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center rounded-lg bg-black/[0.04] p-1">
                    <button
                      type="button"
                      onClick={() => setPackMode('single')}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                        packMode === 'single'
                          ? 'bg-white text-zinc-900 shadow-sm'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      Single · {formatNaira(activeFlavour.priceSingle)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPackMode('pack')}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                        packMode === 'pack'
                          ? 'bg-white text-zinc-900 shadow-sm'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      Duo · {formatNaira(activeFlavour.pricePack)}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddActive}
                    className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-4 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0"
                  >
                    {justAddedId === activeItemId ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        Add to Cart
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Active Flavour Allergens, Ingredients & Nutritional Facts Accordion */}
            <div className="mt-5 rounded-xl border border-black/8 bg-white">
              <button
                type="button"
                aria-expanded={featuredAccordionOpen}
                aria-controls={`accordion-featured-${activeFlavour.id}`}
                onClick={() => toggleAccordion(`featured-${activeFlavour.id}`)}
                className="flex h-11 w-full items-center justify-between px-4 text-left text-xs font-semibold tracking-wide text-zinc-900 transition-colors hover:bg-black/[0.02]"
              >
                <span>Allergens &amp; Ingredients</span>
                <ChevronDown
                  className={`h-4 w-4 text-zinc-500 transition-transform duration-200 ${
                    featuredAccordionOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {featuredAccordionOpen && (
                <div
                  id={`accordion-featured-${activeFlavour.id}`}
                  className="space-y-4 border-t border-black/8 px-4 py-4 text-xs leading-relaxed text-zinc-600"
                >
                  <div>
                    <p className="font-semibold text-zinc-900">Ingredients</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4">
                      {activeFlavour.ingredientList.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="font-semibold text-zinc-900">Allergen Notice</p>
                    <p className="mt-0.5 text-zinc-600">{activeFlavour.allergens}</p>
                  </div>

                  {/* Nutritional Facts Table */}
                  <div className="overflow-hidden rounded-lg border border-black/8">
                    <div className="flex items-center justify-between bg-black/[0.03] px-3 py-2">
                      <span className="font-semibold text-zinc-900">Nutritional Facts</span>
                      <span className="text-[11px] text-zinc-500 tabular-nums">
                        Per {activeFlavour.nutritionFacts.servingSize} serving
                      </span>
                    </div>
                    <table className="w-full text-left text-xs">
                      <thead className="sr-only">
                        <tr>
                          <th>Nutrient</th>
                          <th>Amount per serving</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/6">
                        <tr>
                          <th scope="row" className="px-3 py-2 font-medium text-zinc-700">
                            Calories
                          </th>
                          <td className="px-3 py-2 text-right font-semibold text-zinc-900 tabular-nums">
                            {activeFlavour.nutritionFacts.calories}
                          </td>
                        </tr>
                        <tr>
                          <th scope="row" className="px-3 py-2 font-medium text-zinc-700">
                            Sugar
                          </th>
                          <td className="px-3 py-2 text-right font-semibold text-zinc-900 tabular-nums">
                            {activeFlavour.nutritionFacts.sugar}
                          </td>
                        </tr>
                        <tr>
                          <th scope="row" className="px-3 py-2 font-medium text-zinc-700">
                            Protein
                          </th>
                          <td className="px-3 py-2 text-right font-semibold text-zinc-900 tabular-nums">
                            {activeFlavour.nutritionFacts.protein}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* All Agbalumo Pours (filtered by header category) */}
          <div className="border-b border-black/8 py-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <h3 className="text-base font-semibold text-zinc-900">
                  {activeCategory === 'All'
                    ? 'All Agbalumo Pours'
                    : `${activeCategory} Pours`}
                </h3>
                <span className="text-xs text-zinc-500 tabular-nums">
                  ({visibleFlavours.length})
                </span>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-black/[0.04] p-1">
                {SMOOTHIE_CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                      activeCategory === category
                        ? 'bg-white text-zinc-900 shadow-sm'
                        : 'text-zinc-600 hover:text-zinc-900'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {visibleFlavours.map((flavour) => {
                const realIdx = FLAVOURS.findIndex((f) => f.id === flavour.id);
                const isAdded = justAddedId === flavour.id;
                const cardKey = `card-${flavour.id}`;
                const isCardAccordionOpen = !!openAccordions[cardKey];
                const stats = getFlavourStats(flavour.id);

                return (
                  <article
                    key={flavour.id}
                    className="group flex flex-col overflow-hidden rounded-xl border border-black/8 bg-white"
                  >
                    <div
                      className="flex aspect-[3/4] w-full items-center justify-center p-5"
                      style={{ backgroundColor: flavour.backdrop }}
                    >
                      <img
                        src={flavour.cutout.src}
                        alt={flavour.blendTitle}
                        referrerPolicy="no-referrer"
                        className="h-full w-auto object-contain drop-shadow-[0_14px_22px_rgba(32,18,48,0.2)] transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h4 className="text-sm font-semibold text-zinc-900">
                            {flavour.blendTitle}
                          </h4>
                          <span className="text-sm font-semibold text-zinc-900 tabular-nums shrink-0">
                            {formatNaira(flavour.priceSingle)}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-xs text-zinc-500 tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            <span className="font-medium text-zinc-700">
                              {stats.avg.toFixed(1)}
                            </span>
                            <span>({stats.count})</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectFlavour(realIdx)}
                            className="font-medium text-zinc-700 underline decoration-black/20 underline-offset-2 hover:text-zinc-900"
                          >
                            Rate blend
                          </button>
                        </div>

                        {/* Per-flavour Allergens, Ingredients & Nutritional Facts Accordion */}
                        <div className="mt-3 border-t border-black/8 pt-2">
                          <button
                            type="button"
                            aria-expanded={isCardAccordionOpen}
                            aria-controls={`accordion-${cardKey}`}
                            onClick={() => toggleAccordion(cardKey)}
                            className="flex h-9 w-full items-center justify-between text-left text-xs font-medium text-zinc-700 hover:text-zinc-900"
                          >
                            <span>Allergens &amp; Ingredients</span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 text-zinc-500 transition-transform duration-200 ${
                                isCardAccordionOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          {isCardAccordionOpen && (
                            <div
                              id={`accordion-${cardKey}`}
                              className="mt-1.5 space-y-2.5 pb-1 text-xs leading-relaxed text-zinc-600"
                            >
                              <p>{flavour.ingredients}.</p>
                              <p className="text-zinc-500">
                                <span className="font-semibold text-zinc-800">Allergens: </span>
                                {flavour.allergens}
                              </p>

                              {/* Nutritional Facts Table */}
                              <div className="overflow-hidden rounded-lg border border-black/8">
                                <div className="flex items-center justify-between bg-black/[0.03] px-2.5 py-1.5 text-[11px]">
                                  <span className="font-semibold text-zinc-900">
                                    Nutritional Facts
                                  </span>
                                  <span className="text-zinc-500 tabular-nums">
                                    {flavour.nutritionFacts.servingSize}
                                  </span>
                                </div>
                                <table className="w-full text-left text-[11px]">
                                  <tbody className="divide-y divide-black/6">
                                    <tr>
                                      <th
                                        scope="row"
                                        className="px-2.5 py-1.5 font-medium text-zinc-700"
                                      >
                                        Calories
                                      </th>
                                      <td className="px-2.5 py-1.5 text-right font-semibold text-zinc-900 tabular-nums">
                                        {flavour.nutritionFacts.calories}
                                      </td>
                                    </tr>
                                    <tr>
                                      <th
                                        scope="row"
                                        className="px-2.5 py-1.5 font-medium text-zinc-700"
                                      >
                                        Sugar
                                      </th>
                                      <td className="px-2.5 py-1.5 text-right font-semibold text-zinc-900 tabular-nums">
                                        {flavour.nutritionFacts.sugar}
                                      </td>
                                    </tr>
                                    <tr>
                                      <th
                                        scope="row"
                                        className="px-2.5 py-1.5 font-medium text-zinc-700"
                                      >
                                        Protein
                                      </th>
                                      <td className="px-2.5 py-1.5 text-right font-semibold text-zinc-900 tabular-nums">
                                        {flavour.nutritionFacts.protein}
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddCollectionItem(flavour)}
                        className="mt-3 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-black/12 bg-white px-3 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-900 hover:text-white whitespace-nowrap shrink-0"
                      >
                        {isAdded ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Added to Cart
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            Add Pour
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* User Reviews & 5-Star Rating Section */}
          <div className="pt-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-zinc-900">
                  Reviews · {activeFlavour.name}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Rate {activeFlavour.blendTitle} out of 5 stars and leave tasting notes.
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900 tabular-nums">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>{activeStats.avg.toFixed(1)}</span>
                <span className="text-xs font-normal text-zinc-500">
                  ({activeStats.count})
                </span>
              </div>
            </div>

            {/* Review Form */}
            <form
              onSubmit={handleReviewSubmit}
              className="mt-4 space-y-3 rounded-xl border border-black/8 bg-white p-4"
              noValidate
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-zinc-700">Your Rating</span>
                <div
                  className="flex items-center gap-1"
                  role="radiogroup"
                  aria-label={`Rate ${activeFlavour.name} out of 5 stars`}
                  onMouseLeave={() => setHoverRating(null)}
                >
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const filled = starValue <= displayStars;
                    return (
                      <button
                        key={starValue}
                        type="button"
                        role="radio"
                        aria-checked={ratingInput === starValue}
                        aria-label={`Rate ${starValue} out of 5 stars`}
                        onMouseEnter={() => setHoverRating(starValue)}
                        onClick={() => setRatingInput(starValue)}
                        className="flex h-8 w-8 items-center justify-center rounded-md transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-zinc-900"
                      >
                        <Star
                          className={`h-5 w-5 transition-colors ${
                            filled
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-zinc-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="review-author" className="sr-only">
                  Your name
                </label>
                <input
                  id="review-author"
                  type="text"
                  value={authorInput}
                  onChange={(e) => setAuthorInput(e.target.value)}
                  placeholder="Your name (optional)"
                  maxLength={40}
                  className="h-9 w-full rounded-lg border border-black/12 bg-[#FAF9F6] px-3 text-xs text-zinc-900 outline-none focus:border-zinc-900"
                />
              </div>

              <div>
                <label htmlFor="review-comment" className="sr-only">
                  Your review comment
                </label>
                <textarea
                  id="review-comment"
                  rows={2}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder={`How did ${activeFlavour.blendTitle} taste?`}
                  maxLength={220}
                  className="w-full resize-none rounded-lg border border-black/12 bg-[#FAF9F6] px-3 py-2 text-xs leading-relaxed text-zinc-900 outline-none focus:border-zinc-900"
                />
              </div>

              {reviewError && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {reviewError}
                </p>
              )}

              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-zinc-400 tabular-nums">
                  {commentInput.length}/220
                </span>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0"
                >
                  {reviewSuccess ? 'Posted' : 'Post Review'}
                </button>
              </div>
            </form>

            {/* Review Feed */}
            <ul className="mt-4 divide-y divide-black/8">
              {activeReviews.map((review) => (
                <li key={review.id} className="py-3.5 first:pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-zinc-900">
                        {review.author}
                      </span>
                      <span aria-hidden="true" className="text-zinc-300">
                        ·
                      </span>
                      <span className="text-xs text-zinc-400">{review.date}</span>
                    </div>
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`h-3.5 w-3.5 ${
                            s <= review.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-zinc-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                    {review.comment}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
