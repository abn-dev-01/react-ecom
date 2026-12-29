import { ProductCatalog } from "@/components/product/ProductCatalog";
import { mockProducts } from "@/lib/mock-products";
import { Container } from "@/components/layout/Container";

export default function ShopPage() {
  return (
    <Container className="py-10">
      <h1 className="mb-8 text-2xl font-semibold">All Products</h1>
      <ProductCatalog initialProducts={mockProducts} />
    </Container>
  );
}
