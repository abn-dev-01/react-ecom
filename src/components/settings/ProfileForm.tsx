"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/controls";
import { preferencesSchema } from "@/lib/preferences";

const profileSchema = preferencesSchema.pick({ name: true });

export function ProfileForm() {
  const { preferences, updatePreferences } = usePreferences();
  const showToast = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    mode: "onTouched",
    // `values`, not `defaultValues`: the stored name arrives after hydration.
    values: { name: preferences.name },
  });

  return (
    <form
      noValidate
      className="flex max-w-md flex-col items-start gap-5"
      onSubmit={handleSubmit(({ name }) => {
        updatePreferences({ name });
        showToast({ message: "Settings saved." });
      })}
    >
      <FormField
        label="Your name"
        hint="Marks the tasks assigned to you. Write it the way your team does."
        error={errors.name?.message}
        className="w-full"
      >
        {(control) => (
          <Input {...control} autoComplete="name" {...register("name")} />
        )}
      </FormField>
      <Button type="submit">Save settings</Button>
    </form>
  );
}
