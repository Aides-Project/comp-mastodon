// Explicit integration test for an unsigned local ZIP and a disposable debug workspace.
// No connection credentials, browser flow, models, Mastodon requests or existing user profile.
import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { isAbsolute, join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'

const { AIDES_COMPONENT_CLI: cli, AIDES_DEBUG_SERVER: server } = process.env
const zip = process.argv[2]
assert(zip && isAbsolute(cli) && isAbsolute(server))
const {
  manageRequest, checkInstallation, planWidgetPlacement, checkWidgetPlacement
} = await import(new URL('./lib/isolated.mts', pathToFileURL(cli)))
const run = (...args) => JSON.parse(execFileSync(process.execPath, [cli, ...args]))
assert.equal(run('verify', zip, zip + '.sha256').ok, true)
const { manifest, hostRequirements } = run('inspect', zip)
assert.equal(manifest.id, 'mastodon')
for (const group of ['connectors','views','widgets','skills']) {
  assert.deepEqual(manifest[group]?.map(row => row.id), ['mastodon'], group)
}
assert.deepEqual(hostRequirements, { service: 1, ecosystemServices: 2, serviceGroups: 1, widgetPresentation: 1 })

const listener = createServer().listen(0, '127.0.0.1')
await once(listener, 'listening')
const port = listener.address().port
listener.close()
await once(listener, 'close')
const home = realpathSync(mkdtempSync(join(tmpdir(), 'mastodon-check-')))
const data = join(home, 'workspace')
const env = {
  PATH: '/usr/bin:/bin:/usr/sbin:/sbin', HOME: home, TMPDIR: home,
  AIDES_DATA_DIR: data, AIDES_TEST_COMPONENT_ROOT: data, AIDES_MODEL_CACHE_DIR: join(home, 'models'),
  AIDES_HOST: '127.0.0.1', AIDES_PORT: String(port)
}
const child = spawn(server, ['serve'], { cwd: home, env, stdio: 'ignore' })
const stopped = once(child, 'exit').catch(() => {})
const interrupt = () => child.kill('SIGTERM')
process.once('SIGINT', interrupt)
process.once('SIGTERM', interrupt)
let token
async function call(route, body, denied = false) {
  const reply = await fetch('http://127.0.0.1:' + port + '/api/v1/' + route, {
    method: body ? 'POST' : 'GET', redirect: 'error', signal: AbortSignal.timeout(15000),
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined
  })
  const context = [route, body?.action, reply.status].join(' ')
  if (denied) {
    assert.ok([400, 403, 409, 422].includes(reply.status), context)
    return reply.status
  }
  assert.ok(reply.ok, context)
  return reply.json()
}

try {
  for (let i = 0; ; i++) {
    assert(i < 100 && child.pid && child.exitCode === null && child.signalCode === null)
    if (await call('health').then(v => v.status === 'ok', () => false)) break
    await delay(100)
  }
  const code = execFileSync(server, ['invite'], { env, cwd: home, encoding: 'utf8' }).trim()
  token = (await call('pair', { name: 'Mastodon offline test', code })).token
  assert(token)
  const area = randomUUID().toUpperCase()
  await call('areas', { name: 'Synthetic reading room', icon: 'book', id: area })
  const api = (action, fields, denied) =>
    call('components/manage', manageRequest(action, fields, hostRequirements), denied)
  const catalog = () => api('catalog', { area, localeCapability: 3 })
  const change = async (action, fields, denied) => api(action, { revision: (await catalog()).revision, ...fields }, denied)
  const initial = await catalog()
  const { workspaceID } = initial
  assert.equal(initial.installations.length, 0)
  const install = manageRequest('install', { revision: initial.revision, zip: readFileSync(zip).toString('base64') }, hostRequirements)
  const legacy = structuredClone(install)
  delete legacy.hostCapabilities.serviceGroups
  const incompatible = await call('components/manage', legacy, true)
  assert.equal((await catalog()).installations.length, 0)
  const { installation, generation } = await call('components/manage', install)
  checkInstallation(await catalog(), hostRequirements, installation, generation)
  const membership = { area, installation, generation, workspaceID }
  await change('join', membership)
  const entry = 'mastodon'
  const [installed] = (await catalog()).installations
  // Widget presentation is negotiated separately from service permissions.
  const oldCatalog = structuredClone(manageRequest('catalog', { area, localeCapability: 3 }, hostRequirements))
  delete oldCatalog.hostCapabilities.widgetPresentation
  const [oldItem] = (await call('components/manage', oldCatalog)).installations
  assert.deepEqual(oldItem.hostRequirements, { service: 1, ecosystemServices: 2, serviceGroups: 1 })
  assert.deepEqual(oldItem.manifest.widgets, installed.manifest.widgets)
  assert.equal(oldItem.widgetTemplates, undefined)
  for (const labels of Object.values(oldItem.locales)) {
    assert.ok(!Object.keys(labels).some(key => key.startsWith('widget.mastodon.sample.')))
  }
  const operations = ['home', 'bookmarks', 'detail', 'preview', 'bookmark', 'unbookmark', 'post']
  const purposes = installed.connectors[entry].purposeUses
  assert.deepEqual(new Set(Object.keys(purposes)), new Set(operations))
  for (const uses of Object.values(purposes)) assert.deepEqual(uses, ['display'])

  // An offline ZIP is never the reviewed installation. Neither generic OAuth
  // nor a manual credential can authorize this component.
  const auth = await api('oauthProfiles', { workspaceID, installation, entry })
  assert.equal(auth.availability, 'untrustedComponent')
  assert.equal(auth.profiles.length, 0)
  assert.equal(auth.manualScopes?.length ?? 0, 0)
  const resource = 'mastodon.posts.example.org.101'
  const connection = randomUUID().toUpperCase()
  const forged = await change('catalog', { workspaceID, area, connection, installation, mastodonChoice: 'display' }, true)
  const binding = { area, installation, kind: 'connector', entry, enabled: true,
    operations: operations.slice(0, 4), resources: [resource], dataPurposes: ['display'] }
  const unknown = await change('bind', { binding: { ...binding, connection } }, true)
  assert.equal(unknown, 403)
  assert.equal(forged, 403)
  const model = await change('bind', { binding: { ...binding, dataPurposes: ['display','model'] } }, true)
  assert.equal(model, 403)
  assert.equal((await catalog()).bindings.length, 0)
  await change('bind', { binding })
  const [connector] = (await catalog()).bindings
  assert.equal(connector.kind, 'connector')
  assert.ok(!connector.connection)
  assert.deepEqual(new Set(connector.operations), new Set(binding.operations))
  const checks = { incompatible, legacySamplesHidden: true, unknown, forged, model, availability: auth.availability }
  const revoked = []
  assert.deepEqual(installed.languages, ['en','zh-Hans'])
  for (const lang of installed.languages) {
    const names = JSON.parse(readFileSync(new URL('../component/locales/' + lang + '.json', import.meta.url)))
    for (const group of ['connectors','views','widgets','skills']) {
      for (const item of manifest[group]) {
        const key = group.slice(0,-1) + '.' + item.id + '.name'
        assert.equal(installed.locales[lang][key], names[key])
      }
    }
    const hint = installed.locales[lang]['connector.mastodon.resourceHint']
    assert.equal(hint, names['connector.mastodon.resourceHint'])
    assert.match(hint, /mastodon\./)
  }
  for (const kind of ['view','widget']) {
    const item = manifest[kind + 's'][0]
    const page = JSON.parse(readFileSync(new URL('../component/' + item.entry, import.meta.url)))
    await change('bind', { binding: { area, installation, kind, entry, enabled: true, connector: connector.id } })
    const active = await catalog()
    const bound = active.bindings.find(row => row.kind === kind)
    const scope = { area, binding: bound.id, version: bound.version, presentationVersion: 4 }
    const { widgetPresentation, ...livePage } = page
    if (kind === 'widget') {
      assert.deepEqual(installed.widgetTemplates[entry], { size: page.size, widgetPresentation })
      const placement = planWidgetPlacement(active, bound, randomUUID().toUpperCase())
      if (placement) {
        checks.hiddenPage = await api('page', scope, true)
        assert.equal(checks.hiddenPage, 403)
        const receipt = await api('widgetLayout', placement)
        checkWidgetPlacement(await catalog(), placement, receipt)
      }
    }
    assert.deepEqual((await api('page', scope)).page, livePage)
    const denied = await api('invoke', { ...scope, operation:'home', source:'home', input:{resource},
      ...(kind === 'widget' ? {readOnly:true} : {}), requestID:randomUUID(), timeZone:'UTC', locale:'en' }, true)
    await change('remove', { binding: bound.id })
    const removed = await api('page', scope, true)
    assert.equal(denied, 403)
    assert.equal(removed, 403)
    revoked.push(scope)
    checks[kind] = { unconnected: denied, removed }
  }
  await change('remove', { binding: connector.id })
  await change('bind', { binding: { area, installation, kind: 'skill', entry, enabled: true } })
  assert.deepEqual((await catalog()).bindings.map(row => row.kind), ['skill'])
  checks.draftWithoutConnection = true
  await change('leave', membership)
  await change('uninstall', { installation })
  const final = await catalog()
  assert.equal(final.installations.length, 0)
  assert.equal(final.bindings.length, 0)
  // A clean reinstall must not resurrect either page or any account grants.
  const fresh = await change('install', { zip: install.zip })
  checkInstallation(await catalog(), hostRequirements, fresh.installation, fresh.generation)
  assert.notEqual(fresh.generation, generation)
  const freshMembership = { ...membership, installation: fresh.installation, generation: fresh.generation }
  await change('join', freshMembership)
  assert.deepEqual((await catalog()).bindings, [])
  for (const scope of revoked) assert.equal(await api('page', scope, true), 403)
  await change('leave', freshMembership)
  await change('uninstall', { installation: fresh.installation })
  assert.equal((await catalog()).installations.length, 0)
  console.log({ id: entry, ...checks, revokedAfterReinstall: revoked.length, uninstalled: true })
} finally {
  if (child.exitCode === null && child.signalCode === null && child.pid) {
    child.kill('SIGTERM')
    const timer = setTimeout(() => child.kill('SIGKILL'), 5000)
    await stopped
    clearTimeout(timer)
  }
  rmSync(home, { recursive: true, force: true })
}
