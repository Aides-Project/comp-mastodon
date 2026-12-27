import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url)))
const manifest = read('../component/component.json')
const view = read('../component/views/mastodon.json')
const { operations } = read('../component/connectors/mastodon.json')
const samples = read('./fixtures/contracts.json').filter(x =>
  x.expect === 'accept' && x.caller === 'view' && x.output?.items.length)
const actions = Object.fromEntries(view.actions.map(x => [x.id, x]))
const results = view.layout.filter(x => x.type === 'result')
const identity = keys => Object.fromEntries(keys.map(key => [key, '$state.' + key]))

test('Only the bound native panel can initiate an operation or edit a field', () => {
  assert.deepEqual(manifest.views, [{
    id: 'mastodon', entry: 'views/mastodon.json', requires: ['connector:mastodon'],
    name: read('../component/locales/en.json')['view.mastodon.name']
  }])
  assert.equal(view.presentationVersion, 4)
  assert.deepEqual(Object.keys(view).sort(), [
    'accessibility', 'actions', 'emptyState', 'errorState', 'layout', 'presentationVersion', 'state', 'title'
  ])
  const help = view.layout.filter(x => x.type === 'text')
  assert.equal(help.length + results.length, view.layout.length)
  assert.deepEqual(help, ['account', 'draft', 'receipt'].map(key =>
    ({ type: 'text', text: '@l10n:page.help.' + key })))
  for (const node of results) {
    assert.deepEqual(Object.keys(node).sort(), ['action', 'columns', 'fields', 'itemsKey', 'title', 'type'])
  }
})

test('Each host action has one same-name result and maps every input without aliases or default grants', () => {
  const names = ['bookmark', 'bookmarks', 'detail', 'home', 'post', 'preview', 'unbookmark']
  assert.deepEqual(view.actions.map(x => x.id).sort(), names)
  assert.deepEqual(results.map(x => x.action).sort(), names)
  const defaults = {}
  for (const operation of operations) {
    const keys = Object.keys(operation.input.properties)
    for (const key of keys) defaults[key] = key === 'page' ? '1' : ''
    const id = operation.id
    assert.deepEqual(actions[id], {
      id, operation: id, name: '@l10n:page.action.' + id, input: identity(keys)
    })
    assert.ok(keys.includes('resource'))
  }
  assert.deepEqual(view.state, defaults)
  assert.deepEqual(actions.bookmark.input, identity(['resource', 'id', 'author', 'version']))
  assert.deepEqual(actions.unbookmark.input, actions.bookmark.input)
})

test('Publishing keeps the exact preview inputs and only adds host-verified recipients and review', () => {
  assert.deepEqual(actions.preview.input, identity(['resource','body','visibility','language','warning','authorship']))
  assert.deepEqual(actions.post.input, {
    ...actions.preview.input, mentions: '$state.mentions', review: '$state.review'
  })
  const receipts = samples.filter(x => x.operation === 'post')
  assert.ok(receipts.length)
  for (const receipt of receipts) {
    const preview = samples.find(x => x.operation === 'preview' && x.output.items[0].review === receipt.input.review)
    assert.ok(preview)
    const values = { ...preview.input, mentions: preview.output.items[0].mentions, review: preview.output.items[0].review }
    const mapped = Object.fromEntries(Object.entries(actions.post.input).map(([key, ref]) =>
      [key, values[ref.slice('$state.'.length)]]))
    assert.deepEqual(mapped, receipt.input)
    assert.equal(mapped.resource, receipt.output.resource)
  }
})

test('Result metadata allows reviewed originals only for browsing and excludes drafts and opaque proofs', () => {
  const browse = ['author', 'warning', 'visibility', 'updated', 'link']
  const expected = {
    home: browse, bookmarks: browse, detail: browse, bookmark: ['bookmarked'], unbookmark: ['bookmarked'],
    preview: ['title'], post: ['visibility', 'readback']
  }
  for (const result of results) {
    assert.equal(result.itemsKey, 'items')
    assert.deepEqual(result.fields, expected[result.action])
    assert.deepEqual(Object.keys(result.columns).sort(), [...result.fields].sort())
    if (result.fields.includes('link')) {
      assert.equal(result.columns.updated.format, 'dateTime')
      assert.equal(result.columns.updated.timeZone, 'local')
    }
    const matching = samples.filter(x => x.operation === result.action)
    assert.ok(matching.length)
    for (const sample of matching) {
      for (const row of sample.output[result.itemsKey]) {
        for (const key of result.fields) assert.ok(Object.hasOwn(row, key))
      }
    }
  }
})

test('Every label and recovery instruction has English and Simplified Chinese copy', () => {
  const en = read('../component/locales/en.json')
  const zh = read('../component/locales/zh-Hans.json')
  const labels = [view.title, view.accessibility, view.emptyState, view.errorState,
    ...view.actions.map(x => x.name), ...view.layout.map(x => x.title ?? x.text),
    ...results.flatMap(x => Object.values(x.columns).map(column => column.label))]
  for (const reference of labels) {
    assert.match(reference, /^@l10n:/)
    const key = reference.slice(6)
    assert.match(en[key], /[A-Za-z]/, key)
    assert.match(zh[key], /\p{Script=Han}/u, key)
  }
  assert.match(en['page.help.receipt'], /do not resend/i)
  assert.match(zh['page.help.receipt'], /请勿重发/)
})
