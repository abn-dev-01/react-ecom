import type { Metadata } from "next";
import { CartLinkLabel } from "@/components/cart/CartLinkLabel";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ShopProvider } from "@/components/providers/ShopProvider";

export const metadata: Metadata = {
  title: { default: "Storefront", template: "%s | Storefront" },
  description: "Browse products and manage your cart.",
};

const links = [
  { href: "/shop", label: "All Products" },
  { href: "/shop/cart", label: <CartLinkLabel /> },
  { href: "/", label: "Taskboard" },
];

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <ShopProvider>
      <Header brand="Storefront" links={links} />
      <main className="flex-1">{children}</main>
      <Footer>Storefront</Footer>
    </ShopProvider>
  );
}
