# Deploy

The site is published from GitHub Actions to a **Donweb Cloud Server with the
Ferozo panel** over FTPS.

## Pipeline

Workflow: [.github/workflows/deploy.yml](.github/workflows/deploy.yml)

| Event | `verify` | `deploy-config` | `deploy` |
| --- | --- | --- | --- |
| Pull request | runs | skipped | skipped |
| Push / merge to `main` | runs | checks the secrets | runs only when `deploy-config` is ready |
| Manual run on `main` | runs | checks the secrets | runs only when `deploy-config` is ready |

The jobs:

1. `verify` installs dependencies, lints the PHP endpoints and runs
   `npm run verify` (i18n parity, tests and the production build). A red verify
   stops the deploy.
2. `deploy-config` validates the GitHub secrets and the optional repository
   variables. If a secret is missing it emits a warning and leaves the deploy job
   skipped; it never uploads a partial site.
3. `deploy` writes `public/api/config.php` from the `API_CONFIG_PHP` secret, builds
   `dist/`, adds `dist/deploy-info.json` with the commit SHA, uploads `dist/` with
   FTPS and runs `scripts/verify-deploy.mjs` against the live domain.

Deploy jobs are serialized in the `deploy-donweb-ftp` concurrency group, so two
merges cannot upload at the same time. A manual run on `main` accepts
`clean_slate`, which deletes every file in the target directory before uploading;
it is intended only for the first migration cleanup.

## Host facts

- The FTP account root is the **account home**, not the document root. It contains
  `public_html/`, `etc/`, `mail/`, `logos/`, etc. The domain is served from
  **`/public_html/`**, which is where the old repository upload lives. The workflow
  defaults to `FTP_SERVER_DIR=/public_html/`.
- **Never upload to `/`.** An `.htaccess` placed in the home root is read by Apache
  for the site and caused a site-wide 500 in the first attempt; it had to be
  disabled. The workflow rejects `/` and `./` as targets, and only allows
  `clean_slate` for `/public_html/`.
- The home root `.htaccess` is also where Ferozo keeps the PHP handler for this
  account. Replacing it left PHP returning 503 while static files worked. Restore
  it from the panel (**Mi Sitio Web → Configuración de PHP**, save the version);
  do not recreate the handler by hand.
- Keep `public_html/.htaccess` rewrite-only. Adding `Options +FollowSymLinks`,
  `AddOutputFilterByType` or `Expires*` made Apache return 500 for every URL on this
  host. `tests/deploy-htaccess.test.mjs` guards the minimal version.
- The host is a Donweb Cloud Server at `vps-6802600-x.dattaweb.com` with a Ferozo
  panel. Use explicit FTPS on port 21 (`FTP_PROTOCOL=ftps`); a plain `ftp`
  connection can be rejected with `550 SSL/TLS required on the control channel`.
- Donweb may require an encrypted FTP control channel. The default is explicit
  FTPS on port 21 (`FTP_PROTOCOL=ftps`). A plain `ftp` connection can be rejected
  with `550 SSL/TLS required on the control channel`.

## Required GitHub configuration

Open **Settings → Secrets and variables → Actions** in the repository.

### Secrets

| Name | Value |
| --- | --- |
| `FTP_SERVER` | FTP host shown in Ferozo for the Cloud Server |
| `FTP_USERNAME` | FTP user |
| `FTP_PASSWORD` | FTP password |
| `API_CONFIG_PHP` | Complete contents of `public/api/config.php` |

Ferozo shows the host and user under **Mi Sitio Web → FTP** (for a Cloud Server
they are also under **Mi cuenta → Mis Servicios → Cloud & IaaS → Gestionar →
Software y accesos → Panel Ferozo**). The port is `21`; choose explicit FTP over
TLS. The password is not shown again: reset it from that screen if it is lost.

`API_CONFIG_PHP` is the full PHP file, not only the password. Start from
`public/api/config.example.php`:

```bash
cp public/api/config.example.php public/api/config.php
# Fill in the real ResellersPanel password (and any changed value), then:
gh secret set API_CONFIG_PHP < public/api/config.php
```

The old repository upload inside `public_html/` may contain
`public_html/public/api/config.php` (FTP path), which is the same file if it was
deployed before. Never commit it: it is git-ignored, and `dist/` must stay private
because the production build contains it.

The other FTP values can be loaded from the command line too:

```bash
gh secret set FTP_SERVER --body 'ftp.example.com'
gh secret set FTP_USERNAME --body 'ftp-user'
gh secret set FTP_PASSWORD
```

### Optional variables

| Name | Default | When to change it |
| --- | --- | --- |
| `FTP_SERVER_DIR` | `/public_html/` | Only if the document root changes |
| `FTP_PROTOCOL` | `ftps` | Set to `ftp` only if the server refuses FTPS |
| `FTP_SECURITY` | `loose` | Set to `strict` when `FTP_SERVER` is the certificate's hostname |
| `FTP_PORT` | `21` | Only if the FTP port changes |
| `SITE_URL` | `https://presenciavirtual.net` | If the canonical domain changes |

`FTP_SECURITY=loose` keeps FTPS encryption but does not require the certificate to
match the hostname. It is the default because this server's certificate is issued
for `vps-6802600-x.dattaweb.com`; the aliases `ftp.presenciavirtual.net` and
`vps-6802600-x.ferozo.com` do not match it. If you set `FTP_SERVER` to
`vps-6802600-x.dattaweb.com`, set `FTP_SECURITY=strict` to verify the certificate.

They can be set with **New repository variable**, or with
`gh variable set FTP_SERVER_DIR --body '/public_html/'`.

## First deployment

The site's document root (`/public_html/` on FTP) still serves the old repository
upload: the URL `/` returns the Vite development `index.html` (`/src/main.jsx`),
`/src`, `/vite.config.js` and `/package.json` are public, and `/api/ping.php` is
404. The normal FTP sync only deletes files it has tracked itself, so it will not
remove those stale source files on its own.

1. Save any server-only file you need, especially `api/config.php`, before
   deleting anything. The new deploy recreates `api/config.php` from the
   `API_CONFIG_PHP` secret.
2. Add the four secrets above.
3. Go to **Actions → Verify and deploy → Run workflow**, choose `main`, check
   `clean_slate` and run it. This wipes `/public_html/` and uploads only `dist/`.
   `clean_slate` is refused unless `FTP_SERVER_DIR` is `/public_html/`, because it
   is destructive. It also removes hidden directories such as `.well-known`; SSL
   renewal recreates what it needs, but keep that in mind.
4. Alternatively, remove the old repository files manually with FileZilla (keep
   `api/config.php` if you rely on it) and let the normal push deploy run.
5. After that, every push/merge to `main` deploys automatically. No manual step
   is needed.

If a required secret is missing, the run still verifies the code but the
`deploy` job is skipped. The run summary lists the missing names.

## Post-deploy checks

`scripts/verify-deploy.mjs` runs against `SITE_URL` after the FTP upload:

- `/deploy-info.json` matches the commit SHA of the workflow run;
- the home page and `/domains` return the production HTML, not `/src/main.jsx`;
- the hashed JavaScript and CSS assets return HTTP 200;
- `/api/ping.php` reports `config_present`, `has_username`, `has_password`, `curl`
  and the HTTPS wrapper;
- `/api/config.php` returns HTTP 403 (the API `.htaccess` is enforced);
- `/api/domain-check.php?name=presenciavirtual&tlds=com` returns a live price
  from ResellersPanel;
- `/contact-send.php` returns HTTP 405 for GET, without sending mail.

The `deploy-info.json` check is the one that proves the new commit reached the
live document root. Without it, an FTP path pointing at the wrong directory
could leave an older, still-valid build online and all the other checks would
pass.

Run the checks locally after a manual upload:

```bash
SITE_URL=https://presenciavirtual.net EXPECTED_COMMIT="$(git rev-parse HEAD)" \
  node scripts/verify-deploy.mjs
```

The workflow also runs `node scripts/verify-deploy.mjs` with `EXPECTED_COMMIT`
set to the pushed SHA.

## Manual fallback

If the workflow cannot run, the same artifact can be published by hand:

1. On `main`, run `npm run verify`.
2. Put the live `public/api/config.php` in place (it is git-ignored).
3. Run `npm run build`.
4. Upload the whole contents of `dist/` to `/public_html/`, preserving the layout.
5. Run the verification command from the previous section.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `550 SSL/TLS required on the control channel` | Keep `FTP_PROTOCOL=ftps` (the default) and port 21. |
| FTPS certificate error | Use the hostname `vps-6802600-x.dattaweb.com` and `FTP_SECURITY=strict`, or keep `FTP_SECURITY=loose` with an alias. |
| `Timeout (control socket)` or connection refused | The Cloud Server firewall may be blocking the runner. Allow TCP 21 (and the passive data range) from GitHub runners, or use a self-hosted runner. The Cloud Server also supports SSH/SFTP on port 22 if FTP cannot be opened. |
| Deploy job skipped | The run summary names the missing secrets. Add them, then run the workflow again or push to `main`. |
| Home page check sees `/src/main.jsx` | The FTP target is not the document root. On this Cloud Server it must be `/public_html/`; `/` is the account home and must not be used. |
| `api/ping.php: config_present is false` | `API_CONFIG_PHP` was not written or the build did not copy it. Check the secret contains a complete PHP file starting with `<?php`. |
| `/api/config.php` is not 403 | Apache did not apply `api/.htaccess`; check `AllowOverride`. |
| `/domains` returns 404 | The root `.htaccess` was not uploaded or Apache is not applying `mod_rewrite`. |
| `500` on every URL after a deploy | The target is wrong or an `.htaccess` was uploaded to the FTP home root. Remove/disable it there and deploy to `/public_html/`. |
| `503` only on `.php` URLs while static files return 200 | Ferozo's PHP handler is missing or broken in the account home `.htaccess`. Re-save **Mi Sitio Web → Configuración de PHP** in Ferozo (and restart the PHP service if the panel offers it); do not upload `.htaccess` to `/`. |
| `deploy-info.json` commit mismatch | The upload went to another directory or the CDN served an old copy. Re-run and confirm `FTP_SERVER_DIR=/public_html/`. |
| `resellerspanel` error on domain-check | Check the `api_password` and `api_username` inside `API_CONFIG_PHP`. The endpoint returns the upstream error without exposing credentials. |

## Security notes

- Use explicit FTPS, not plain FTP. Prefer `FTP_SECURITY=strict` with the
  certificate's hostname. Never commit `public/api/config.php`, `dist/`, or any
  credential.
- GitHub secrets are masked in logs. The workflow only prints the FTP host, user,
  protocol, port, directory and site URL; it never prints the password or the
  contents of `API_CONFIG_PHP`.
- `clean_slate` is restricted to `FTP_SERVER_DIR=/public_html/` in code. Keep it
  off for normal deploys.
- GitHub-hosted runner IP ranges change; do not rely on a permanent firewall
  allowlist for a single IP. If the Cloud Server firewall blocks the runners, SSH
  deployment or a self-hosted runner is more reliable than opening FTP to every
  GitHub address.
