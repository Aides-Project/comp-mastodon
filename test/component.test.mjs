import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)))
const manifest = read('../component/component.json')
const connector = read('../component/connectors/mastodon.json')
const cases = read('./fixtures/contracts.json')
const ops = Object.fromEntries(connector.operations.map(op => [op.id, op]))
const filters = ['resource', 'author', 'query', 'page']
const selection = ['resource', 'id', 'author', 'version']
const draft = ['resource', 'body', 'visibility', 'language', 'authorship', 'warning']
const contract = {
  home: ['read', filters], bookmarks: ['read', filters],
  detail: ['read', ['resource', 'id']], preview: ['read', draft],
  bookmark: ['update', selection], unbookmark: ['update', selection],
  post: ['create', [...draft, 'mentions', 'review']]
}

test('A single account-bound profile exposes only seven explicit native operations', () => {
  assert.equal(manifest.schemaVersion, 1)
  assert.equal(manifest.minAidesVersion, '0.8.6')
  assert.equal(manifest.id, 'mastodon')
  assert.equal(manifest.version, '1.0.0')
  assert.deepEqual(manifest.connectors, [{id: 'mastodon', name: 'Mastodon', entry: 'connectors/mastodon.json'}])
  assert.deepEqual(Object.keys(connector).sort(), ['connections', 'operations', 'resources'])
  assert.deepEqual(connector.connections, [{id: 'mastodon', origin: 'https://mastodon.invalid'}])
  assert.deepEqual(connector.resources, [{id: 'resource', type: 'resource'}])
  assert.equal(connector.operations.length, Object.keys(contract).length)
  for (const [id, [action, fields]] of Object.entries(contract)) {
    const op = ops[id]
    assert.deepEqual(op.execution, {adapter: 'host', version: 1, capability: 'service', profile: {id: 'mastodon'}, action})
    assert.equal(op.connection, 'mastodon')
    assert.deepEqual(op.resources, ['resource'])
    assert.deepEqual(op.effects, [action, 'outbound'])
    assert.deepEqual(op.availability, ['view'])
    assert.deepEqual(new Set(Object.keys(op.input.properties)), new Set(fields))
    assert.equal(op.input.properties.resource.format, 'resource')
    for (const field of Object.values(op.input.properties)) assert.equal(field.type, 'string')
    assert.ok(op.input.required.includes('resource'))
    assert.deepEqual(op.output.required, ['status','resource','instance','account','asOf','items'])
    for (const shape of [op.input, op.output, op.output.properties.items.items]) {
      assert.equal(shape.additionalProperties, false)
    }
    const list = fields === filters
    assert.equal(op.output.properties.items.maxItems, list ? 20 : 1)
    assert.equal('next' in op.output.properties, list)
    if (action === 'update') assert.deepEqual(op.input.required, selection)
  }
})

test('Preview and post agree on the exact draft, audience, authorship and receipt boundaries', () => {
  for (const key of draft) {
    assert.deepEqual(ops.preview.input.properties[key], ops.post.input.properties[key])
    assert.equal(ops.preview.input.required.includes(key), key !== 'warning')
    assert.equal(ops.post.input.required.includes(key), key !== 'warning')
  }
  assert.deepEqual(ops.post.input.properties.visibility.enum, ['public', 'unlisted', 'private', 'direct'])
  assert.deepEqual(ops.post.input.properties.authorship.enum, ['self', 'assisted'])
  const preview = ops.preview.output.properties.items.items
  for (const field of ['review', 'mentions']) {
    assert.ok(ops.post.input.required.includes(field) && preview.required.includes(field))
    assert.deepEqual(ops.post.input.properties[field], preview.properties[field])
  }
  const receipt = ops.post.output.properties.items.items
  assert.deepEqual(Object.keys(receipt.properties), ['id','title','link','visibility','readback'])
  assert.deepEqual(receipt.properties.readback.enum, ['verified','notAuthorized','unavailable'])
})

test('Contract cases reject other callers, arbitrary URLs and extra fields in returned rows', () => {
  for (const operation of Object.keys(contract)) {
    const entries = cases.filter(x => x.operation === operation && x.connector === manifest.id)
    const ok = entries.find(x => x.expect === 'accept' && x.output)
    assert.equal(ok.caller, 'view')
    assert.equal(ok.input.resource, ok.output.resource)
    assert.equal(ok.input.resource, 'mastodon.' + ok.output.account.replace(':', '.'))
    const denied = entries.filter(x => x.expect === 'deny')
    for (const caller of ['agent','widget','automation']) {
      assert.ok(denied.some(x => x.caller === caller))
    }
    assert.ok(denied.some(x => x.input.url))
    assert.ok(denied.some(x => x.output?.items[0]?.token))
  }
})

test('Synthetic responses distinguish removed, incomplete and unknown data from a valid empty page', () => {
  const ok = cases.filter(x => x.expect === 'accept' && x.output)
  assert.deepEqual(new Set(ok.map(x => x.output.status)), new Set(ops.home.output.properties.status.enum))
  for (const x of ok) {
    if (x.output.status === 'rateLimited') assert.ok(x.output.retryAfter > 0)
    if (['home','bookmarks'].includes(x.operation)) {
      for (const item of x.output.items) {
        if (item.warning || item.sensitive) assert.equal(item.body, '')
        if (x.operation === 'bookmarks') assert.equal(item.bookmarked, true)
      }
    }
    if (x.operation !== 'post') continue
    const { mentions, review, ...draftInput } = x.input
    const preview = ok.find(y => y.operation === 'preview' && y.output.items[0]?.review === review)
    assert.deepEqual(preview.input, draftInput)
    assert.equal(preview.output.items[0].mentions, mentions)
    assert.equal(x.output.items[0].visibility, draftInput.visibility)
  }
})

test('Native previews carry the federated author and exact editable strings, including an empty warning', () => {
  const previews = cases.filter(x => x.operation === 'preview' && x.expect === 'accept' && x.output)
  assert.deepEqual(new Set(previews.map(x => x.input.authorship)), new Set(['self','assisted']))
  for (const {input, output} of previews) {
    const [item] = output.items
    assert.equal(item.id, 'preview')
    assert.ok(item.author.endsWith('@' + output.instance))
    assert.equal(item.title, item.author)
    for (const key of ['body', 'language', 'visibility', 'warning']) assert.equal(item[key], input[key])
    assert.ok(item.count > 0 && item.count <= item.limit)
    if (input.authorship === 'assisted') assert.match(input.body, /(?:^|\s)#AI(?:\s|$)/)
    if (input.visibility === 'direct') assert.notEqual(item.mentions, 'none')
  }
})
