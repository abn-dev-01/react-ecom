"use client";

import { Product } from "@/types/product";
import { useDebouncedSearch } from "@/lib/hooks/useDebouncedSearch";

// Module-level, so a repeated search is instant for the life of the page.
const searchCache = new Map<string, Product[]>();

const options = {
  buildUrl: (query: string) => `/api/products?q=${encodeURIComponent(query)}`,
  selectItems: (body: unknown) => (body as { products: Product[] }).products,
  cache: searchCache,
};

export function useProductSearch(query: string, initialProducts: Product[]) {
  const { items, isLoading, error } = useDebouncedSearch(
    query,
    initialProducts,
    options
  );
  return { products: items, isLoading, error };
}
