"use client";

import { useCart } from "@/components/providers/ShopProvider";
import { countItems } from "@/lib/shop/cart";

export function CartLinkLabel() {
  const { cart } = useCart();
  const count = countItems(cart);
  return <>Cart{count > 0 && ` (${count})`}</>;
}
