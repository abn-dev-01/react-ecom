"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  shippingAddressSchema,
  countries,
  ShippingAddressInput,
} from "@/lib/validation/shipping-address";
import { postJson, ApiError } from "@/lib/api-client";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input, Select } from "@/components/ui/controls";

const countryOptions = countries.map(({ code, label }) => ({ value: code, label }));

export function ShippingAddressForm() {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      email: "",
      addressLine1: "",
      city: "",
      postalCode: "",
      country: "US",
    },
  });

  const onSubmit = async (data: ShippingAddressInput) => {
    try {
      await postJson<{ success: true }>("/api/shipping-address", data);
      setIsSubmitted(true);
    } catch (err) {
      // Field-level errors already ran client-side via zodResolver; this
      // is a network failure or a rejection from the server's own
      // (identical) schema check — shown once, not tied to a field.
      setError("root", {
        message:
          err instanceof ApiError
            ? err.message
            : "Couldn't save shipping details. Try again.",
      });
    }
  };

  if (isSubmitted) {
    return <Alert tone="success">Shipping details saved.</Alert>;
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex max-w-md flex-col gap-4"
      noValidate
    >
      <FormField label="Full name" error={errors.fullName?.message}>
        {(control) => (
          <Input {...control} autoComplete="name" {...register("fullName")} />
        )}
      </FormField>

      <FormField label="Email" error={errors.email?.message}>
        {(control) => (
          <Input
            {...control}
            type="email"
            autoComplete="email"
            {...register("email")}
          />
        )}
      </FormField>

      <FormField label="Street address" error={errors.addressLine1?.message}>
        {(control) => (
          <Input
            {...control}
            autoComplete="address-line1"
            {...register("addressLine1")}
          />
        )}
      </FormField>

      <div className="grid grid-cols-2 gap-4">
        <FormField label="City" error={errors.city?.message}>
          {(control) => (
            <Input
              {...control}
              autoComplete="address-level2"
              {...register("city")}
            />
          )}
        </FormField>
        <FormField label="Postal code" error={errors.postalCode?.message}>
          {(control) => (
            <Input
              {...control}
              autoComplete="postal-code"
              {...register("postalCode")}
            />
          )}
        </FormField>
      </div>

      <FormField label="Country" error={errors.country?.message}>
        {(control) => (
          <Select
            {...control}
            options={countryOptions}
            autoComplete="country"
            {...register("country")}
          />
        )}
      </FormField>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : "Save shipping details"}
      </Button>

      {errors.root && <Alert tone="error">{errors.root.message}</Alert>}
    </form>
  );
}
