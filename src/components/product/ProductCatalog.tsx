"use client";

import { useState } from "react";
import { Product } from "@/types/product";
import { useProductSearch } from "@/lib/hooks/useProductSearch";
import { SearchBar } from "@/components/product/SearchBar";
import { Alert } from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductList } from "@/components/product/ProductList";

interface ProductCatalogProps {
  // Rendered by the Server Component (page.tsx) from mock-products.ts —
  // no fetch needed for the very first paint. Every search after that
  // goes through useProductSearch, which talks to /api/products.
  initialProducts: Product[];
}

export function ProductCatalog({ initialProducts }: ProductCatalogProps) {
  const [query, setQuery] = useState("");
  const { products, isLoading, error } = useProductSearch(query, initialProducts);

  return (
    <div>
      <SearchBar value={query} onChange={setQuery} />

      {isLoading && (
        <>
          <p role="status" className="sr-only">
            Searching…
          </p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-120" />
            ))}
          </div>
        </>
      )}

      {error && <Alert tone="error">{error}</Alert>}

      {!isLoading && !error && <ProductList products={products} />}
    </div>
  );
}
