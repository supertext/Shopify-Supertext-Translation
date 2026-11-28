/**
 * Security headers of every page the app renders (entry.server.tsx), after Shopify's own
 * (addDocumentResponseHeaders: inside the admin, `frame-ancestors` for the shop and the admin).
 *
 * - Content-Security-Policy: Shopify's `frame-ancestors`, else `frame-ancestors 'none'` (a page
 *   loaded without a shop, such as the start page, is never shown inside another site's frame);
 *   plus no plugins (`object-src 'none'`) and no other `<base>`. Scripts aren't limited by the CSP:
 *   React Router's inline hydration scripts and App Bridge and Polaris from cdn.shopify.com would
 *   need nonces (see docs/DEVELOPER.md → Security headers).
 * - No MIME sniffing, referrers only as the origin to other sites, no camera, microphone,
 *   location, payment or USB, and HSTS when the app runs over HTTPS.
 */
/** Where browsers report what the policy blocked: Supertext Plugin Health (its CSP reports page). */
export const CSP_REPORT_URL = "https://pluginhealth.supertext.com/api/v1/csp-report";

export const PERMISSIONS_POLICY = "camera=(), microphone=(), geolocation=(), payment=(), usb=()";

export function addSecurityHeaders(request: Request, headers: Headers): void {
  const shopify = (headers.get("Content-Security-Policy") ?? "").trim().replace(/;$/, "");
  const frameAncestors = /^frame-ancestors\s/.test(shopify) ? shopify : "frame-ancestors 'none'";
  headers.set(
    "Content-Security-Policy",
    `${frameAncestors}; object-src 'none'; base-uri 'self'; report-uri ${CSP_REPORT_URL}; report-to csp`,
  );
  headers.set("Reporting-Endpoints", `csp="${CSP_REPORT_URL}"`);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", PERMISSIONS_POLICY);
  if (new URL(request.url).protocol === "https:" || (process.env.SHOPIFY_APP_URL ?? "").startsWith("https://")) {
    headers.set("Strict-Transport-Security", "max-age=31536000");
  }
}
