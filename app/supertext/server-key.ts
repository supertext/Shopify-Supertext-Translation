/**
 * The server's Supertext API key (SUPERTEXT_API_KEY) for a shop: only for the shop
 * SUPERTEXT_API_KEY_SHOP names (the demo store, its myshopify.com domain), "" for every
 * other shop and when that variable isn't set. Every other shop enters its own key.
 */
export function serverApiKey(shop: string, env: Record<string, string | undefined>): string {
  const key = env.SUPERTEXT_API_KEY?.trim() ?? "";
  const allowed = env.SUPERTEXT_API_KEY_SHOP?.trim().toLowerCase() ?? "";
  return key !== "" && allowed !== "" && shop.toLowerCase() === allowed ? key : "";
}
