import { ArrowDownRight } from 'lucide-react';
import { HERO_IMAGE } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  onShopLatestDrop: () => void;
}

export function Hero({ onShopLatestDrop }: HeroProps) {
  return (
    <section
      aria-label="Drop 04 Campaign"
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#0A0A0B] text-white flex flex-col justify-end"
    >
      {/* Full-bleed campaign photograph */}
      <div className="absolute inset-0">
        <ResilientImage
          src={HERO_IMAGE}
          alt="ORSAIN Drop 04 model wearing oversized matte-black heavyweight hoodie, raw charcoal selvedge denim, and brushed steel wallet chain"
          className="h-full w-full"
          objectPosition="50% 22%"
          loading="eager"
        />
        {/* Measured scrim preserving model luminance while guaranteeing AA contrast for lower text */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/35 to-black/25"
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#0A0A0B]/70 via-transparent to-transparent"
        />
      </div>

      {/* Bottom focal lockup — single impossible-to-miss CTA */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 pb-12 sm:pb-16 lg:pb-20 pt-32">
        <div className="max-w-xl">
          <p className="text-[13px] font-medium tracking-[0.06em] text-zinc-300 mb-3">
            Drop 04 <span aria-hidden="true" className="mx-1.5 text-zinc-500">·</span> 620 GSM Fleece &amp; 16 oz Selvedge
          </p>
          <h1
            className="font-display font-bold leading-[0.94] tracking-[-0.01em] text-white text-balance"
            style={{ fontSize: 'clamp(3rem, 6.2vw, 5.25rem)' }}
          >
            Built Heavy.
            <br />
            Worn Unbothered.
          </h1>
          <div className="mt-8">
            <button
              type="button"
              onClick={onShopLatestDrop}
              className="group inline-flex items-center gap-3 bg-white text-[#0A0A0B] px-8 py-4 text-sm font-semibold tracking-[0.02em] hover:bg-zinc-200 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]"
            >
              <span>Shop Latest Drop</span>
              <ArrowDownRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
