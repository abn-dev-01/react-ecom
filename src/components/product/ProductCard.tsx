"use client";

import { Product } from "@/types/product";
import { formatPrice } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useFavorites } from "@/components/providers/ShopProvider";
import { AddToCartForm } from "@/components/product/AddToCartForm";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { favorites, toggleFavorite } = useFavorites();
  const isFavorited = favorites.includes(product.id);

  return (
    <Card>
      <Card.Media>
        {/* eslint-disable-next-line @next/next/no-img-element -- plain <img> for now; next/image needs remote-domain config, covered later */}
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-48 w-full object-cover"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => toggleFavorite(product.id)}
          aria-pressed={isFavorited}
          aria-label={`Favorite ${product.name}`}
          className="absolute right-2 top-2 h-8 w-8 rounded-full p-0 text-lg leading-none shadow"
        >
          {isFavorited ? "♥" : "♡"}
        </Button>
      </Card.Media>

      <Card.Body>
        <h3 className="font-semibold">{product.name}</h3>
        <p className="text-sm text-muted">{product.description}</p>
        <p className="mt-2 font-medium">
          {formatPrice(product.priceInCents)}
        </p>
        <p className="text-xs text-muted">{product.stock} in stock</p>

        <div className="mt-3 border-t border-border pt-3">
          <AddToCartForm product={product} />
        </div>
      </Card.Body>
    </Card>
  );
}
