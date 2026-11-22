import { SITE_URL } from "@/lib/site";

// Only the home page is public content; conversations and the API are not.
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/conversation/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
