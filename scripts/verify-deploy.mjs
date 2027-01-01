#!/usr/bin/env node
// Post-deploy checks for the Donweb/Ferozo production site.
//
// The FTP target is the document root, so a successful upload is not proof that
// the live domain changed: if an FTP variable points somewhere else, the old site
// keeps answering. These checks therefore inspect the public site, and the commit
// stamp written into dist/deploy-info.json by the workflow proves which build is
// actually being served.
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const DEFAULT_SITE_URL = 'https://presenciavirtual.net'
const REQUEST_TIMEOUT_MS = 20_000
const DEFAULT_ATTEMPTS = 3
const DEFAULT_RETRY_DELAY_MS = 2_000

function fail(message) {
  throw new Error(message)
}

function expect(condition, message) {
  if (!condition) fail(message)
}

function normalizeSiteUrl(value) {
  const trimmed = String(value || '').trim().replace(/\/+$/, '')
  if (!/^https?:\/\/[^/]+/i.test(trimmed)) {
    fail(`SITE_URL must be an absolute http(s) URL. Got: ${value}`)
  }
  return trimmed
}

function withCacheBust(url, tag) {
  return `${url}${url.includes('?') ? '&' : '?'}deploy=${encodeURIComponent(tag)}`
}

function jsAssets(html) {
  return [...html.matchAll(/<script\b[^>]*\bsrc="(\/assets\/[^"]+\.js)"/g)].map((match) => match[1])
}

function cssAssets(html) {
  return [...html.matchAll(/<link\b[^>]*\bhref="(\/assets\/[^"]+\.css)"/g)].map((match) => match[1])
}

function assertBuiltShell(label, html) {
  expect(html.includes('<div id="root"'), `${label}: #root mount point is missing`)
  expect(
    !html.includes('/src/main.jsx'),
    `${label}: serving the Vite development entry (/src/main.jsx), not the production build`,
  )

  const js = jsAssets(html)
  const css = cssAssets(html)
  expect(js.length > 0, `${label}: no hashed /assets/*.js in the HTML`)
  expect(css.length > 0, `${label}: no hashed /assets/*.css in the HTML`)
  return { js, css }
}

async function request(url, { fetchImpl, accept = '*/*' }) {
  const response = await fetchImpl(url, {
    redirect: 'follow',
    cache: 'no-store',
    headers: {
      accept,
      'cache-control': 'no-cache',
      pragma: 'no-cache',
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })
  const body = await response.text()
  return { status: response.status, headers: response.headers, body }
}

async function jsonFrom(url, fetchImpl, label) {
  const response = await request(url, { fetchImpl, accept: 'application/json' })
  expect(
    response.status === 200,
    `${label}: expected HTTP 200, got ${response.status}`,
  )
  const contentType = response.headers.get('content-type') || ''
  expect(
    contentType.includes('application/json'),
    `${label}: expected JSON, got ${contentType || 'no content-type'}`,
  )
  try {
    return JSON.parse(response.body)
  } catch {
    fail(`${label}: response is not valid JSON`)
  }
}

export async function verifyDeployment({
  siteUrl = process.env.SITE_URL || DEFAULT_SITE_URL,
  expectedCommit = process.env.EXPECTED_COMMIT || '',
  attempts = DEFAULT_ATTEMPTS,
  retryDelayMs = DEFAULT_RETRY_DELAY_MS,
  fetchImpl = globalThis.fetch,
  sleep = (ms) => new Promise((resolveDelay) => setTimeout(resolveDelay, ms)),
  log = console.log,
} = {}) {
  const base = normalizeSiteUrl(siteUrl)
  const tag = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const maxAttempts = Math.max(1, Number(attempts) || 1)

  if (typeof fetchImpl !== 'function') {
    fail('No fetch implementation available; Node.js 18 or newer is required.')
  }

  const checks = []

  // First, if the caller knows the commit it just deployed, prove that the live
  // domain is serving that exact build. Every other check could pass against a
  // previous good deployment; this one cannot.
  if (expectedCommit) {
    checks.push({
      name: 'deploy-info.json matches the commit just deployed',
      attempts: maxAttempts,
      run: async () => {
        const data = await jsonFrom(
          withCacheBust(`${base}/deploy-info.json`, tag),
          fetchImpl,
          'deploy-info.json',
        )
        expect(
          data.commit === expectedCommit,
          `deploy-info.json: expected commit ${expectedCommit}, got ${data.commit || 'nothing'}`,
        )
        return `commit ${String(data.commit).slice(0, 12)}`
      },
    })
  }

  checks.push(
    {
      name: 'home page serves the production build',
      attempts: maxAttempts,
      run: async () => {
        const { status, headers, body } = await request(withCacheBust(`${base}/`, tag), {
          fetchImpl,
          accept: 'text/html',
        })
        expect(status === 200, `home: expected HTTP 200, got ${status}`)
        expect(
          (headers.get('content-type') || '').includes('text/html'),
          `home: expected HTML, got ${headers.get('content-type') || 'no content-type'}`,
        )

        const { js, css } = assertBuiltShell('home', body)
        for (const path of [...js, ...css]) {
          const asset = await request(`${base}${path}`, { fetchImpl })
          expect(asset.status === 200, `asset ${path}: expected HTTP 200, got ${asset.status}`)
          expect(asset.body.length > 0, `asset ${path}: empty response`)
        }
        return `${js.length} JS and ${css.length} CSS hashed asset(s)`
      },
    },
    {
      name: 'deep link /domains is served by the front controller',
      attempts: maxAttempts,
      run: async () => {
        const { status, body } = await request(withCacheBust(`${base}/domains`, tag), {
          fetchImpl,
          accept: 'text/html',
        })
        expect(status === 200, `/domains: expected HTTP 200, got ${status}`)
        assertBuiltShell('/domains', body)
        return 'HTTP 200'
      },
    },
    {
      name: 'api/ping.php reports a loaded config',
      attempts: maxAttempts,
      run: async () => {
        const data = await jsonFrom(
          withCacheBust(`${base}/api/ping.php`, tag),
          fetchImpl,
          'api/ping.php',
        )
        expect(data.ok === true, 'api/ping.php: ok is not true')
        const ping = data.checks || {}
        expect(ping.config_present === true, 'api/ping.php: config_present is false')
        expect(ping.has_username === true, 'api/ping.php: api_username is empty')
        expect(ping.has_password === true, 'api/ping.php: api_password is empty')
        expect(ping.curl === true, 'api/ping.php: PHP curl extension is missing')
        expect(ping.https_wrapper === true, 'api/ping.php: PHP https wrapper is missing')
        return `PHP ${ping.php_version || 'unknown'}, config present`
      },
    },
    {
      name: 'api/config.php is denied by .htaccess',
      attempts: maxAttempts,
      run: async () => {
        const { status } = await request(withCacheBust(`${base}/api/config.php`, tag), {
          fetchImpl,
        })
        expect(status === 403, `api/config.php: expected HTTP 403, got ${status}`)
        return 'HTTP 403'
      },
    },
    {
      name: 'api/domain-check.php returns a live price',
      attempts: Math.min(maxAttempts, 2),
      run: async () => {
        const data = await jsonFrom(
          withCacheBust(`${base}/api/domain-check.php?name=presenciavirtual&tlds=com`, tag),
          fetchImpl,
          'api/domain-check.php',
        )
        expect(data.ok === true, `api/domain-check.php: ${data.error || 'ok is not true'}`)
        expect(
          Array.isArray(data.results) && data.results.length > 0,
          'api/domain-check.php: no results',
        )
        const result = data.results.find((item) => item.tld === 'com')
        expect(result, 'api/domain-check.php: missing .com result')
        expect(
          typeof result.price === 'number' && result.price > 0,
          `api/domain-check.php: invalid .com price (${result.price})`,
        )
        return `presenciavirtual.com at USD ${result.price}`
      },
    },
    {
      name: 'contact-send.php rejects GET with 405 JSON',
      attempts: Math.min(maxAttempts, 2),
      run: async () => {
        const response = await request(withCacheBust(`${base}/contact-send.php`, tag), {
          fetchImpl,
          accept: 'application/json',
        })
        expect(
          response.status === 405,
          `contact-send.php: expected HTTP 405, got ${response.status}`,
        )
        let data
        try {
          data = JSON.parse(response.body)
        } catch {
          fail('contact-send.php: response is not valid JSON')
        }
        expect(
          data.ok === false && data.error === 'method_not_allowed',
          'contact-send.php: unexpected JSON',
        )
        return 'HTTP 405'
      },
    },
  )

  const results = []
  for (const check of checks) {
    const checkAttempts = Math.max(1, Number(check.attempts) || 1)
    let result

    for (let attempt = 1; attempt <= checkAttempts; attempt += 1) {
      try {
        const detail = await check.run()
        result = { name: check.name, ok: true, detail }
        break
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error)
        if (attempt === checkAttempts) {
          result = { name: check.name, ok: false, detail }
        } else {
          log(`RETRY ${check.name} (${attempt}/${checkAttempts}): ${detail}`)
          await sleep(retryDelayMs)
        }
      }
    }

    results.push(result)
    log(`${result.ok ? 'PASS' : 'FAIL'} ${result.name}${result.detail ? ` — ${result.detail}` : ''}`)
  }

  const failed = results.filter((item) => !item.ok)
  log('')
  if (failed.length > 0) {
    log(`Deploy verification FAILED: ${failed.length} of ${results.length} checks failed.`)
  } else {
    log(`Deploy verification passed: ${results.length} checks.`)
  }

  return { ok: failed.length === 0, checks: results }
}

const isMain =
  process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)

if (isMain) {
  try {
    const result = await verifyDeployment()
    if (!result.ok) process.exitCode = 1
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  }
}
