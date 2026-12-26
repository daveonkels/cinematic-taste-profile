# Cloudflare deployment

This no-build static site is deployed directly from `public/`.

- Production URL: `https://cinema.onk.io`
- Worker: `cinema-onk-io`
- Routing: the production custom domain is declared in `wrangler.jsonc`

## Validate and deploy

```sh
env -u CF_API_TOKEN -u CLOUDFLARE_API_TOKEN npx --yes wrangler@4.112.0 deploy --dry-run
env -u CF_API_TOKEN -u CLOUDFLARE_API_TOKEN npx --yes wrangler@4.112.0 deploy
```

Wrangler uses its local OAuth login. Do not add credentials to the repository.
Cloudflare Web Analytics is managed in the Cloudflare dashboard. To roll back,
run `npx wrangler rollback <version-id>`.

## Browser security

Cloudflare serves the response policies in `public/_headers`. HSTS applies only to cinema.onk.io. The script policy allows local scripts, the Cloudflare analytics beacon and the exact inline script that enables the JS layout. If you edit that inline script, update its SHA-256 hash in the policy and test the page in a browser before deploying.
