"use client";

import Link from "next/link";
import { ShippingAddressForm } from "@/components/cart/ShippingAddressForm";
import { useCart } from "@/components/providers/ShopProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { buttonClasses } from "@/components/ui/button-classes";
import { formatPrice } from "@/lib/format";
import {
  addItem,
  CartItem,
  quantityOf,
  removeItem,
  setQuantity,
  subtotalInCents,
} from "@/lib/shop/cart";

export function CartContents() {
  const { cart, updateCart } = useCart();
  const showToast = useToast();

  function remove(item: CartItem) {
    updateCart((prev) => removeItem(prev, item));
    showToast({
      message: `Removed ${item.productName} (${item.variant}).`,
      action: {
        label: "Undo",
        onClick: () => updateCart((prev) => addItem(prev, item)),
      },
    });
  }

  if (cart.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-control p-10 text-center">
        <p className="text-sm text-muted">Your cart is empty.</p>
        <Link href="/shop" className={buttonClasses({ className: "mt-4" })}>
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <>
      <ul className="divide-y divide-border rounded-lg border border-border bg-surface">
        {cart.map((item) => {
          const label = `${item.productName} (${item.variant})`;
          const changeBy = (amount: number) =>
            updateCart((prev) => setQuantity(prev, item, item.quantity + amount));
          return (
            <li
              key={`${item.productId}-${item.variant}`}
              className="flex flex-wrap items-center gap-4 p-4"
            >
              <div className="mr-auto">
                <p className="font-medium">{item.productName}</p>
                <p className="text-sm text-muted">
                  {item.variant} · {formatPrice(item.priceInCents)} each
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Decrease quantity of ${label}`}
                  disabled={item.quantity === 1}
                  onClick={() => changeBy(-1)}
                >
                  −
                </Button>
                <span className="min-w-6 text-center text-sm">{item.quantity}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Increase quantity of ${label}`}
                  disabled={quantityOf(cart, item.productId) >= item.stock}
                  onClick={() => changeBy(1)}
                >
                  +
                </Button>
              </div>
              <p className="min-w-20 text-right font-medium">
                {formatPrice(item.priceInCents * item.quantity)}
              </p>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Remove ${label}`}
                onClick={() => remove(item)}
              >
                Remove
              </Button>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-right text-lg font-semibold">
        Subtotal: {formatPrice(subtotalInCents(cart))}
      </p>

      <h2 className="mb-6 mt-10 text-xl font-semibold">Shipping details</h2>
      <ShippingAddressForm />
    </>
  );
}
