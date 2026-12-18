import type { MetadataRoute } from "next";

const siteUrl = "https://devicetechmart.fiacrejr.tech";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/account/", "/admin/", "/seller/", "/cart", "/checkout", "/login"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
