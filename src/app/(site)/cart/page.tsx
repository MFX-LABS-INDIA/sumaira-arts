"use client";

import { useSyncExternalStore } from "react";
import { SkeletonImage } from "@/components/atoms/SkeletonImage";
import { CartPageSkeleton } from "@/components/molecules/PageSkeletons";
import { containerClassName } from "@/components/atoms/Container";
import Link from "next/link";
import { Trash2, ArrowRight, ShieldCheck, Truck, Sparkles } from "lucide-react";
import { QuantityStepper } from "@/components/atoms/QuantityStepper";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { removeFromCart, updateQuantity, clearCart } from "@/store/cartSlice";
import { formatPrice } from "@/lib/format";

const emptySubscribe = () => () => {};

export default function CartPage() {
  const dispatch = useAppDispatch();
  const cart = useAppSelector((state) => state.cart.cart);
  const cartTotal = useAppSelector((state) => state.cart.cartTotal);
  const cartItemCount = useAppSelector((state) => state.cart.cartItemCount);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted) {
    return <CartPageSkeleton />;
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-ice/30 pt-8 pb-16 sm:pt-12 lg:py-16">
        <div className={containerClassName}>
          <div className="flex flex-col justify-between gap-4 border-b border-light pb-6 sm:flex-row sm:items-baseline">
            <div>
              <h1 className="font-serif text-3xl font-light text-deep sm:text-4xl">Shopping Bag</h1>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-steel">0 Artworks Selected</p>
            </div>
            <Link
              href="/products"
              className="self-start text-xs font-medium uppercase tracking-wider text-steel transition-colors hover:text-brand sm:self-auto"
            >
              Continue Browsing
            </Link>
          </div>

          <div className="mt-8 rounded-card border border-light bg-white px-4 py-16 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-raised">
              <Sparkles className="h-10 w-10 text-brand" />
            </div>
            <h2 className="mt-6 font-serif text-3xl font-light text-deep">Your Collection is Empty</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-steel">
              You haven&apos;t added any artwork pieces yet. Browse our original textures, calligraphic masterworks, and contemporary fine art pieces.
            </p>
            <Link
              href="/products"
              className="mt-8 inline-flex items-center gap-2 rounded-control bg-brand px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-white shadow-raised transition-colors hover:bg-deep"
            >
              <span>Explore Artworks</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ice/30 pt-8 pb-36 sm:pt-12 lg:py-16">
      <div className={containerClassName}>
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-light pb-6 gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-light text-deep">Shopping Bag</h1>
            <p className="mt-1 text-xs uppercase tracking-wider text-steel font-medium">
              {cartItemCount} {cartItemCount === 1 ? "Artwork Selected" : "Artworks Selected"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(clearCart())}
            className="text-xs uppercase tracking-wider text-steel hover:text-red-500 transition-colors self-start sm:self-auto font-medium"
          >
            Clear Entire Bag
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items list */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex flex-row gap-3.5 sm:gap-5 rounded-card border border-light bg-white p-3.5 sm:p-5 transition-colors hover:border-soft"
              >
                <div className="relative h-24 w-24 sm:h-32 sm:w-32 shrink-0 overflow-hidden rounded-control bg-ice border border-light">
                  <SkeletonImage src={item.image} alt={item.title} fill sizes="128px" className="object-cover" />
                </div>

                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div className="flex items-start justify-between gap-2 sm:gap-4">
                    <div className="min-w-0">
                      <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-caps text-mist truncate block">
                        {item.category} {item.collection ? `• ${item.collection}` : ''}
                      </span>
                      <h2 className="mt-0.5 sm:mt-1 font-serif text-sm sm:text-lg font-normal text-deep truncate">{item.title}</h2>

                      {(item.selectedStyle || item.selectedSize) && (
                        <div className="mt-1 sm:mt-1.5 flex flex-wrap gap-1 sm:gap-1.5">
                          {item.selectedStyle && (
                            <span className="inline-flex items-center rounded-control bg-ice px-1.5 py-0.5 sm:px-2 text-[9px] sm:text-[10px] font-medium text-deep border border-light">
                              {item.selectedStyle}
                            </span>
                          )}
                          {item.selectedSize && (
                            <span className="inline-flex items-center rounded-control bg-ice px-1.5 py-0.5 sm:px-2 text-[9px] sm:text-[10px] font-medium text-deep border border-light">
                              {item.selectedSize}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                    <span className="text-sm sm:text-lg font-semibold text-deep shrink-0">
                      {formatPrice(item.priceUSD * item.quantity)}
                    </span>
                  </div>

                  <div className="mt-2.5 sm:mt-4 flex items-center justify-between border-t border-light/60 pt-2 sm:pt-3">
                    {/* Quantity controls */}
                    <QuantityStepper
                      value={item.quantity}
                      size="sm"
                      label={`${item.title} quantity`}
                      onDecrease={() => dispatch(updateQuantity({ id: item.id, quantity: Math.max(1, item.quantity - 1) }))}
                      onIncrease={() => dispatch(updateQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                    />

                    <button
                      type="button"
                      onClick={() => dispatch(removeFromCart(item.id))}
                      className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs text-steel hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Studio Guarantee Banner */}
            <div className="mt-6 rounded-card border border-light bg-ice/40 p-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Truck className="h-5 w-5 text-brand shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-deep">
                      White Glove Insured Courier
                    </h3>
                    <p className="text-xs text-steel mt-0.5">
                      Museum-grade custom crating ensures your artwork arrives in immaculate condition.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-brand shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-deep">
                      Certificate of Authenticity
                    </h3>
                    <p className="text-xs text-steel mt-0.5">
                      Each piece is signed by the artist and registered in the Sumaira Arts archive.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-28 rounded-card border border-light bg-white p-6">
              <h2 className="font-serif text-xl font-light text-deep border-b border-light pb-4">
                Order Summary
              </h2>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between text-steel">
                  <span>Artworks Subtotal</span>
                  <span className="font-medium text-deep">{formatPrice(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-steel">
                  <span>Shipping & Handling</span>
                  <span className="text-brand font-medium">Complimentary</span>
                </div>
                <div className="flex justify-between text-steel">
                  <span>Certificate of Authenticity</span>
                  <span className="text-brand font-medium">Included</span>
                </div>
                <div className="border-t border-light pt-4 flex justify-between items-baseline">
                  <span className="font-semibold text-deep">Estimated Total</span>
                  <span className="font-serif text-2xl font-light text-brand">
                    {formatPrice(cartTotal)}
                  </span>
                </div>
              </div>

              <div className="mt-5 lg:mt-6 space-y-3">
                <Link
                  href="/checkout"
                  className="hidden lg:flex w-full items-center justify-center gap-2 rounded-control bg-brand py-3.5 text-xs font-semibold uppercase tracking-wider text-white shadow-raised hover:bg-deep transition-all"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/#artwork"
                  className="block w-full rounded-control border border-light bg-ice/35 py-2.5 text-center text-xs font-medium uppercase tracking-wider text-steel transition-colors hover:border-brand/40 hover:text-brand lg:border-0 lg:bg-transparent lg:py-2"
                >
                  Continue Browsing
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Sticky Checkout Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-light bg-white/95 px-4 pt-2.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] shadow-sticky backdrop-blur-xs lg:hidden">
        <div className="mx-auto max-w-2xl space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-steel">
              Estimated Total ({cartItemCount} {cartItemCount === 1 ? "item" : "items"})
            </span>
            <span className="font-serif text-base font-semibold text-deep">
              {formatPrice(cartTotal)}
            </span>
          </div>
          <Link
            href="/checkout"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-control bg-brand px-5 text-xs font-semibold uppercase tracking-wider text-white shadow-raised transition-colors hover:bg-deep"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
