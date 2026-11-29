import type { CartSync } from "@/lib/cart-context";
import { Notice } from "@/components/notice";

/** Tells the buyer when the cart was brought up to date with the shop. */
export function CartSyncNotice({ sync, className = "" }: { sync: CartSync; className?: string }) {
  if (sync.removed.length === 0 && sync.repriced.length === 0) return null;
  return (
    <Notice tone="warn" className={className}>
      {sync.repriced.length > 0 && <>Updated to today&apos;s price: {sync.repriced.join(", ")}. </>}
      {sync.removed.length > 0 && <>No longer available, so taken out of your cart: {sync.removed.join(", ")}.</>}
    </Notice>
  );
}
