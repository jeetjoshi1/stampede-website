// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

// Used for canonical URLs and Open Graph images. Set SITE_URL to override (e.g. for a preview build).
const site = process.env.SITE_URL || "https://teamstampede.ca";

export default defineConfig({
  site,
  integrations: [mdx()],
  trailingSlash: "ignore",
});
