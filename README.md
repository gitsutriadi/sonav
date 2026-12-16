# SONav Web

SONav Web is a local-first browser desktop environment for desktop and Android. It combines a browser-native desktop shell with built-in apps and optional hybrid runtimes.

## Development

- Node.js 20.19+ or 22.12+
- npm

Run `npm install`, `npm run typecheck`, `npm run build`, then `npm run dev`.

## Deployment

The `main` branch is deployed to GitHub Pages by `.github/workflows/deploy.yml`. The custom domain is `sonav.sutriadi.com` via `public/CNAME`. Configure the DNS CNAME to `gitsutriadi.github.io`, enable GitHub Pages with GitHub Actions as source, and enable HTTPS after DNS verification.

## Add Web App

The Web Apps application stores user-added website entries in IndexedDB on this device. Embedded mode uses a sandboxed iframe when permitted by the site; Standalone opens a browser tab; Shortcut launches the URL. Arbitrary websites are not converted into native PWAs. Sites may block iframe embedding with CSP `frame-ancestors` or `X-Frame-Options`.

## Runtime limitations

WebContainers are lazy-loaded and require cross-origin isolation and `SharedArrayBuffer`. Local Vite server/preview include COOP/COEP headers. GitHub Pages does not provide arbitrary response-header configuration, so WebContainers may be unavailable there unless a compatible proxy/hosting layer supplies those headers. Review WebContainer API licensing and Android compatibility before production.

## Data policy

Core settings and installed Web App metadata are stored in origin-scoped IndexedDB. No SONav backend is required.
