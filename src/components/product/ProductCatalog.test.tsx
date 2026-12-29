import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ProductCatalog } from "@/components/product/ProductCatalog";
import { buildProduct, jsonResponse } from "@/test/fixtures";
import { renderWithProviders } from "@/test/render";

const tote = buildProduct();
const beanie = buildProduct({ id: "p3", name: "Merino Wool Beanie", stock: 1 });
const renderCatalog = () =>
  renderWithProviders(<ProductCatalog initialProducts={[tote, beanie]} />);

describe("ProductCatalog", () => {
  it("shows each product with its price and stock", () => {
    renderCatalog();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
    expect(screen.getAllByText("$32.00")).toHaveLength(2);
    expect(screen.getByText("1 in stock")).toBeInTheDocument();
  });

  it("replaces the list with the search results", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ products: [beanie] })));
    renderCatalog();
    await userEvent.type(screen.getByLabelText("Search products"), "wool");

    await waitFor(() =>
      expect(screen.queryByText(tote.name)).not.toBeInTheDocument()
    );
    expect(await screen.findByText(beanie.name)).toBeInTheDocument();
  });

  it("says so when nothing matches", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ products: [] })));
    renderCatalog();
    await userEvent.type(screen.getByLabelText("Search products"), "zzz");
    expect(await screen.findByText("No products found.")).toBeInTheDocument();
  });

  it("remembers a favorite after the page is left", async () => {
    const { unmount } = renderCatalog();
    const favorite = () => screen.getByRole("button", { name: `Favorite ${tote.name}` });
    expect(favorite()).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(favorite());
    unmount();

    renderCatalog();
    expect(favorite()).toHaveAttribute("aria-pressed", "true");
    expect(within(document.body).getAllByRole("button", { pressed: true })).toHaveLength(1);
  });
});
