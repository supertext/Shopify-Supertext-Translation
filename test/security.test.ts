import { describe, expect, it } from "vitest";
import { addSecurityHeaders, PERMISSIONS_POLICY } from "../app/security.server";

describe("security headers", () => {
  it("keeps Shopify's frame-ancestors inside the admin and adds the other headers", () => {
    const headers = new Headers({ "Content-Security-Policy": "frame-ancestors https://shop.myshopify.com https://admin.shopify.com;" });
    addSecurityHeaders(new Request("https://app.example/app?shop=shop.myshopify.com"), headers);
    expect(headers.get("Content-Security-Policy")).toBe(
      "frame-ancestors https://shop.myshopify.com https://admin.shopify.com; object-src 'none'; base-uri 'self'; report-uri https://pluginhealth.supertext.com/api/v1/csp-report; report-to csp",
    );
    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("Permissions-Policy")).toBe(PERMISSIONS_POLICY);
    expect(headers.get("Strict-Transport-Security")).toBe("max-age=31536000");
  });

  it("refuses every frame for a page without a shop", () => {
    const headers = new Headers();
    addSecurityHeaders(new Request("http://127.0.0.1/"), headers);
    expect(headers.get("Content-Security-Policy")).toBe("frame-ancestors 'none'; object-src 'none'; base-uri 'self'; report-uri https://pluginhealth.supertext.com/api/v1/csp-report; report-to csp");
    expect(headers.get("Reporting-Endpoints")).toBe('csp="https://pluginhealth.supertext.com/api/v1/csp-report"');
  });
});
