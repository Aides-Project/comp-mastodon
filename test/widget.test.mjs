import assert from 'node:assert/strict'
import { test } from 'node:test'
import widget from '../component/widgets/mastodon.json' with { type: 'json' }
import connector from '../component/connectors/mastodon.json' with { type: 'json' }
import cases from './fixtures/contracts.json' with { type: 'json' }

// The host draws the local status. A generic renderer must only show instructions,
// even if another page has just returned a post, a preview or an account ID.
test('The bookmark and draft fallback has no executable fields or result bindings', () => {
  assert.deepEqual(Object.keys(widget).sort(), [
    'accessibility', 'emptyState', 'errorState', 'layout', 'presentationVersion',
    'size', 'target', 'title', 'widgetPresentation'
  ])
  assert.equal(widget.presentationVersion, 4)
  assert.equal(widget.target, 'mastodon')
  assert.equal(widget.title, '@l10n:widget.mastodon.name')
  assert.deepEqual(widget.layout, [
    { type: 'text', text: '@l10n:tile.bookmarks' },
    { type: 'text', text: '@l10n:tile.drafts' }
  ])
})

test('All sizes preview only a synthetic bookmark check and the single saved draft count', async () => {
  assert.equal(widget.size, 'medium')
  const { version, variants, sample } = widget.widgetPresentation
  assert.equal(version, 1)
  assert.deepEqual(variants, { small: { maxRows: 1 }, medium: { maxRows: 3 }, large: { maxRows: 6 } })
  assert.deepEqual(sample.rows, ['bookmarks', 'drafts'].map(name => ({
    title: '@l10n:widget.mastodon.sample.' + name + '.title',
    value: '@l10n:widget.mastodon.sample.' + name + '.value'
  })))
  for (const lang of ['en', 'zh-Hans']) {
    const labels = (await import('../component/locales/' + lang + '.json', { with: { type: 'json' } })).default
    const rows = sample.rows.map(({ title, value }) => [labels[title.slice(6)], labels[value.slice(6)]])
    assert.match(rows[0][0], lang === 'en' ? /Bookmarks/ : /收藏/)
    assert.match(rows[0][1], /09:42/)
    assert.match(rows[1][0], lang === 'en' ? /device/ : /本机/)
    assert.match(rows[1][1], lang === 'en' ? /1 saved draft/ : /1 份/)
    for (const text of rows.flat()) assert.doesNotMatch(text, /[{}$@]|https?:/)
  }
})

test('Changing a valid View request to a Widget request denies every operation', () => {
  const denied = cases.filter(row => row.caller === 'widget')
  assert.ok(denied.length > 0)
  assert.ok(denied.every(row => row.expect === 'deny'))
  for (const op of connector.operations) {
    assert.ok(!op.availability.includes('widget'))
    const row = denied.find(item => item.connector === widget.target && item.operation === op.id)
    assert.ok(row, op.id)
    const approved = cases.find(item => item.connector === row.connector && item.operation === row.operation &&
      item.caller === 'view' && item.expect === 'accept' && !item.output)
    assert.deepEqual(approved, { ...row, caller: 'view', expect: 'accept' })
  }
})

test('The installed widget opens only the matching view and keeps all guidance bilingual', async () => {
  const read = async path => (await import('../component/' + path, { with: { type: 'json' } })).default
  const manifest = await read('component.json')
  const en = await read('locales/en.json')
  const zh = await read('locales/zh-Hans.json')
  const [tile] = manifest.widgets
  assert.equal(manifest.widgets.length, 1)
  assert.equal(tile.id, widget.target)
  assert.equal(tile.entry, 'widgets/mastodon.json')
  assert.equal(tile.name, en['widget.mastodon.name'])
  assert.deepEqual(tile.requires, ['connector:mastodon'])
  const view = manifest.views.find(entry => entry.id === widget.target)
  assert.deepEqual(view.requires, tile.requires)
  assert.equal((await read(view.entry)).dataSources?.length ?? 0, 0)

  const labels = [widget.title, widget.accessibility, widget.emptyState, widget.errorState,
    ...widget.layout.map(node => node.text)]
  assert.equal(new Set(labels).size, labels.length)
  for (const token of labels) {
    assert.match(token, /^@l10n:(widget\.mastodon\.name|tile\.[a-z]+)$/)
    const key = token.slice('@l10n:'.length)
    assert.match(en[key], /[a-z]/)
    assert.match(zh[key], /\p{Script=Han}/u)
    for (const text of [en[key], zh[key]]) assert.doesNotMatch(text, /[{}$]|https?:|@l10n:/)
  }
})
