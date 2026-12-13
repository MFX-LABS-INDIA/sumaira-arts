"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { Package, Clock, CheckCircle2, ArrowRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { Container } from "@/components/atoms/Container";
import { SkeletonImage } from "@/components/atoms/SkeletonImage";
import { OrdersPageSkeleton } from "@/components/molecules/PageSkeletons";
import type { Order } from "@/types/store";

const emptySubscribe = () => () => {};

function formatOrderDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}

function readStoredOrders(): Order[] {
  try {
    const stored = localStorage.getItem("sumaira-arts-orders");
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export default function MyOrdersPage() {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const orders = useMemo(() => (mounted ? readStoredOrders() : []), [mounted]);
  const loading = !mounted;

  const sortedOrders = useMemo(
    () =>
      [...orders].sort(
        (a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
      ),
    [orders]
  );

  if (loading) {
    return <OrdersPageSkeleton />;
  }

  return (
    <div className="min-h-screen bg-ice/30 pt-8 pb-16 sm:pt-12 lg:py-16">
      <Container>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-light pb-6 gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-light text-deep">My Orders</h1>
            <p className="mt-1 text-xs uppercase tracking-wider text-steel font-medium">
              {orders.length} {orders.length === 1 ? "Order Placed" : "Orders Placed"}
            </p>
          </div>
          <Link
            href="/products"
            className="text-xs uppercase tracking-wider text-steel hover:text-brand transition-colors self-start sm:self-auto font-medium"
          >
            Continue Browsing
          </Link>
        </div>

        {sortedOrders.length === 0 ? (
          <div className="mt-8 rounded-card border border-light bg-white py-16 px-4 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-raised">
              <Package className="h-10 w-10 text-brand" />
            </div>
            <h2 className="mt-6 font-serif text-3xl font-light text-deep">No Orders Yet</h2>
            <p className="mt-3 text-sm text-steel leading-relaxed max-w-md mx-auto">
              You haven&apos;t placed any artwork orders yet. Browse our original textures, calligraphic masterworks, and contemporary fine art pieces.
            </p>
            <Link
              href="/products"
              className="mt-8 inline-flex items-center gap-2 rounded-control bg-brand px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-white shadow-raised hover:bg-deep transition-colors"
            >
              <span>Explore Artworks</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {sortedOrders.map((order, idx) => (
              <div
                key={`${order.orderDate}-${idx}`}
                className="rounded-card border border-light bg-white p-3.5 sm:p-5 hover:border-soft transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light/60 pb-4">
                  <div>
                    <p className="text-xs text-steel flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{formatOrderDate(order.orderDate)}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      order.status === "pending"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{order.status === "pending" ? "Under Review" : "Order Confirmed"}</span>
                    </span>
                    <span className="text-sm sm:text-lg font-semibold text-deep">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="mt-4 divide-y divide-light/50">
                  {(order.items ?? []).map((item) => (
                    <div key={item.id} className="py-3 flex items-center gap-3.5 sm:gap-5">
                      <div className="relative h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-control bg-ice border border-light">
                        <SkeletonImage src={item.image} alt={item.title} fill sizes="80px" className="object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-serif text-sm sm:text-lg font-normal text-deep truncate">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-[10px] sm:text-xs uppercase tracking-wider text-steel font-medium">Qty {item.quantity}</p>
                      </div>
                      <span className="text-sm sm:text-base font-semibold text-deep shrink-0">
                        {formatPrice(item.priceUSD * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer details */}
                <div className="mt-4 pt-3 border-t border-light/60 flex flex-col sm:flex-row sm:items-center sm:justify-end text-xs text-steel gap-2">
                  <span className="text-brand font-medium">
                    {order.status === "pending" ? "Our studio will contact you after review" : "We’ll be in touch with updates"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
