// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { POST as addToCart } from "./cart/route";
import { GET as getProducts } from "./products/route";
import { POST as saveAddress } from "./shipping-address/route";
import { GET as getTasks } from "./tasks/route";

const get = (path: string) => new NextRequest(`http://localhost${path}`);
const post = (body: string) =>
  new NextRequest("http://localhost/api", { method: "POST", body });

describe("API routes", () => {
  it("filters tasks by the query parameters", async () => {
    const { tasks } = await (await getTasks(get("/api/tasks?q=contrast"))).json();
    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe("Fix contrast of the priority badges");
  });

  it("filters products by name or description", async () => {
    const { products } = await (await getProducts(get("/api/products?q=TOTE"))).json();
    expect(products.map((product: { id: string }) => product.id)).toEqual(["p1"]);
  });

  it.each([
    ["malformed JSON", "{", 400],
    ["an unknown product", { productId: "x", variant: "Small", quantity: 1 }, 404],
    ["an unknown variant", { productId: "p2", variant: "Huge", quantity: 1 }, 400],
    ["more than the stock", { productId: "p2", variant: "1-Cup", quantity: 4 }, 409],
    ["a valid item", { productId: "p2", variant: "1-Cup", quantity: 3 }, 200],
  ])("answers the cart request for %s", async (_name, body, status) => {
    const payload = typeof body === "string" ? body : JSON.stringify(body);
    expect((await addToCart(post(payload))).status).toBe(status);
  });

  it("rejects an incomplete shipping address", async () => {
    expect((await saveAddress(post(JSON.stringify({ city: "Rome" })))).status).toBe(400);
  });
});
