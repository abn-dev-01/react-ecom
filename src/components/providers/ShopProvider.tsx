"use client";

import { createContext, ReactNode, useContext, useMemo } from "react";
import { z } from "zod";
import { usePersistentState } from "@/lib/hooks/usePersistentState";
import { Cart, cartSchema } from "@/lib/shop/cart";

const EMPTY_CART: Cart = [];
const NO_FAVORITES: string[] = [];
const favoritesSchema = z.array(z.string());

interface CartContextValue {
  cart: Cart;
  updateCart: (updater: (cart: Cart) => Cart) => void;
}

interface FavoritesContextValue {
  favorites: string[];
  toggleFavorite: (productId: string) => void;
}

// Two contexts, so toggling a favorite doesn't re-render the cart's consumers.
const CartContext = createContext<CartContextValue | null>(null);
const FavoritesContext = createContext<FavoritesContextValue | null>(null);

/** Storefront state shared across pages and kept across visits. */
export function ShopProvider({ children }: { children: ReactNode }) {
  const [cart, updateCart] = usePersistentState("shop-cart", cartSchema, EMPTY_CART);
  const [favorites, updateFavorites] = usePersistentState(
    "shop-favorites",
    favoritesSchema,
    NO_FAVORITES
  );

  const cartValue = useMemo(() => ({ cart, updateCart }), [cart, updateCart]);
  const favoritesValue = useMemo(
    () => ({
      favorites,
      toggleFavorite: (productId: string) =>
        updateFavorites((prev) =>
          prev.includes(productId)
            ? prev.filter((id) => id !== productId)
            : [...prev, productId]
        ),
    }),
    [favorites, updateFavorites]
  );

  return (
    <CartContext value={cartValue}>
      <FavoritesContext value={favoritesValue}>{children}</FavoritesContext>
    </CartContext>
  );
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside <ShopProvider>");
  return value;
}

export function useFavorites() {
  const value = useContext(FavoritesContext);
  if (!value) throw new Error("useFavorites must be used inside <ShopProvider>");
  return value;
}
