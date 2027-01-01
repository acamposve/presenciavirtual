import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const htaccess = readFileSync(join(root, 'public', '.htaccess'), 'utf8')

// The first Donweb deploy put an .htaccess with Options and module blocks in the
// document root and Apache answered 500 for every URL. Only the rewrite rules are
// verified on this host; keep the optional directives out so a future cleanup of
// this file cannot silently take the site down again.
test('the deployed .htaccess stays rewrite-only for the Donweb document root', () => {
  assert.match(htaccess, /<IfModule mod_rewrite\.c>/, 'mod_rewrite block is missing')
  assert.match(htaccess, /RewriteEngine On/, 'RewriteEngine On is missing')
  assert.match(htaccess, /RewriteRule \. \/index\.html \[L\]/, 'SPA fallback rule is missing')

  assert.doesNotMatch(
    htaccess,
    /^\s*Options\b/m,
    'Options directives caused a site-wide 500 on Donweb; keep .htaccess rewrite-only',
  )
  assert.doesNotMatch(
    htaccess,
    /^\s*AddOutputFilterByType\b/m,
    'module-specific filter directives caused problems; keep .htaccess rewrite-only',
  )
  assert.doesNotMatch(
    htaccess,
    /^\s*Expires(?:Active|Default)\b/m,
    'mod_expires directives are intentionally not part of the verified .htaccess',
  )
  assert.doesNotMatch(
    htaccess,
    /<IfModule mod_(?:deflate|expires|filter)\.c>/,
    'optional module blocks are intentionally not part of the verified .htaccess',
  )
})
