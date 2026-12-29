import { z } from "zod";

export const cartSchema = z.array(
  z.object({
    productId: z.string(),
    productName: z.string(),
    variant: z.string(),
    priceInCents: z.number().int().nonnegative(),
    stock: z.number().int().nonnegative(),
    quantity: z.number().int().positive(),
  })
);

export type Cart = z.infer<typeof cartSchema>;
export type CartItem = Cart[number];
type CartLine = Pick<CartItem, "productId" | "variant">;

/** One product can fill several lines, one for each variant. */
export function isSameLine(a: CartLine, b: CartLine) {
  return a.productId === b.productId && a.variant === b.variant;
}

export function addItem(cart: Cart, item: CartItem): Cart {
  if (!cart.some((line) => isSameLine(line, item))) return [...cart, item];
  return cart.map((line) =>
    isSameLine(line, item)
      ? { ...item, quantity: line.quantity + item.quantity }
      : line
  );
}

export function setQuantity(cart: Cart, target: CartLine, quantity: number): Cart {
  return cart.map((line) => (isSameLine(line, target) ? { ...line, quantity } : line));
}

export function removeItem(cart: Cart, target: CartLine): Cart {
  return cart.filter((line) => !isSameLine(line, target));
}

/** Stock is shared by all the variants of a product. */
export function quantityOf(cart: Cart, productId: string) {
  return cart
    .filter((line) => line.productId === productId)
    .reduce((sum, line) => sum + line.quantity, 0);
}

export function countItems(cart: Cart) {
  return cart.reduce((sum, line) => sum + line.quantity, 0);
}

export function subtotalInCents(cart: Cart) {
  return cart.reduce((sum, line) => sum + line.priceInCents * line.quantity, 0);
}
