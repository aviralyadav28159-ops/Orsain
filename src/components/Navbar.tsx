import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Category } from '../types/store';

interface NavbarProps {
  activeCategory: Category;
  cartCount: number;
  onSelectCategory: (cat: Category, scrollToId?: string) => void;
  onGoLookbook: () => void;
  onOpenCart: () => void;
  onGoHome: () => void;
}

export function Navbar({
  activeCategory,
  cartCount,
  onSelectCategory,
  onGoLookbook,
  onOpenCart,
  onGoHome,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems: { label: string; active: boolean; onClick: () => void }[] = [
    {
      label: 'Drops',
      active: activeCategory === 'all' || activeCategory === 'drops',
      onClick: () => {
        onSelectCategory('all', 'collection');
        setMobileMenuOpen(false);
      },
    },
    {
      label: 'Denim',
      active: activeCategory === 'denim',
      onClick: () => {
        onSelectCategory('denim', 'collection');
        setMobileMenuOpen(false);
      },
    },
    {
      label: 'Hoodies',
      active: activeCategory === 'hoodies',
      onClick: () => {
        onSelectCategory('hoodies', 'collection');
        setMobileMenuOpen(false);
      },
    },
    {
      label: 'Lookbook',
      active: false,
      onClick: () => {
        onGoLookbook();
        setMobileMenuOpen(false);
      },
    },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled || mobileMenuOpen
          ? 'bg-[#0A0A0B]/95 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-black/75 via-black/30 to-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => {
            onGoHome();
            setMobileMenuOpen(false);
          }}
          className="font-display text-2xl font-bold tracking-[0.14em] text-white whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0B]"
        >
          ORSAIN
        </button>

        {/* Zone 2: Clean 4 nav links (5th is Cart in Zone 3) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-[13px] font-medium tracking-[0.04em] text-zinc-300"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                item.active ? 'text-white' : 'hover:text-white'
              }`}
            >
              {item.label}
              <span
                className={`absolute inset-x-0 -bottom-0.5 h-[1px] bg-white transition-transform duration-200 origin-left ${
                  item.active ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </button>
          ))}
        </nav>

        {/* Zone 3: Cart link (single action on desktop) */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="text-[13px] font-medium tracking-[0.04em] text-white whitespace-nowrap shrink-0 px-3.5 py-2 border border-white/25 hover:border-white hover:bg-white hover:text-[#0A0A0B] transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 tabular-nums"
          >
            {cartCount > 0 ? `Cart (${cartCount})` : 'Cart'}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center text-white border border-white/20 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile clean slide-down menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/10 bg-[#0A0A0B] px-5 py-5 flex flex-col gap-1"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="w-full text-left py-3 text-base font-medium text-zinc-200 hover:text-white border-b border-white/5 last:border-b-0 cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
