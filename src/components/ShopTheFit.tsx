import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { LOOKBOOK_HOTSPOTS, LOOKBOOK_IMAGE, formatINR, getProductById } from '../data/catalog';
import { Product } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface ShopTheFitProps {
  onAddToCart: (productId: string, size: string) => void;
  onOpenProduct: (product: Product) => void;
}

export function ShopTheFit({ onAddToCart, onOpenProduct }: ShopTheFitProps) {
  const [activeHotspotId, setActiveHotspotId] = useState<string>(LOOKBOOK_HOTSPOTS[0].id);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({
    'im-jacket-01': 'L',
    'im-hoodie-02': 'L',
    'im-chain-01': 'ONE SIZE',
    'im-denim-01': '32',
  });
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const handleQuickAdd = (productId: string) => {
    const product = getProductById(productId);
    if (!product) return;
    const size = selectedSizes[productId] || product.sizes[0];
    onAddToCart(productId, size);
    setRecentlyAddedId(productId);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === productId ? null : prev));
    }, 1500);
  };

  const handleAddCompleteFit = () => {
    LOOKBOOK_HOTSPOTS.forEach((hs) => {
      const product = getProductById(hs.productId);
      if (!product) return;
      const size = selectedSizes[hs.productId] || product.sizes[0];
      onAddToCart(hs.productId, size);
    });
  };

  const completeFitTotal = LOOKBOOK_HOTSPOTS.reduce((sum, hs) => {
    const product = getProductById(hs.productId);
    return sum + (product ? product.price : 0);
  }, 0);

  return (
    <section
      id="lookbook"
      aria-labelledby="lookbook-heading"
      className="bg-[#0A0A0B] text-white py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 sm:pb-12 border-b border-white/10">
          <div>
            <p className="text-xs font-medium tracking-[0.06em] text-zinc-400 mb-2">
              Interactive Lookbook <span aria-hidden="true">·</span> Tap any pin
            </p>
            <h2
              id="lookbook-heading"
              className="font-display font-bold text-white tracking-[-0.01em] leading-[0.98]"
              style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.5rem)' }}
            >
              Shop the Fit
            </h2>
          </div>
          <p className="max-w-sm text-sm text-zinc-400 leading-relaxed">
            Every layer on Look 01 is ready to bag straight from the frame. Select a piece on the
            portrait or pick your size below.
          </p>
        </div>

        {/* 2-Column Balanced Split */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left: Full-body portrait with interactive hotspot pins */}
          <div className="lg:col-span-6 relative">
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#141416]">
              <ResilientImage
                src={LOOKBOOK_IMAGE}
                alt="Full-body ORSAIN streetwear fit featuring cropped black work jacket, washed-ash hoodie, raw black selvedge denim, and brushed steel carabiner chain"
                className="h-full w-full"
                objectPosition="center 20%"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/15"
              />

              {LOOKBOOK_HOTSPOTS.map((hs) => {
                const isActive = activeHotspotId === hs.id;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => setActiveHotspotId(hs.id)}
                    aria-label={`Select piece ${hs.number}: ${hs.label}`}
                    aria-pressed={isActive}
                    style={{
                      left: `${hs.xPercent}%`,
                      top: `${hs.yPercent}%`,
                    }}
                    className={`hotspot-ring absolute -translate-x-1/2 -translate-y-1/2 z-10 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border text-xs font-mono-num font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      isActive
                        ? 'bg-white text-[#0A0A0B] border-white shadow-[0_0_0_6px_rgba(255,255,255,0.22)]'
                        : 'bg-[#0A0A0B]/85 text-white border-white/75 hover:bg-white hover:text-[#0A0A0B]'
                    }`}
                  >
                    {hs.number}
                  </button>
                );
              })}

              <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-zinc-200/90">
                <span>Look 01 · Brutalist Atrium</span>
                <span>Model 6&apos;1&quot; · Wearing L / 32</span>
              </div>
            </div>
          </div>

          {/* Right: Clean hairline breakdown of every piece in the look */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div className="divide-y divide-white/10 border-t border-b border-white/10">
              {LOOKBOOK_HOTSPOTS.map((hs) => {
                const product = getProductById(hs.productId);
                if (!product) return null;
                const isActive = activeHotspotId === hs.id;
                const currentSize = selectedSizes[product.id] || product.sizes[0];
                const isAdded = recentlyAddedId === product.id;

                return (
                  <div
                    key={hs.id}
                    onClick={() => setActiveHotspotId(hs.id)}
                    className={`py-5 sm:py-6 px-3 sm:px-4 transition-colors duration-200 cursor-pointer ${
                      isActive ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-start gap-4 sm:gap-5">
                      {/* Number index + thumbnail */}
                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`font-mono-num text-xs w-6 h-6 flex items-center justify-center rounded-full border ${
                            isActive
                              ? 'bg-white text-[#0A0A0B] border-white font-medium'
                              : 'text-zinc-400 border-white/25'
                          }`}
                        >
                          {hs.number}
                        </span>
                        <div className="h-20 w-16 overflow-hidden bg-[#1C1C1F] shrink-0">
                          <ResilientImage
                            src={product.primaryImage.src}
                            alt={product.name}
                            objectPosition={product.primaryImage.objectPosition}
                            filterClass={product.primaryImage.filterClass}
                            scaleClass={product.primaryImage.scaleClass}
                            className="h-full w-full"
                          />
                        </div>
                      </div>

                      {/* Info + size + quick add */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs text-zinc-400">
                              {product.categoryLabel} <span aria-hidden="true">·</span> {product.fit}
                            </p>
                            <h3 className="mt-0.5 text-[16px] font-semibold text-white truncate">
                              {product.name}
                            </h3>
                          </div>
                          <span className="font-mono-num text-sm text-zinc-200 shrink-0">
                            {formatINR(product.price)}
                          </span>
                        </div>

                        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                          {/* Size buttons */}
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {product.sizes.map((size) => {
                              const outOfStock = product.outOfStockSizes?.includes(size);
                              const isSelected = currentSize === size;
                              return (
                                <button
                                  key={size}
                                  type="button"
                                  disabled={outOfStock}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSizes((prev) => ({
                                      ...prev,
                                      [product.id]: size,
                                    }));
                                  }}
                                  className={`px-2.5 py-1.5 text-[11px] font-mono-num border transition-colors cursor-pointer disabled:opacity-35 disabled:line-through disabled:cursor-not-allowed whitespace-nowrap shrink-0 ${
                                    isSelected
                                      ? 'bg-white text-[#0A0A0B] border-white font-medium'
                                      : 'border-white/20 text-zinc-300 hover:border-white/60'
                                  }`}
                                >
                                  {size}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenProduct(product);
                              }}
                              className="text-xs text-zinc-400 hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                            >
                              Zoom &amp; Fit
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleQuickAdd(product.id);
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white text-[#0A0A0B] hover:bg-zinc-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                            >
                              {isAdded ? (
                                <>
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Added</span>
                                </>
                              ) : (
                                <>
                                  <Plus className="h-3.5 w-3.5" />
                                  <span>Add</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Full Outfit One-Tap Bag Action */}
            <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <div>
                <p className="text-xs text-zinc-400">Complete 4-piece look</p>
                <p className="font-mono-num text-xl font-medium text-white mt-0.5">
                  {formatINR(completeFitTotal)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddCompleteFit}
                className="w-full sm:w-auto px-7 py-3.5 text-sm font-semibold bg-white text-[#0A0A0B] hover:bg-zinc-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Add Complete Fit to Bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
