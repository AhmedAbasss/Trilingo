# Trilingo

A Next.js 16 template in **Arabic, English and Kurdish (Sorani)** with real right-to-left layouts, an accounting dashboard, and an optional NestJS backend.

[العربية ↓](#بالعربية)

| العربية (RTL)                                           | English (LTR, dark)                                     |
| ------------------------------------------------------- | ------------------------------------------------------- |
| ![Arabic home page](docs/screenshots/home-ar-light.png) | ![English home page](docs/screenshots/home-en-dark.png) |

| کوردی                                                    | Dashboard (RTL, dark)                                       |
| -------------------------------------------------------- | ----------------------------------------------------------- |
| ![Kurdish home page](docs/screenshots/home-ku-light.png) | ![Arabic dashboard](docs/screenshots/dashboard-ar-dark.png) |

![Dashboard (light)](docs/screenshots/dashboard-ar-light.png)

![Products list](docs/screenshots/products-ar-light.png)

![Design settings](docs/screenshots/design-ar-light.png)

![Users list](docs/screenshots/users-en-light.png)

## Features

- **Locale-prefixed URLs** (`/ar`, `/en`, `/ku`) with [next-intl](https://next-intl.dev), browser language detection and type-checked translation keys
- **True RTL** using logical CSS properties and Radix direction support
- **A font per language:** Cairo, Inter and Noto Sans Arabic (Cairo breaks Sorani letters such as ڕ ڵ ۆ ێ)
- **Accounting dashboard:** period filter, cards that open the records behind a figure, configurable trend chart, data checks
- **Lists** with search, sorting and paging kept in the URL
- **Details dialogs** that switch between a centered window and a side drawer
- **Live appearance settings:** four corner styles, three light and three dark palettes
- **Works without a backend** on built-in demo data; one `.env` value switches to a real API with sign-in and roles
- **Pages:** home, about, services, contact, login, register, forgot password, dashboard, products, orders, users, add user, settings, design tokens and a translated 404
- **SEO:** canonical and hreflang tags, sitemap, robots and JSON-LD
- **Quality:** TypeScript strict, ESLint, Prettier, Vitest, Playwright and GitHub Actions

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript 6 · Tailwind CSS v4 · shadcn/ui · Recharts

## Getting started

Requires Node.js 22.12 or newer. No database or server is needed.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

| Script              | What it does                                       |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | Development server                                 |
| `npm run build`     | Production build                                   |
| `npm run lint`      | ESLint                                             |
| `npm run typecheck` | TypeScript                                         |
| `npm test`          | Unit tests                                         |
| `npm run test:e2e`  | Browser tests (build first; uses installed Chrome) |
| `npm run format`    | Prettier                                           |

## Optional backend

[Trilingo-Api](https://github.com/AhmedAbasss/Trilingo-Api) is a separate project (NestJS, Prisma, MySQL). Without it, every page uses the demo data in `src/data/demo.json`.

To use it, start the API, then create `.env.local` here:

```
API_URL=http://127.0.0.1:4000
API_KEY=one-of-the-API_KEYS-of-the-backend
```

Restart the website (rebuild if you use `npm start`). The header then shows **Live data**, the dashboard asks for a sign-in, and:

- tokens are kept in HTTP-only cookies and renewed in `src/proxy.ts`
- the browser never sees the API key; only the website's server calls the API
- the API decides what each role may do
- register and forgot-password lead to sign-in, because an administrator creates accounts

The API tests of the website run against a freshly seeded backend: see `e2e/api.spec.ts`.

## Project structure

```
src/
  app/[locale]/     (marketing) · (auth) · (dashboard)
  components/       ui · layout · shared · dashboard
  config/           brand, navigation, appearance defaults
  data/demo.json    demo data
  i18n/             languages, routing, navigation
  messages/         ar.json · en.json · ku.json
  lib/              data layer, session, SEO, formatting, validation
  proxy.ts          language redirects and session renewal
```

Pages never fetch on their own: `src/lib/data.ts` returns either the demo data or the API's answer, in the same shape.

## Customising

- **Brand:** edit `src/config/site.ts` and `src/app/icon.svg`
- **Colours:** edit `--brand` and `--brand-accent` in `src/app/globals.css`; palettes are the `data-light` and `data-dark` blocks of the same file
- **First-visit appearance:** `src/config/appearance.ts`
- **Text:** edit the files in `src/messages/`

### Add a language

1. Add it to `locales` and `localeMeta` in `src/i18n/config.ts`.
2. Create `src/messages/<code>.json` and import it in `tests/messages.test.ts`.
3. Add its names to `src/data/demo.json`. If it needs its own font, add it in `src/lib/fonts.ts` and `globals.css`.

### Write RTL-safe styles

Use `ms-` `me-` `ps-` `pe-` `start-` `end-` instead of `ml-` `mr-` `left-` `right-`, and add `rtl:rotate-180` to directional arrows.

## Notes

- Without a backend, sign-in and every change are demos.
- Set `NEXT_PUBLIC_SITE_URL` before deploying; canonical URLs, the sitemap and secure cookies use it.
- Corrections to the Kurdish and Arabic text are welcome.

## بالعربية

قالب Next.js 16 بثلاث لغات (العربية والإنجليزية والكردية السورانية) مع دعم حقيقي للكتابة من اليمين إلى اليسار، ولوحة تحكم محاسبية، وبيانات تجريبية تعمل دون أي خادم.

للتشغيل: `npm install` ثم `npm run dev`. ولاستخدام قاعدة بيانات حقيقية شغّل مشروع Trilingo-Api وضع `API_URL` و`API_KEY` في `.env.local`.

## License

[MIT](LICENSE)
