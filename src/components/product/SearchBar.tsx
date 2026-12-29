"use client";

import { Input } from "@/components/ui/controls";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

// A "dumb" controlled input — it holds no state of its own and knows
// nothing about fetching or debouncing. That logic lives in
// useProductSearch, so this component stays trivial to read and reuse.
export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="mb-6">
      <label htmlFor="product-search" className="sr-only">
        Search products
      </label>
      <Input
        id="product-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search products…"
        className="max-w-sm"
      />
    </div>
  );
}
