import { Category } from '../types/store';

interface FooterProps {
  onSelectCategory: (cat: Category, scrollToId?: string) => void;
  onGoLookbook: () => void;
  onOpenCart: () => void;
}

export function Footer({ onSelectCategory, onGoLookbook, onOpenCart }: FooterProps) {
  return (
    <footer className="bg-[#0A0A0B] text-zinc-400 border-t border-white/10">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-14 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="sm:col-span-2 lg:col-span-4 space-y-3">
            <p className="font-display text-3xl font-bold tracking-[0.14em] text-white">
              ORSAIN
            </p>
            <p className="text-sm text-zinc-400 max-w-sm leading-relaxed">
              Architectural streetwear crafted in small batches: 620 GSM French terry, 16 oz raw
              selvedge denim, and brushed 316L steel hardware.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <p className="text-xs font-semibold tracking-[0.06em] text-white uppercase">
              Shop
            </p>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('all', 'collection')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  All Drops
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('denim', 'collection')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Selvedge Denim
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectCategory('hoodies', 'collection')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Heavyweight Hoodies
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onGoLookbook}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Lookbook
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <p className="text-xs font-semibold tracking-[0.06em] text-white uppercase">
              Flagship Promise
            </p>
            <ul className="space-y-2 text-sm">
              <li>Express dispatch within 24 hours</li>
              <li>Fast guest checkout with UPI &amp; Cards</li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="hover:text-white underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Instant 14-day size exchanges
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <p className="text-xs font-semibold tracking-[0.06em] text-white uppercase">
              Contact
            </p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <span className="block text-zinc-200 font-medium">Atharva Chaturvedi</span>
                <a
                  href="tel:+918739046160"
                  className="font-mono-num text-zinc-400 hover:text-white transition-colors"
                >
                  +91 87390 46160
                </a>
              </li>
              <li>
                <span className="block text-zinc-200 font-medium">Aviral Singh</span>
                <a
                  href="tel:+918009720761"
                  className="font-mono-num text-zinc-400 hover:text-white transition-colors"
                >
                  +91 80097 20761
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© 2026 ORSAIN. All rights reserved.</p>
          <p>Drop 04 · Limited Archive</p>
        </div>
      </div>
    </footer>
  );
}
