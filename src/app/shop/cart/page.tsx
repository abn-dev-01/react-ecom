import type { Metadata } from "next";
import { CartContents } from "@/components/cart/CartContents";
import { Container } from "@/components/layout/Container";

export const metadata: Metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <Container className="py-10">
      <h1 className="mb-8 text-2xl font-semibold">Your cart</h1>
      <CartContents />
    </Container>
  );
}
