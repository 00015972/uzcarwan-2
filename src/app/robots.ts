import type { MetadataRoute } from "next";

/**
 * Departments and their types (`?d=`, `?t=`) stay open to search engines. The
 * other filters combine into endless addresses of the same products, and a
 * crawler once followed them at ten pages a second.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/cart", "/checkout", "/account", "/*?*b=", "/*?*q=", "/*?*stock=", "/*?*sort=", "/*?*n="],
    },
  };
}
