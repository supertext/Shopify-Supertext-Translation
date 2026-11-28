import { describe, expect, it } from "vitest";
import { serverApiKey } from "../app/supertext/server-key";

describe("serverApiKey", () => {
  it("applies only to the shop SUPERTEXT_API_KEY_SHOP names", () => {
    const env = { SUPERTEXT_API_KEY: "server-key", SUPERTEXT_API_KEY_SHOP: "demo.myshopify.com" };
    expect(serverApiKey("demo.myshopify.com", env)).toBe("server-key");
    expect(serverApiKey("Demo.MyShopify.com", env)).toBe("server-key");
    expect(serverApiKey("other.myshopify.com", env)).toBe("");
  });

  it("is used for no shop without SUPERTEXT_API_KEY_SHOP", () => {
    expect(serverApiKey("demo.myshopify.com", { SUPERTEXT_API_KEY: "server-key" })).toBe("");
    expect(serverApiKey("demo.myshopify.com", { SUPERTEXT_API_KEY_SHOP: "demo.myshopify.com" })).toBe("");
  });
});
