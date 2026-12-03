import React, { useState } from 'react';
import { X, Minus, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { formatNaira } from '../data/flavours';

export interface CartEntry {
  id: string;
  name: string;
  variant: string;
  price: number;
  quantity: number;
  accentColor: string;
  imageUrl?: string;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartEntry[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onOpenShop: () => void;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOpenShop,
  onClose,
}) => {
  const [orderRef, setOrderRef] = useState<string | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeDeliveryThreshold = 25000;
  const shipping = subtotal >= freeDeliveryThreshold || subtotal === 0 ? 0 : 2500;
  const total = subtotal + shipping;

  const handleCheckout = () => {
    const code = `AGB-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderRef(code);
    onClearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-[440px] flex-col bg-[#FAF9F6] text-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-black/8 px-6 py-5">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-zinc-500 uppercase">
              Your Selection
            </p>
            <h2 className="mt-0.5 text-xl font-semibold tracking-tight text-zinc-900">
              Cart
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-black/5 hover:text-zinc-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {orderRef ? (
            <div className="flex flex-col items-start rounded-xl border border-black/8 bg-white p-6">
              <CheckCircle2 className="h-8 w-8 text-emerald-700" />
              <h3 className="mt-4 text-lg font-semibold text-zinc-900">
                Order {orderRef} Confirmed
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                Your cold-pressed Agbalumo selection is queued for chilled morning
                dispatch.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderRef(null);
                  onClose();
                }}
                className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0"
              >
                Back to Flavours
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-base font-medium text-zinc-900">
                Your cart is empty
              </p>
              <p className="mt-1.5 text-sm text-zinc-500">
                Explore fresh Agbalumo signature pours to begin.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenShop();
                }}
                className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-zinc-900 px-5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-black/8">
              {items.map((item) => (
                <li key={item.id} className="flex items-start gap-4 py-4 first:pt-0">
                  {item.imageUrl ? (
                    <div
                      className="flex h-16 w-14 shrink-0 items-center justify-center rounded-lg p-1"
                      style={{ backgroundColor: item.accentColor }}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-auto object-contain"
                      />
                    </div>
                  ) : (
                    <div
                      className="flex h-16 w-14 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white"
                      style={{ backgroundColor: item.accentColor }}
                    >
                      {item.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="truncate text-sm font-semibold text-zinc-900">
                        {item.name}
                      </h3>
                      <span className="text-sm font-semibold text-zinc-900 tabular-nums shrink-0">
                        {formatNaira(item.price * item.quantity)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-500">{item.variant}</p>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-lg border border-black/10 bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center text-zinc-600 hover:text-zinc-900"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold text-zinc-900 tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-8 w-8 items-center justify-center text-zinc-600 hover:text-zinc-900"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-black/5 hover:text-zinc-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && !orderRef && (
          <div className="border-t border-black/8 bg-white px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Chilled Courier</span>
                <span className="tabular-nums">
                  {shipping === 0 ? 'Complimentary' : formatNaira(shipping)}
                </span>
              </div>
              {subtotal < freeDeliveryThreshold && (
                <p className="text-xs text-zinc-500">
                  Add {formatNaira(freeDeliveryThreshold - subtotal)} more for
                  complimentary chilled delivery.
                </p>
              )}
              <div className="flex justify-between border-t border-black/8 pt-2.5 text-base font-semibold text-zinc-900">
                <span>Total</span>
                <span className="tabular-nums">{formatNaira(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-lg bg-zinc-900 px-5 text-xs font-semibold tracking-wider text-white uppercase transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0"
            >
              Complete Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
