"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Product } from "@/types/product";
import { createAddToCartSchema, AddToCartInput } from "@/lib/validation/add-to-cart";
import { postJson, ApiError } from "@/lib/api-client";
import { addItem, quantityOf } from "@/lib/shop/cart";
import { useCart } from "@/components/providers/ShopProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input, Select } from "@/components/ui/controls";

interface AddToCartFormProps {
  product: Product;
}

interface AddToCartResponse {
  success: true;
  cartItem: {
    productId: string;
    productName: string;
    variant: string;
    quantity: number;
  };
}

export function AddToCartForm({ product }: AddToCartFormProps) {
  const { cart, updateCart } = useCart();
  const showToast = useToast();

  // Built from this product's own variants — see add-to-cart.ts for why
  // this is a factory rather than a static schema.
  const schema = createAddToCartSchema(product.variants);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AddToCartInput>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { variant: product.variants[0], quantity: 1 },
  });

  // Two kinds of failure, shown two ways: a field error sits next to the
  // field to fix, and a root error (stock, network) sits near the button.
  const onSubmit = async (data: AddToCartInput) => {
    // The server checks the stock for one request, but the cart lives in the
    // browser, so only the client knows what was added before.
    const inCart = quantityOf(cart, product.id);
    if (inCart > 0 && inCart + data.quantity > product.stock) {
      setError("root", {
        message: `Only ${product.stock} in stock, and ${inCart} already in your cart.`,
      });
      return;
    }

    try {
      const { cartItem } = await postJson<AddToCartResponse>("/api/cart", {
        productId: product.id,
        variant: data.variant,
        quantity: data.quantity,
      });
      updateCart((prev) =>
        addItem(prev, {
          ...cartItem,
          priceInCents: product.priceInCents,
          stock: product.stock,
        })
      );
      showToast({
        message: `Added ${cartItem.quantity} × ${cartItem.productName} (${cartItem.variant}).`,
      });
      reset({ variant: data.variant, quantity: 1 });
    } catch (err) {
      setError("root", {
        message:
          err instanceof ApiError ? err.message : "Couldn't add to cart. Try again.",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3" noValidate>
      <FormField label="Option" error={errors.variant?.message}>
        {(control) => (
          <Select
            {...control}
            options={product.variants.map((value) => ({ value, label: value }))}
            {...register("variant")}
          />
        )}
      </FormField>

      <FormField label="Quantity" error={errors.quantity?.message}>
        {(control) => (
          <Input
            {...control}
            type="number"
            min={1}
            max={10}
            {...register("quantity", { valueAsNumber: true })}
          />
        )}
      </FormField>

      <Button type="submit" size="sm" disabled={isSubmitting}>
        {isSubmitting ? "Adding…" : "Add to Cart"}
      </Button>

      {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
    </form>
  );
}
