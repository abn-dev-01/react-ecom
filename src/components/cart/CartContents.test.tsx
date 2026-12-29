import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { CartContents } from "@/components/cart/CartContents";
import type { Cart } from "@/lib/shop/cart";
import { renderWithProviders } from "@/test/render";

const item = {
  productId: "p1",
  productName: "Tote",
  variant: "Small",
  priceInCents: 1000,
  stock: 3,
  quantity: 2,
};

function renderCart(cart: Cart | string) {
  localStorage.setItem(
    "shop-cart",
    typeof cart === "string" ? cart : JSON.stringify(cart)
  );
  renderWithProviders(<CartContents />);
}

describe("CartContents", () => {
  it("changes the quantity within the stock and updates the subtotal", async () => {
    renderCart([item]);
    expect(screen.getByText("Subtotal: $20.00")).toBeInTheDocument();

    const increase = screen.getByRole("button", { name: "Increase quantity of Tote (Small)" });
    await userEvent.click(increase);
    expect(screen.getByText("Subtotal: $30.00")).toBeInTheDocument();
    expect(increase).toBeDisabled();
  });

  it("counts the stock across the variants of a product", () => {
    renderCart([item, { ...item, variant: "Large", quantity: 1 }]);
    for (const button of screen.getAllByRole("button", { name: /Increase/ })) {
      expect(button).toBeDisabled();
    }
  });

  it("removes an item and brings it back with undo", async () => {
    renderCart([item]);
    await userEvent.click(screen.getByRole("button", { name: "Remove Tote (Small)" }));
    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByText("Subtotal: $20.00")).toBeInTheDocument();
  });

  it.each(["not json", '[{"productId":1}]'])(
    "starts empty when the stored cart is unusable: %s",
    (stored) => {
      renderCart(stored);
      expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    }
  );
});
