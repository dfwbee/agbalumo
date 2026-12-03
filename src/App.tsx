import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import {
  FLAVOURS,
  FLOOR_SHADOWS,
  LAYER_PARALLAX_FACTORS,
  SMOOTHIE_CATEGORIES,
  SmoothieCategory,
} from './data/flavours';
import { computeWordLayout, coverProgress, easeOutQuad } from './utils/coverMath';
import { ShopDrawer, CartItemInput } from './components/ShopDrawer';
import { CartDrawer, CartEntry } from './components/CartDrawer';
import { RegisterModal } from './components/RegisterModal';

type LayerKey = keyof typeof LAYER_PARALLAX_FACTORS;
type ActiveOverlay = 'shop' | 'cart' | 'register' | null;

const LAYER_KEYS: LayerKey[] = ['word', 'shadow', 'bottle', 'fruit', 'corner'];
const WIPE_DURATION_MS = 970;
const AUTOPLAY_INTERVAL_MS = 2600;
const INTERACTION_PAUSE_MS = 6000;

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeCategory, setActiveCategory] = useState<SmoothieCategory>('All');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<ActiveOverlay>(null);
  const [cartItems, setCartItems] = useState<CartEntry[]>([]);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const uiLayerRef = useRef<HTMLDivElement | null>(null);
  const filterWrapRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const layerRefs = useRef<Record<number, Partial<Record<LayerKey, HTMLDivElement | null>>>>({});
  const wordRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const underlineRef = useRef<HTMLDivElement | null>(null);

  const activeIndexRef = useRef(0);
  const activeCategoryRef = useRef<SmoothieCategory>('All');
  const isTransitioningRef = useRef(false);
  const lastInteractionRef = useRef<number>(0);
  const uRef = useRef(1);
  const rafRef = useRef<number | null>(null);
  const overlayRef = useRef<ActiveOverlay>(null);
  const pointerStartRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const reducedMotionRef = useRef(false);

  overlayRef.current = activeOverlay;
  activeCategoryRef.current = activeCategory;

  const filteredIndices = useMemo(() => {
    if (activeCategory === 'All') {
      return FLAVOURS.map((_, idx) => idx);
    }
    return FLAVOURS.reduce<number[]>((acc, flavour, idx) => {
      if (flavour.categories.includes(activeCategory)) acc.push(idx);
      return acc;
    }, []);
  }, [activeCategory]);

  const filteredIndicesRef = useRef<number[]>(filteredIndices);
  filteredIndicesRef.current = filteredIndices;

  const setLayerRef = useCallback(
    (slideIdx: number, key: LayerKey) => (el: HTMLDivElement | null) => {
      if (!layerRefs.current[slideIdx]) {
        layerRefs.current[slideIdx] = {};
      }
      layerRefs.current[slideIdx][key] = el;
    },
    []
  );

  const updateUnderline = useCallback((idx: number) => {
    const tabEl = tabRefs.current[idx];
    const barEl = underlineRef.current;
    if (!tabEl || !barEl) {
      if (barEl) barEl.style.width = '0px';
      return;
    }
    barEl.style.transform = `translateX(${tabEl.offsetLeft}px)`;
    barEl.style.width = `${tabEl.offsetWidth}px`;
  }, []);

  const layoutScene = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw <= 820 || vh > vw;

    const u = isMobile
      ? Math.max(0.1, Math.min(vw / 640, (vh - 200) / 620))
      : Math.min(vw / 1440, vh / 900);
    const fy = isMobile ? 8 : 0;

    uRef.current = u;

    const root = document.documentElement;
    root.style.setProperty('--u', `${u}px`);
    root.style.setProperty('--fy', `${fy}px`);
    root.classList.toggle('is-mobile', isMobile);

    FLAVOURS.forEach((flavour, i) => {
      const wordEl = wordRefs.current[i];
      if (!wordEl) return;
      const metrics = computeWordLayout(flavour.name, isMobile, vw, u);
      wordEl.style.fontSize = `calc(${metrics.fontSizeDesignPx} * var(--u))`;
      wordEl.style.letterSpacing = `${metrics.letterSpacingEm}em`;
      wordEl.style.top = `calc(${metrics.topDesignPx} * var(--u))`;
    });

    updateUnderline(activeIndexRef.current);
  }, [updateUnderline]);

  // Preload all transparent Agbalumo cup cutouts and floating fruit sheets
  useEffect(() => {
    FLAVOURS.forEach((flavour) => {
      const cutoutImg = new Image();
      cutoutImg.src = flavour.cutout.src;

      const sheetImg = new Image();
      sheetImg.src = flavour.sheetUrl;
    });
  }, []);

  // Close filter dropdown on outside click
  useEffect(() => {
    if (!filterMenuOpen) return;
    const handleDocPointerDown = (e: PointerEvent) => {
      if (filterWrapRef.current && !filterWrapRef.current.contains(e.target as Node)) {
        setFilterMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleDocPointerDown);
    return () => window.removeEventListener('pointerdown', handleDocPointerDown);
  }, [filterMenuOpen]);

  // Sync underline whenever category filter updates visible tabs
  useLayoutEffect(() => {
    requestAnimationFrame(() => updateUnderline(activeIndexRef.current));
  }, [activeCategory, updateUnderline]);

  // Initial layout + resize listener
  useLayoutEffect(() => {
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    layoutScene();
    document.body.style.backgroundColor = FLAVOURS[0].backdrop;

    const handleResize = () => {
      layoutScene();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [layoutScene]);

  // Opening sequence: wait for document.fonts.ready with 3s failsafe
  useEffect(() => {
    const uiEl = uiLayerRef.current;
    const firstLayers = layerRefs.current[0];
    let revealed = false;

    if (reducedMotionRef.current) {
      uiEl?.classList.add('is-instant');
      layoutScene();
      return;
    }

    const initialFrameW = 1440 * uRef.current;
    if (firstLayers) {
      LAYER_KEYS.forEach((key) => {
        const el = firstLayers[key];
        if (el) {
          el.style.transform = `translate3d(${LAYER_PARALLAX_FACTORS[key] * initialFrameW}px, 0, 0)`;
        }
      });
    }

    const runReveal = () => {
      if (revealed) return;
      revealed = true;
      layoutScene();

      const frameW = 1440 * uRef.current;
      if (firstLayers) {
        LAYER_KEYS.forEach((key) => {
          const el = firstLayers[key];
          if (!el) return;
          const startX = LAYER_PARALLAX_FACTORS[key] * frameW;
          el.style.transform = '';
          el.animate(
            [
              { transform: `translate3d(${startX}px, 0, 0)` },
              { transform: 'translate3d(0, 0, 0)' },
            ],
            {
              duration: 900,
              easing: 'cubic-bezier(0.22, 0.8, 0.3, 1)',
              fill: 'none',
            }
          );
        });
      }

      uiEl?.classList.add('is-revealed');
      requestAnimationFrame(() => updateUnderline(activeIndexRef.current));
    };

    const failsafeTimer = window.setTimeout(runReveal, 3000);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(runReveal).catch(runReveal);
    } else {
      runReveal();
    }

    return () => {
      window.clearTimeout(failsafeTimer);
    };
  }, [layoutScene, updateUnderline]);

  const goToFlavour = useCallback(
    (targetIndex: number, dirOverride?: 1 | -1, isAutoplay = false) => {
      const normalizedIndex =
        ((targetIndex % FLAVOURS.length) + FLAVOURS.length) % FLAVOURS.length;

      if (isTransitioningRef.current || normalizedIndex === activeIndexRef.current) {
        return;
      }

      if (!isAutoplay) {
        lastInteractionRef.current = performance.now();
      }

      const fromIdx = activeIndexRef.current;
      const toIdx = normalizedIndex;
      const dir: 1 | -1 = dirOverride ?? (toIdx > fromIdx ? 1 : -1);

      const slideA = slideRefs.current[fromIdx];
      const slideB = slideRefs.current[toIdx];
      const layersA = layerRefs.current[fromIdx];
      const layersB = layerRefs.current[toIdx];

      activeIndexRef.current = toIdx;
      setActiveIndex(toIdx);
      requestAnimationFrame(() => updateUnderline(toIdx));
      document.body.style.backgroundColor = FLAVOURS[toIdx].backdrop;

      if (!slideA || !slideB || !layersA || !layersB) return;

      const prefersReduced =
        reducedMotionRef.current ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        slideA.classList.remove('is-active', 'is-under');
        slideB.classList.remove('is-under');
        slideB.classList.add('is-active');
        return;
      }

      isTransitioningRef.current = true;

      slideA.classList.add('is-active');
      slideA.classList.remove('is-under');
      slideB.classList.remove('is-active');
      slideB.classList.add('is-under');

      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = elapsed / WIPE_DURATION_MS;
        const frameWidth = 1440 * uRef.current;

        const clampedT = Math.min(1, t);
        const c = coverProgress(clampedT);
        slideA.style.clipPath =
          dir > 0
            ? `inset(0 ${c * 100}% 0 0)`
            : `inset(0 0 0 ${c * 100}%)`;

        const driftX = -dir * c * 0.14 * frameWidth;
        LAYER_KEYS.forEach((key) => {
          const el = layersA[key];
          if (el) {
            el.style.transform = `translate3d(${driftX}px, 0, 0)`;
          }
        });

        const rawParallax = (t - 0.5) / 0.42;
        const k = easeOutQuad(rawParallax);
        LAYER_KEYS.forEach((key) => {
          const el = layersB[key];
          if (el) {
            const offsetX = dir * (1 - k) * LAYER_PARALLAX_FACTORS[key] * frameWidth;
            el.style.transform = `translate3d(${offsetX}px, 0, 0)`;
          }
        });

        if (t < 1 || rawParallax < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          slideA.style.clipPath = '';
          slideB.style.clipPath = '';
          LAYER_KEYS.forEach((key) => {
            const elA = layersA[key];
            const elB = layersB[key];
            if (elA) elA.style.transform = '';
            if (elB) elB.style.transform = '';
          });
          slideA.classList.remove('is-active', 'is-under');
          slideB.classList.remove('is-under');
          slideB.classList.add('is-active');
          isTransitioningRef.current = false;
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [updateUnderline]
  );

  const stepFiltered = useCallback(
    (delta: 1 | -1, isAutoplay = false) => {
      const pool = filteredIndicesRef.current;
      if (pool.length <= 1) return;
      const pos = pool.indexOf(activeIndexRef.current);
      const nextPos =
        pos === -1 ? 0 : (pos + delta + pool.length) % pool.length;
      goToFlavour(pool[nextPos], delta, isAutoplay);
    },
    [goToFlavour]
  );

  const handleSelectCategory = useCallback(
    (category: SmoothieCategory) => {
      lastInteractionRef.current = performance.now();
      setActiveCategory(category);
      setFilterMenuOpen(false);

      const matching =
        category === 'All'
          ? FLAVOURS.map((_, idx) => idx)
          : FLAVOURS.reduce<number[]>((acc, f, idx) => {
              if (f.categories.includes(category)) acc.push(idx);
              return acc;
            }, []);

      if (matching.length > 0 && !matching.includes(activeIndexRef.current)) {
        const target = matching[0];
        const dir: 1 | -1 = target > activeIndexRef.current ? 1 : -1;
        goToFlavour(target, dir);
      }
    },
    [goToFlavour]
  );

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Autoplay: every 2600ms if visible, no overlay open, and 6s since last user interaction
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (overlayRef.current !== null) return;
      if (isTransitioningRef.current) return;
      if (lastInteractionRef.current > 0 && performance.now() - lastInteractionRef.current < INTERACTION_PAUSE_MS) {
        return;
      }
      stepFiltered(1, true);
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [stepFiltered]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (filterMenuOpen) {
          setFilterMenuOpen(false);
          return;
        }
        if (overlayRef.current !== null) {
          setActiveOverlay(null);
          return;
        }
      }
      if (overlayRef.current !== null) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepFiltered(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepFiltered(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filterMenuOpen, stepFiltered]);

  // Pointer swipe/drag across stage
  useEffect(() => {
    const handlePointerUp = (e: PointerEvent) => {
      const start = pointerStartRef.current;
      if (!start || start.id !== e.pointerId) return;
      pointerStartRef.current = null;

      if (overlayRef.current !== null) return;

      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) {
          stepFiltered(1);
        } else {
          stepFiltered(-1);
        }
      }
    };

    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [stepFiltered]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (overlayRef.current !== null) return;
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
    };
  };

  // Cart handlers
  const handleAddToCart = (item: CartItemInput) => {
    lastInteractionRef.current = performance.now();
    setCartItems((prev) => {
      const existing = prev.find((entry) => entry.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const activeFlavour = FLAVOURS[activeIndex];

  return (
    <>
      {/* Full-viewport Flavour Stage */}
      <main
        ref={stageRef}
        className="stage"
        aria-label="Agbalumo smoothie flavour showcase"
        onPointerDown={handleStagePointerDown}
      >
        {FLAVOURS.map((flavour, slideIdx) => {
          const sharpFruits = flavour.fruits.filter((f) => f.layer === 'fruit');
          const cornerFruits = flavour.fruits.filter((f) => f.layer === 'corner');

          return (
            <section
              key={flavour.id}
              ref={(el) => {
                slideRefs.current[slideIdx] = el;
              }}
              className={`slide ${slideIdx === 0 ? 'is-active' : ''}`}
              style={{ backgroundColor: flavour.backdrop }}
              aria-hidden={slideIdx !== activeIndex}
            >
              <div className="frame">
                {/* Layer 1: Giant Flavour Word */}
                <div ref={setLayerRef(slideIdx, 'word')} className="layer layer-word">
                  <h1
                    ref={(el) => {
                      wordRefs.current[slideIdx] = el;
                    }}
                    className="flavour-word"
                  >
                    {flavour.name}
                  </h1>
                </div>

                {/* Layer 2: Floor Shadows */}
                <div ref={setLayerRef(slideIdx, 'shadow')} className="layer layer-shadow">
                  {FLOOR_SHADOWS.map((shadow) => (
                    <div
                      key={shadow.id}
                      className="floor-shadow"
                      style={{
                        left: `calc(${shadow.cx} * var(--u))`,
                        top: `calc(${shadow.cy} * var(--u))`,
                        width: `calc(${shadow.w} * var(--u))`,
                        height: `calc(${shadow.h} * var(--u))`,
                      }}
                    />
                  ))}
                </div>

                {/* Layer 3: Centered Transparent Agbalumo Smoothie Cutout */}
                <div ref={setLayerRef(slideIdx, 'bottle')} className="layer layer-bottle">
                  <div
                    role="button"
                    tabIndex={slideIdx === activeIndex ? 0 : -1}
                    aria-label={`Order ${flavour.blendTitle}`}
                    onClick={() => {
                      lastInteractionRef.current = performance.now();
                      setActiveOverlay('shop');
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        lastInteractionRef.current = performance.now();
                        setActiveOverlay('shop');
                      }
                    }}
                    className="hero-cup-wrap"
                    style={{
                      left: `calc(${flavour.cutout.x} * var(--u))`,
                      top: `calc(${flavour.cutout.y} * var(--u))`,
                      width: `calc(${flavour.cutout.w} * var(--u))`,
                      height: `calc(${flavour.cutout.h} * var(--u))`,
                    }}
                  >
                    <img
                      src={flavour.cutout.src}
                      alt={flavour.blendTitle}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      className="hero-cup-img"
                    />
                  </div>
                </div>

                {/* Layer 4: Sharp Mid-Size Fruit Pieces */}
                <div ref={setLayerRef(slideIdx, 'fruit')} className="layer layer-fruit">
                  {sharpFruits.map((piece) => {
                    const box = flavour.items[piece.item];
                    const scale = piece.w / box.bw;
                    const height = box.bh * scale;
                    return (
                      <div
                        key={piece.id}
                        className={`fruit-outer ${piece.mirror ? 'is-mirrored' : ''}`}
                        style={{
                          left: `calc(${piece.x} * var(--u))`,
                          top: `calc(${piece.y} * var(--u))`,
                          width: `calc(${piece.w} * var(--u))`,
                          height: `calc(${height} * var(--u))`,
                        }}
                      >
                        <div
                          className="fruit-inner"
                          style={
                            {
                              backgroundImage: `url(${flavour.sheetUrl})`,
                              backgroundSize: `calc(${2048 * scale} * var(--u)) calc(${2048 * scale} * var(--u))`,
                              backgroundPosition: `calc(${-box.bx * scale} * var(--u)) calc(${-box.by * scale} * var(--u))`,
                              '--rot': `${piece.rotation}deg`,
                              '--bob-dur': `${piece.bobDur}s`,
                              '--bob-delay': `${piece.bobDelay}s`,
                            } as React.CSSProperties
                          }
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Layer 5: Blurred Corner Fruit Pieces */}
                <div ref={setLayerRef(slideIdx, 'corner')} className="layer layer-corner">
                  {cornerFruits.map((piece) => {
                    const box = flavour.items[piece.item];
                    const scale = piece.w / box.bw;
                    const height = box.bh * scale;
                    return (
                      <div
                        key={piece.id}
                        className={`fruit-outer ${piece.mirror ? 'is-mirrored' : ''}`}
                        style={{
                          left: `calc(${piece.x} * var(--u))`,
                          top: `calc(${piece.y} * var(--u))`,
                          width: `calc(${piece.w} * var(--u))`,
                          height: `calc(${height} * var(--u))`,
                        }}
                      >
                        <div
                          className="fruit-inner"
                          style={
                            {
                              backgroundImage: `url(${flavour.sheetUrl})`,
                              backgroundSize: `calc(${2048 * scale} * var(--u)) calc(${2048 * scale} * var(--u))`,
                              backgroundPosition: `calc(${-box.bx * scale} * var(--u)) calc(${-box.by * scale} * var(--u))`,
                              '--rot': `${piece.rotation}deg`,
                              '--bob-dur': `${piece.bobDur}s`,
                              '--bob-delay': `${piece.bobDelay}s`,
                            } as React.CSSProperties
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </main>

      {/* Fixed UI Layer */}
      <div ref={uiLayerRef} className="ui-layer">
        <header className="ui-header">
          <a
            href="#"
            className="ui-interactive brand-logo ui-anim ui-anim-logo"
            onClick={(e) => {
              e.preventDefault();
              lastInteractionRef.current = performance.now();
              setActiveCategory('All');
              goToFlavour(0);
            }}
          >
            Agbalumo
          </a>

          {/* Header Category Filter Dropdown */}
          <div
            ref={filterWrapRef}
            className="header-filter-wrap ui-anim ui-anim-filter"
          >
            <button
              type="button"
              className="ui-interactive filter-trigger"
              aria-haspopup="listbox"
              aria-expanded={filterMenuOpen}
              aria-label="Filter smoothies by mood or style"
              onClick={() => {
                lastInteractionRef.current = performance.now();
                setFilterMenuOpen((prev) => !prev);
              }}
            >
              <span>
                {activeCategory === 'All' ? 'Filter: All' : activeCategory}
              </span>
              <ChevronDown
                className={`filter-chevron ${filterMenuOpen ? 'is-open' : ''}`}
                aria-hidden="true"
              />
            </button>

            {filterMenuOpen && (
              <div
                className="filter-menu"
                role="listbox"
                aria-label="Smoothie categories"
              >
                {SMOOTHIE_CATEGORIES.map((category) => {
                  const isSelected = activeCategory === category;
                  const count =
                    category === 'All'
                      ? FLAVOURS.length
                      : FLAVOURS.filter((f) => f.categories.includes(category)).length;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      className="filter-option"
                      onClick={() => handleSelectCategory(category)}
                    >
                      <span>
                        {category === 'All' ? 'All Smoothies' : category}
                      </span>
                      <span className="flex items-center gap-1.5 text-xs opacity-70 tabular-nums">
                        {count}
                        {isSelected && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <nav className="tabs-nav ui-anim ui-anim-tabs" aria-label="Smoothie flavours">
            {filteredIndices.map((idx) => {
              const flavour = FLAVOURS[idx];
              return (
                <button
                  key={flavour.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  className="ui-interactive tab-btn"
                  aria-current={idx === activeIndex ? 'true' : undefined}
                  onClick={() => goToFlavour(idx)}
                >
                  {flavour.name}
                </button>
              );
            })}
            <div ref={underlineRef} className="tab-underline" aria-hidden="true" />
          </nav>

          <div className="account-links ui-anim ui-anim-account">
            <button
              type="button"
              className="ui-interactive"
              onClick={() => {
                lastInteractionRef.current = performance.now();
                setActiveOverlay('cart');
              }}
            >
              {totalCartCount > 0 ? `Cart (${totalCartCount})` : 'Cart'}
            </button>
            <span className="account-sep" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              className="ui-interactive"
              onClick={() => {
                lastInteractionRef.current = performance.now();
                setActiveOverlay('register');
              }}
            >
              Register
            </button>
          </div>
        </header>

        {/* Bottom Controls */}
        <button
          type="button"
          className="ui-interactive arrow-btn arrow-prev ui-anim ui-anim-prev"
          aria-label="Previous flavour"
          onClick={() => stepFiltered(-1)}
        >
          <svg
            className="arrow-icon"
            viewBox="0 0 28 28"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M24 14H4 M12 6l-8 8 8 8" />
          </svg>
        </button>

        <a
          href="#shop"
          className="ui-interactive shop-now ui-anim ui-anim-shop"
          onClick={(e) => {
            e.preventDefault();
            lastInteractionRef.current = performance.now();
            setActiveOverlay('shop');
          }}
        >
          SHOP NOW
        </a>

        <button
          type="button"
          className="ui-interactive arrow-btn arrow-next ui-anim ui-anim-next"
          aria-label="Next flavour"
          onClick={() => stepFiltered(1)}
        >
          <svg
            className="arrow-icon"
            viewBox="0 0 28 28"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 14h20 M16 6l8 8-8 8" />
          </svg>
        </button>
      </div>

      {/* Interactive Portfolio Drawers & Modals */}
      <ShopDrawer
        isOpen={activeOverlay === 'shop'}
        activeFlavour={activeFlavour}
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        onSelectFlavour={(idx) => goToFlavour(idx)}
        onAddToCart={handleAddToCart}
        onOpenCart={() => setActiveOverlay('cart')}
        cartCount={totalCartCount}
        onClose={() => {
          lastInteractionRef.current = performance.now();
          setActiveOverlay(null);
        }}
      />

      <CartDrawer
        isOpen={activeOverlay === 'cart'}
        items={cartItems}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
        onOpenShop={() => setActiveOverlay('shop')}
        onClose={() => {
          lastInteractionRef.current = performance.now();
          setActiveOverlay(null);
        }}
      />

      <RegisterModal
        isOpen={activeOverlay === 'register'}
        defaultFlavourName={activeFlavour.name}
        onClose={() => {
          lastInteractionRef.current = performance.now();
          setActiveOverlay(null);
        }}
      />
    </>
  );
}
