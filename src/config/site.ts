/** Change these to rebrand the template. */
export const siteConfig = {
  name: "Trilingo",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  ),
  email: "hello@example.com",
  phone: "+964 000 000 0000",
} as const;

export const marketingNav = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "services", href: "/services" },
  { key: "contact", href: "/contact" },
] as const;

/** Public pages listed in the sitemap. */
export const publicPaths = [
  "/",
  "/about",
  "/services",
  "/contact",
  "/login",
  "/register",
] as const;
