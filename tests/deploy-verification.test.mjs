import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { verifyDeployment } from '../scripts/verify-deploy.mjs'

const COMMIT = 'a'.repeat(40)
const BUILT_HTML = `<!doctype html>
<html lang="es"><head>
  <link rel="stylesheet" crossorigin href="/assets/index-abc123.css">
</head><body>
  <div id="root"></div>
  <script type="module" crossorigin src="/assets/index-abc123.js"></script>
</body></html>`
const DEV_HTML = `<!doctype html>
<html><body><div id="root"></div><script type="module" src="/src/main.jsx"></script></body></html>`

const PING = {
  ok: true,
  checks: {
    config_present: true,
    has_username: true,
    has_password: true,
    curl: true,
    https_wrapper: true,
    php_version: '8.3.6',
  },
}

const DOMAIN_CHECK = {
  ok: true,
  name: 'presenciavirtual',
  results: [
    {
      domain: 'presenciavirtual.com',
      tld: 'com',
      available: true,
      price: 14.99,
      regularPrice: 14.99,
      promo: false,
      currency: 'USD',
      registerUrl: 'https://pvirtual.duoservers.com/dominios/resultados/?sld=presenciavirtual',
    },
  ],
}

function startSite({ mode = 'built' } = {}) {
  const server = createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost')
    const send = (status, type, body) => {
      res.writeHead(status, { 'content-type': type })
      res.end(typeof body === 'string' ? body : JSON.stringify(body))
    }

    if (pathname === '/' || pathname === '/domains') {
      return send(200, 'text/html; charset=UTF-8', mode === 'dev' ? DEV_HTML : BUILT_HTML)
    }
    if (pathname === '/assets/index-abc123.js') return send(200, 'text/javascript', 'console.log(1)')
    if (pathname === '/assets/index-abc123.css') return send(200, 'text/css', 'body{}')
    if (pathname === '/api/ping.php') return send(200, 'application/json', PING)
    if (pathname === '/api/config.php') return send(403, 'text/html', 'Forbidden')
    if (pathname === '/api/domain-check.php') return send(200, 'application/json', DOMAIN_CHECK)
    if (pathname === '/contact-send.php') {
      return send(405, 'application/json', { ok: false, error: 'method_not_allowed' })
    }
    if (pathname === '/deploy-info.json') {
      return send(200, 'application/json', { commit: COMMIT, ref: 'main', runId: '1' })
    }
    return send(404, 'text/html', 'Not found')
  })

  return new Promise((resolveListen) => {
    server.listen(0, '127.0.0.1', () => {
      resolveListen({ server, baseUrl: `http://127.0.0.1:${server.address().port}` })
    })
  })
}

const silent = () => {}

test('verifyDeployment passes when the production bundle and API respond', async (t) => {
  const site = await startSite()
  t.after(() => site.server.close())

  const result = await verifyDeployment({
    siteUrl: site.baseUrl,
    expectedCommit: COMMIT,
    attempts: 1,
    log: silent,
  })

  assert.equal(
    result.ok,
    true,
    result.checks
      .filter((check) => !check.ok)
      .map((check) => `${check.name}: ${check.detail}`)
      .join('; '),
  )
})

test('verifyDeployment fails when the docroot serves the Vite development entry', async (t) => {
  const site = await startSite({ mode: 'dev' })
  t.after(() => site.server.close())

  const result = await verifyDeployment({
    siteUrl: site.baseUrl,
    attempts: 1,
    log: silent,
  })

  assert.equal(result.ok, false, 'the development entry must not pass verification')
  const home = result.checks.find((check) => check.name === 'home page serves the production build')
  assert.equal(home.ok, false)
  assert.match(home.detail, /\/src\/main\.jsx|development entry/)
})

test('verifyDeployment fails when deploy-info.json belongs to another commit', async (t) => {
  const site = await startSite()
  t.after(() => site.server.close())

  const result = await verifyDeployment({
    siteUrl: site.baseUrl,
    expectedCommit: 'b'.repeat(40),
    attempts: 1,
    log: silent,
  })

  assert.equal(result.ok, false, 'a different commit must not be reported as deployed')
  const deployInfo = result.checks.find((check) =>
    check.name.startsWith('deploy-info.json matches'),
  )
  assert.equal(deployInfo.ok, false)
  assert.match(deployInfo.detail, /expected commit/)
})
