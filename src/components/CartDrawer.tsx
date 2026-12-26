import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  RefreshCw,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { CartItem, CompletedOrder } from '../types/store';
import { formatINR, getProductById } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  orders: CompletedOrder[];
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onCompleteOrder: (order: CompletedOrder) => void;
  onExchangeOrderSize: (orderId: string, productId: string, oldSize: string, newSize: string) => void;
}

type DrawerView = 'bag' | 'checkout' | 'confirmed' | 'exchange';

export function CartDrawer({
  open,
  items,
  orders,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCompleteOrder,
  onExchangeOrderSize,
}: CartDrawerProps) {
  const [view, setView] = useState<DrawerView>('bag');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card'>('upi');
  const [upiApp, setUpiApp] = useState<'GPay' | 'PhonePe' | 'Paytm' | 'ID'>('GPay');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [cityPin, setCityPin] = useState('');
  const [formError, setFormError] = useState('');
  const [latestOrder, setLatestOrder] = useState<CompletedOrder | null>(null);
  const [exchangeFeedback, setExchangeFeedback] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    if (view === 'checkout' && items.length === 0) setView('bag');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [open, view, items.length, onClose]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => {
    const product = getProductById(item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim() || !cityPin.trim()) {
      setFormError('Please fill in your name, phone, street address, and city / PIN.');
      return;
    }
    if (paymentMethod === 'upi' && upiApp === 'ID' && !upiId.includes('@')) {
      setFormError('Enter a valid UPI ID (for example, name@okhdfcbank).');
      return;
    }
    if (paymentMethod === 'card' && cardNumber.replace(/\s+/g, '').length < 12) {
      setFormError('Enter a valid card number to continue.');
      return;
    }
    setFormError('');

    const orderId = `OR-${Math.floor(100000 + Math.random() * 900000)}`;
    const order: CompletedOrder = {
      orderId,
      placedAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: `${address.trim()}, ${cityPin.trim()}`,
      paymentMethod,
      paymentDetail:
        paymentMethod === 'upi'
          ? upiApp === 'ID'
            ? upiId.trim()
            : `${upiApp} UPI`
          : `Card ending ${cardNumber.replace(/\s+/g, '').slice(-4)}`,
      total: subtotal,
      items: items
        .map((item) => {
          const p = getProductById(item.productId);
          if (!p) return null;
          return {
            productId: p.id,
            name: p.name,
            size: item.size,
            quantity: item.quantity,
            price: p.price,
            imageSrc: p.primaryImage.src,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    };

    onCompleteOrder(order);
    setLatestOrder(order);
    setView('confirmed');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close bag"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag and Guest Checkout"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-white text-[#0A0A0B] shadow-2xl"
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-zinc-200 px-6 shrink-0">
          <div className="flex items-center gap-3">
            {view === 'checkout' && (
              <button
                type="button"
                onClick={() => setView('bag')}
                aria-label="Back to bag"
                className="p-1 text-zinc-600 hover:text-[#0A0A0B] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-display text-2xl font-bold tracking-[0.02em] uppercase">
              {view === 'bag' && `Bag (${items.reduce((s, i) => s + i.quantity, 0)})`}
              {view === 'checkout' && 'Guest Checkout'}
              {view === 'confirmed' && 'Order Confirmed'}
              {view === 'exchange' && 'Instant Exchanges'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="inline-flex h-9 w-9 items-center justify-center text-[#0A0A0B] hover:bg-zinc-100 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Clean segmented tabs for Bag vs Instant Size Exchange */}
        {(view === 'bag' || view === 'exchange') && (
          <div className="flex border-b border-zinc-200 px-6 shrink-0">
            <button
              type="button"
              onClick={() => setView('bag')}
              className={`py-3 pr-5 text-xs font-semibold tracking-[0.04em] border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                view === 'bag'
                  ? 'border-[#0A0A0B] text-[#0A0A0B]'
                  : 'border-transparent text-zinc-500 hover:text-[#0A0A0B]'
              }`}
            >
              Your Bag
            </button>
            <button
              type="button"
              onClick={() => setView('exchange')}
              className={`py-3 px-5 text-xs font-semibold tracking-[0.04em] border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                view === 'exchange'
                  ? 'border-[#0A0A0B] text-[#0A0A0B]'
                  : 'border-transparent text-zinc-500 hover:text-[#0A0A0B]'
              }`}
            >
              Size Exchange {orders.length > 0 ? `(${orders.length})` : ''}
            </button>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* VIEW: BAG */}
          {view === 'bag' && (
            <>
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <p className="text-base font-semibold text-[#0A0A0B]">Your bag is empty</p>
                  <p className="text-sm text-zinc-500 max-w-xs mx-auto">
                    Explore Drop 04 heavyweight hoodies, raw selvedge denim, or tap any pin in Shop
                    the Fit.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-4 inline-flex items-center justify-center bg-[#0A0A0B] text-white px-6 py-3 text-xs font-semibold cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-zinc-200">
                  {items.map((item) => {
                    const product = getProductById(item.productId);
                    if (!product) return null;
                    return (
                      <li key={`${item.productId}-${item.size}`} className="py-5 flex gap-4">
                        <div className="h-24 w-20 bg-[#ECECE8] overflow-hidden shrink-0">
                          <ResilientImage
                            src={product.primaryImage.src}
                            alt={product.name}
                            objectPosition={product.primaryImage.objectPosition}
                            filterClass={product.primaryImage.filterClass}
                            scaleClass={product.primaryImage.scaleClass}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-semibold text-[#0A0A0B] leading-snug">
                                {product.name}
                              </h3>
                              <button
                                type="button"
                                aria-label={`Remove ${product.name}`}
                                onClick={() => onRemoveItem(item.productId, item.size)}
                                className="text-zinc-400 hover:text-[#0A0A0B] cursor-pointer p-0.5"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="mt-0.5 text-xs text-zinc-500">
                              {product.colorway} · Size{' '}
                              <span className="font-mono-num text-[#0A0A0B] font-medium">
                                {item.size}
                              </span>
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-zinc-300">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => onUpdateQty(item.productId, item.size, -1)}
                                className="h-8 w-8 flex items-center justify-center text-[#0A0A0B] hover:bg-zinc-100 cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="font-mono-num w-8 text-center text-xs font-medium">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => onUpdateQty(item.productId, item.size, 1)}
                                className="h-8 w-8 flex items-center justify-center text-[#0A0A0B] hover:bg-zinc-100 cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="font-mono-num text-sm font-medium text-[#0A0A0B]">
                              {formatINR(product.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}

          {/* VIEW: GUEST CHECKOUT */}
          {view === 'checkout' && (
            <form id="guest-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-6">
              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-[0.04em] text-[#0A0A0B]">
                  Delivery Address (No Account Needed)
                </p>
                <input
                  type="text"
                  placeholder="Full name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm border border-zinc-300 focus:border-[#0A0A0B] focus:outline-none"
                />
                <input
                  type="tel"
                  placeholder="Mobile number (+91)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm border border-zinc-300 focus:border-[#0A0A0B] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Flat, building, street"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm border border-zinc-300 focus:border-[#0A0A0B] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="City & PIN code"
                  value={cityPin}
                  onChange={(e) => setCityPin(e.target.value)}
                  className="w-full h-11 px-3.5 text-sm border border-zinc-300 focus:border-[#0A0A0B] focus:outline-none"
                />
              </div>

              {/* Payment method toggle */}
              <div className="space-y-3 pt-2 border-t border-zinc-200">
                <p className="text-xs font-semibold tracking-[0.04em] text-[#0A0A0B]">
                  Payment Method
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`h-11 inline-flex items-center justify-center gap-2 text-xs font-semibold border cursor-pointer transition-colors ${
                      paymentMethod === 'upi'
                        ? 'bg-[#0A0A0B] text-white border-[#0A0A0B]'
                        : 'bg-white text-[#0A0A0B] border-zinc-300 hover:border-[#0A0A0B]'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" />
                    <span>UPI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`h-11 inline-flex items-center justify-center gap-2 text-xs font-semibold border cursor-pointer transition-colors ${
                      paymentMethod === 'card'
                        ? 'bg-[#0A0A0B] text-white border-[#0A0A0B]'
                        : 'bg-white text-[#0A0A0B] border-zinc-300 hover:border-[#0A0A0B]'
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>Card</span>
                  </button>
                </div>

                {paymentMethod === 'upi' ? (
                  <div className="space-y-3 pt-1">
                    <div className="grid grid-cols-4 gap-2">
                      {(['GPay', 'PhonePe', 'Paytm', 'ID'] as const).map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setUpiApp(app)}
                          className={`h-10 text-xs font-medium border cursor-pointer ${
                            upiApp === app
                              ? 'border-[#0A0A0B] bg-zinc-100 text-[#0A0A0B] font-semibold'
                              : 'border-zinc-200 text-zinc-600 hover:border-zinc-400'
                          }`}
                        >
                          {app}
                        </button>
                      ))}
                    </div>
                    {upiApp === 'ID' && (
                      <input
                        type="text"
                        placeholder="name@okhdfcbank"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full h-11 px-3.5 text-sm border border-zinc-300 focus:border-[#0A0A0B] focus:outline-none"
                      />
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 pt-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="Card number"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full h-11 px-3.5 font-mono-num text-sm border border-zinc-300 focus:border-[#0A0A0B] focus:outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="MM / YY"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full h-11 px-3.5 font-mono-num text-sm border border-zinc-300 focus:border-[#0A0A0B] focus:outline-none"
                      />
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        placeholder="CVV"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full h-11 px-3.5 font-mono-num text-sm border border-zinc-300 focus:border-[#0A0A0B] focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-start gap-2.5 bg-[#F2F2F0] p-3.5 text-xs text-zinc-700 leading-relaxed">
                <RefreshCw className="h-4 w-4 text-[#0A0A0B] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#0A0A0B]">Free Instant Size Exchange</strong> is included
                  on every order. Swap sizes directly inside the Size Exchange tab anytime within 14
                  days.
                </span>
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {formError}
                </p>
              )}
            </form>
          )}

          {/* VIEW: CONFIRMED */}
          {view === 'confirmed' && latestOrder && (
            <div className="py-6 space-y-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-7 w-7 text-[#0A0A0B] shrink-0" />
                <div>
                  <p className="font-mono-num text-xs text-zinc-500">Order {latestOrder.orderId}</p>
                  <p className="text-base font-semibold text-[#0A0A0B]">
                    Confirmed — Preparing Dispatch
                  </p>
                </div>
              </div>

              <div className="border-t border-b border-zinc-200 py-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Recipient</span>
                  <span className="font-medium text-[#0A0A0B]">{latestOrder.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Payment</span>
                  <span className="font-medium text-[#0A0A0B]">{latestOrder.paymentDetail}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-zinc-500 shrink-0">Address</span>
                  <span className="text-right text-[#0A0A0B]">{latestOrder.address}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-zinc-100">
                  <span className="font-semibold text-[#0A0A0B]">Total Paid</span>
                  <span className="font-mono-num font-semibold text-[#0A0A0B]">
                    {formatINR(latestOrder.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => setView('exchange')}
                  className="w-full h-12 border border-[#0A0A0B] text-[#0A0A0B] text-xs font-semibold hover:bg-zinc-100 transition-colors cursor-pointer"
                >
                  Need a Different Size? Instant Exchange
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView('bag');
                    onClose();
                  }}
                  className="w-full h-12 bg-[#0A0A0B] text-white text-xs font-semibold hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Return to Flagship
                </button>
              </div>
            </div>
          )}

          {/* VIEW: INSTANT SIZE EXCHANGE */}
          {view === 'exchange' && (
            <div className="space-y-5">
              <p className="text-sm text-zinc-600 leading-relaxed">
                Doorstep swap in 48 hours. Pick a new size on any recent order item and we dispatch
                the replacement immediately with zero extra fees.
              </p>

              {exchangeFeedback && (
                <div className="bg-[#0A0A0B] text-white px-4 py-3 text-xs font-medium">
                  {exchangeFeedback}
                </div>
              )}

              {orders.length === 0 ? (
                <div className="border border-zinc-200 p-6 text-center space-y-2">
                  <p className="text-sm font-semibold text-[#0A0A0B]">No orders yet</p>
                  <p className="text-xs text-zinc-500">
                    Place a guest order using UPI or card and it will appear here for instant size
                    swaps.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {orders.map((order) => (
                    <div key={order.orderId} className="border border-zinc-200 p-4 space-y-4">
                      <div className="flex items-center justify-between text-xs border-b border-zinc-100 pb-2.5">
                        <span className="font-mono-num font-semibold text-[#0A0A0B]">
                          {order.orderId}
                        </span>
                        <span className="text-zinc-500">{order.placedAt}</span>
                      </div>
                      <div className="space-y-4">
                        {order.items.map((item) => {
                          const product = getProductById(item.productId);
                          const sizes = product?.sizes || [item.size];
                          return (
                            <div key={`${order.orderId}-${item.productId}-${item.size}`} className="space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-medium text-[#0A0A0B]">{item.name}</span>
                                <span className="font-mono-num text-xs text-zinc-500">
                                  Now: {item.size}
                                </span>
                              </div>
                              {item.exchangedFrom && (
                                <p className="text-[11px] text-zinc-600">
                                  Swapped from {item.exchangedFrom} to {item.size} — Pickup scheduled
                                </p>
                              )}
                              {sizes.length > 1 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {sizes.map((newSize) => {
                                    const current = newSize === item.size;
                                    const out = product?.outOfStockSizes?.includes(newSize);
                                    return (
                                      <button
                                        key={newSize}
                                        type="button"
                                        disabled={current || out}
                                        onClick={() => {
                                          onExchangeOrderSize(
                                            order.orderId,
                                            item.productId,
                                            item.size,
                                            newSize
                                          );
                                          setExchangeFeedback(
                                            `Instant exchange queued: ${item.name} swapped to size ${newSize}.`
                                          );
                                        }}
                                        className={`px-2.5 py-1 text-[11px] font-mono-num border cursor-pointer disabled:cursor-default ${
                                          current
                                            ? 'bg-[#0A0A0B] text-white border-[#0A0A0B]'
                                            : out
                                            ? 'border-zinc-200 text-zinc-300 line-through'
                                            : 'border-zinc-300 text-[#0A0A0B] hover:border-[#0A0A0B]'
                                        }`}
                                      >
                                        {current ? `${newSize}` : `Swap to ${newSize}`}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="border-t border-zinc-200 pt-4 space-y-1.5 text-xs text-zinc-600">
                <p className="font-semibold text-[#0A0A0B]">Need sizing or order help?</p>
                <p>
                  Atharva Chaturvedi:{' '}
                  <a href="tel:+918739046160" className="font-mono-num text-[#0A0A0B] underline underline-offset-2">
                    +91 87390 46160
                  </a>
                </p>
                <p>
                  Aviral Singh:{' '}
                  <a href="tel:+918009720761" className="font-mono-num text-[#0A0A0B] underline underline-offset-2">
                    +91 80097 20761
                  </a>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer inside Drawer */}
        {view === 'bag' && items.length > 0 && (
          <div className="border-t border-zinc-200 bg-white px-6 py-5 space-y-3 shrink-0">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-zinc-600">Subtotal</span>
              <span className="font-mono-num text-lg font-semibold text-[#0A0A0B]">
                {formatINR(subtotal)}
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              Free express shipping · Instant 14-day size exchanges
            </p>
            <button
              type="button"
              onClick={() => setView('checkout')}
              className="w-full h-13 bg-[#0A0A0B] text-white text-sm font-semibold tracking-[0.03em] hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Guest Checkout · {formatINR(subtotal)}
            </button>
          </div>
        )}

        {view === 'checkout' && (
          <div className="border-t border-zinc-200 bg-white px-6 py-5 shrink-0">
            <button
              type="submit"
              form="guest-checkout-form"
              className="w-full h-13 bg-[#0A0A0B] text-white text-sm font-semibold tracking-[0.03em] hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              {paymentMethod === 'upi'
                ? `Pay ${formatINR(subtotal)} with ${upiApp === 'ID' ? 'UPI' : upiApp}`
                : `Pay ${formatINR(subtotal)} by Card`}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
