import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://bigyanlab.bd";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/health"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
