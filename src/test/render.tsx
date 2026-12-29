import { render } from "@testing-library/react";
import { ReactElement, ReactNode } from "react";
import { PreferencesProvider } from "@/components/providers/PreferencesProvider";
import { ShopProvider } from "@/components/providers/ShopProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";

function Providers({ children }: { children: ReactNode }) {
  return (
    <PreferencesProvider>
      <ToastProvider>
        <ShopProvider>{children}</ShopProvider>
      </ToastProvider>
    </PreferencesProvider>
  );
}

/** Renders with the same providers the app uses. */
export function renderWithProviders(ui: ReactElement) {
  return render(ui, { wrapper: Providers });
}
