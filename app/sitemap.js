import { SITE_URL } from "@/lib/site";

// Conversations are private, so the home page is the only indexable URL.
export default function sitemap() {
  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
