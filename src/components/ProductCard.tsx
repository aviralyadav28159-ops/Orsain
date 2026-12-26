import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Product } from '../types/store';
import { formatINR } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  onOpenProduct: (product: Product) => void;
}

export function ProductCard({ product, onOpenProduct }: ProductCardProps) {
  const [showDetail, setShowDetail] = useState(false);

  return (
    <article
      className="group flex flex-col bg-white"
      onMouseEnter={() => setShowDetail(true)}
      onMouseLeave={() => setShowDetail(false)}
    >
      {/* Large 3:4 portrait frame flipping smoothly between street fit and fabric/stitch detail */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#ECECE8]">
        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          aria-label={`Inspect ${product.name}`}
          className="relative block h-full w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0B] focus-visible:ring-inset"
        >
          {/* Front: On-model street fit */}
          <div
            className={`flip-card-inner absolute inset-0 ${
              showDetail ? 'opacity-0 scale-[1.03]' : 'opacity-100 scale-100'
            }`}
          >
            <ResilientImage
              src={product.primaryImage.src}
              alt={product.primaryImage.alt}
              objectPosition={product.primaryImage.objectPosition}
              filterClass={product.primaryImage.filterClass}
              scaleClass={product.primaryImage.scaleClass}
              className="h-full w-full"
            />
          </div>

          {/* Back: Macro fabric, stitching, or custom hardware detail */}
          <div
            className={`flip-card-inner absolute inset-0 ${
              showDetail ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.98]'
            }`}
          >
            <ResilientImage
              src={product.detailImage.src}
              alt={product.detailImage.alt}
              objectPosition={product.detailImage.objectPosition}
              filterClass={product.detailImage.filterClass}
              scaleClass={product.detailImage.scaleClass}
              className="h-full w-full"
            />
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 to-transparent"
            />
            <span className="absolute bottom-3.5 left-4 right-14 text-xs font-medium tracking-[0.02em] text-white/95 truncate">
              {product.detailImage.caption}
            </span>
          </div>
        </button>

        {/* Discreet touch-friendly flip control */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowDetail((prev) => !prev);
          }}
          aria-label={showDetail ? `Show on-model fit for ${product.name}` : `Show fabric detail for ${product.name}`}
          className="absolute bottom-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center bg-[#0A0A0B]/80 text-white hover:bg-[#0A0A0B] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 transition-transform duration-300 ${
              showDetail ? 'rotate-180' : 'rotate-0'
            }`}
          />
        </button>
      </div>

      {/* Uniform clean metadata footer — zero pill badges */}
      <button
        type="button"
        onClick={() => onOpenProduct(product)}
        className="flex flex-col flex-1 pt-4 pb-2 text-left cursor-pointer focus:outline-none focus-visible:underline"
      >
        <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
          <span className="truncate">
            {product.categoryLabel} <span aria-hidden="true">·</span> {product.colorway}
          </span>
          <span className="shrink-0">{product.fit}</span>
        </div>

        <div className="mt-1.5 flex items-baseline justify-between gap-4">
          <h3 className="text-[16px] font-semibold tracking-[-0.01em] text-[#0A0A0B] group-hover:underline underline-offset-4 decoration-1">
            {product.name}
          </h3>
          <span className="font-mono-num text-[14px] font-medium text-[#0A0A0B] shrink-0">
            {formatINR(product.price)}
          </span>
        </div>

        <p className="mt-1 text-xs text-zinc-500">{product.fabricWeight}</p>
      </button>
    </article>
  );
}
