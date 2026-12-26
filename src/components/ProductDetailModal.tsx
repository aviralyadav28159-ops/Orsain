import { useEffect, useState, type MouseEvent } from 'react';
import { ArrowLeft, Check, RefreshCw, ShieldCheck, ZoomIn, ZoomOut, X } from 'lucide-react';
import { Product } from '../types/store';
import { formatINR } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (productId: string, size: string) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!product) return;
    const firstAvailable =
      product.sizes.find((s) => !product.outOfStockSizes?.includes(s)) || product.sizes[0];
    setSelectedSize(firstAvailable);
    setActiveImageIndex(0);
    setIsZoomed(false);
    setJustAdded(false);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const gallery = [product.primaryImage, product.detailImage, product.hardwareImage];
  const currentImage = gallery[activeImageIndex] || product.primaryImage;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleAdd = () => {
    if (!selectedSize) return;
    onAddToCart(product.id, selectedSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  const fitOptions = ['True to Size', 'Relaxed', 'Boxy'] as const;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      className="fixed inset-0 z-50 flex flex-col bg-white text-[#0A0A0B] overflow-y-auto"
    >
      {/* Top sticky utility strip (compact for 15% mobile cap) */}
      <div className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-zinc-200 bg-white/95 backdrop-blur-md px-5 sm:px-8 lg:px-12 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#0A0A0B] hover:text-zinc-600 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Flagship</span>
        </button>

        <span className="hidden sm:inline text-xs text-zinc-500 truncate max-w-xs">
          {product.editionNote}
        </span>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close product view"
          className="inline-flex h-9 w-9 items-center justify-center text-[#0A0A0B] hover:bg-zinc-100 transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main 2-column PDP layout */}
      <div className="mx-auto w-full max-w-[1440px] flex-1 px-5 sm:px-8 lg:px-12 py-8 lg:py-12 pb-28 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: High-res zoomable gallery */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
            {/* Thumbnails */}
            <div className="flex sm:flex-col gap-3 sm:w-20 shrink-0 overflow-x-auto">
              {gallery.map((img, idx) => (
                <button
                  key={`${img.caption}-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveImageIndex(idx);
                    setIsZoomed(false);
                  }}
                  aria-label={`View image ${idx + 1}: ${img.caption || img.alt}`}
                  className={`relative aspect-[3/4] w-16 sm:w-full overflow-hidden bg-[#ECECE8] border transition-colors cursor-pointer shrink-0 ${
                    activeImageIndex === idx ? 'border-[#0A0A0B]' : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <ResilientImage
                    src={img.src}
                    alt={img.alt}
                    objectPosition={img.objectPosition}
                    filterClass={img.filterClass}
                    scaleClass={img.scaleClass}
                    className="h-full w-full"
                  />
                </button>
              ))}
            </div>

            {/* Primary zoom canvas */}
            <div className="flex-1">
              <div
                onClick={() => setIsZoomed((z) => !z)}
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setIsZoomed(false)}
                className={`relative aspect-[3/4] w-full overflow-hidden bg-[#ECECE8] select-none ${
                  isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
                }`}
              >
                <div
                  className="h-full w-full transition-transform duration-200 ease-out"
                  style={
                    isZoomed
                      ? {
                          transform: 'scale(2.15)',
                          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                        }
                      : undefined
                  }
                >
                  <ResilientImage
                    src={currentImage.src}
                    alt={currentImage.alt}
                    objectPosition={currentImage.objectPosition}
                    filterClass={currentImage.filterClass}
                    scaleClass={currentImage.scaleClass}
                    className="h-full w-full"
                  />
                </div>

                {/* Discreet zoom indicator button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsZoomed((z) => !z);
                  }}
                  aria-label={isZoomed ? 'Reset zoom' : 'Zoom in on fabric detail'}
                  className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 bg-[#0A0A0B]/85 text-white px-3 py-2 text-xs font-medium cursor-pointer"
                >
                  {isZoomed ? (
                    <>
                      <ZoomOut className="h-3.5 w-3.5" />
                      <span>Reset</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="h-3.5 w-3.5" />
                      <span>Tap to Zoom</span>
                    </>
                  )}
                </button>

                {currentImage.caption && !isZoomed && (
                  <span className="absolute bottom-4 left-4 bg-white/90 text-[#0A0A0B] px-3 py-1.5 text-xs font-medium">
                    {currentImage.caption}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Contiguous Purchase Module + Fit Bars + Model Specs */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-8">
            <div className="border-b border-zinc-200 pb-6">
              <p className="text-xs text-zinc-500">
                {product.categoryLabel} <span aria-hidden="true">·</span> {product.colorway} <span aria-hidden="true">·</span> {product.fabricWeight}
              </p>
              <h1
                className="mt-2 font-display font-bold tracking-[-0.01em] text-[#0A0A0B] leading-[0.98]"
                style={{ fontSize: 'clamp(2.25rem, 3.5vw, 3rem)' }}
              >
                {product.name}
              </h1>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="font-mono-num text-2xl font-medium text-[#0A0A0B]">
                  {formatINR(product.price)}
                </span>
                <span className="text-xs text-zinc-500">Inclusive of taxes · Free Express</span>
              </div>
              <p className="mt-4 text-[15px] leading-relaxed text-zinc-700">
                {product.shortDescription}
              </p>
            </div>

            {/* Size selector */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold tracking-[0.04em] text-[#0A0A0B]">
                  Select Size
                </span>
                <span className="text-xs text-zinc-500">
                  Selected: <strong className="text-[#0A0A0B] font-mono-num">{selectedSize}</strong>
                </span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                {product.sizes.map((size) => {
                  const isOut = product.outOfStockSizes?.includes(size);
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={isOut}
                      onClick={() => setSelectedSize(size)}
                      className={`h-12 border font-mono-num text-sm transition-colors cursor-pointer disabled:opacity-35 disabled:line-through disabled:cursor-not-allowed ${
                        isSelected
                          ? 'bg-[#0A0A0B] text-white border-[#0A0A0B] font-medium'
                          : 'bg-white text-[#0A0A0B] border-zinc-300 hover:border-[#0A0A0B]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>

              {/* Desktop primary CTA */}
              <div className="hidden lg:block mt-5">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="w-full h-14 bg-[#0A0A0B] text-white text-sm font-semibold tracking-[0.03em] hover:bg-zinc-800 transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Added Size {selectedSize} to Bag</span>
                    </>
                  ) : (
                    <span>
                      Add to Bag · {formatINR(product.price)}
                    </span>
                  )}
                </button>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-600">
                <span className="inline-flex items-center gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5 text-[#0A0A0B]" />
                  Instant 14-day size exchange
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#0A0A0B]" />
                  UPI &amp; Cards accepted
                </span>
              </div>
            </div>

            {/* Plain-English Fit Bar */}
            <div className="border-t border-zinc-200 pt-6">
              <div className="flex items-baseline justify-between mb-3">
                <h2 className="text-xs font-semibold tracking-[0.04em] text-[#0A0A0B]">
                  How It Fits
                </h2>
                <span className="text-xs font-semibold text-[#0A0A0B]">{product.fit}</span>
              </div>

              {/* Hairline horizontal scale */}
              <div className="relative h-2 w-full bg-zinc-200">
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-2 bg-[#0A0A0B]"
                  style={{ left: `${product.fitPosition}%` }}
                  aria-hidden="true"
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
                {fitOptions.map((option) => (
                  <span
                    key={option}
                    className={
                      product.fit === option ? 'text-[#0A0A0B] font-semibold' : ''
                    }
                  >
                    {option}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-sm text-zinc-600 leading-relaxed">
                {product.fitAdvice}
              </p>
            </div>

            {/* Model Measurements */}
            <div className="border-t border-zinc-200 pt-6">
              <h2 className="text-xs font-semibold tracking-[0.04em] text-[#0A0A0B] mb-3">
                Model Measurements
              </h2>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div>
                  <dt className="text-xs text-zinc-500">Height</dt>
                  <dd className="font-mono-num text-[#0A0A0B] mt-0.5">{product.modelSpecs.height}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Weight</dt>
                  <dd className="font-mono-num text-[#0A0A0B] mt-0.5">{product.modelSpecs.weight}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Build</dt>
                  <dd className="font-mono-num text-[#0A0A0B] mt-0.5">{product.modelSpecs.chestOrWaist}</dd>
                </div>
                <div>
                  <dt className="text-xs text-zinc-500">Wearing</dt>
                  <dd className="font-mono-num font-medium text-[#0A0A0B] mt-0.5">{product.modelSpecs.wearing}</dd>
                </div>
              </dl>
            </div>

            {/* Construction & Hardware Specs */}
            <div className="border-t border-zinc-200 pt-6">
              <h2 className="text-xs font-semibold tracking-[0.04em] text-[#0A0A0B] mb-3">
                Build &amp; Hardware
              </h2>
              <ul className="space-y-2 text-sm text-zinc-700">
                {product.craftDetails.map((detail) => (
                  <li key={detail} className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="mt-2 h-1 w-1 bg-[#0A0A0B] shrink-0" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky one-tap Add to Bag bar on mobile & tablet */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200 bg-white px-4 py-3 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs text-zinc-500 truncate">
            {product.name} · {selectedSize}
          </p>
          <p className="font-mono-num text-sm font-semibold text-[#0A0A0B]">
            {formatINR(product.price)}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="h-11 px-6 bg-[#0A0A0B] text-white text-xs font-semibold tracking-[0.03em] whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Added</span>
            </>
          ) : (
            <span>Add to Bag</span>
          )}
        </button>
      </div>
    </div>
  );
}
