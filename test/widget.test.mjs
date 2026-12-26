import assert from 'node:assert/strict'
import { test } from 'node:test'
import widget from '../component/widgets/mastodon.json' with { type: 'json' }
import connector from '../component/connector/mastodon.json' with { type: 'json' }
import cases from './fixtures/contracts.json' with { type: 'json' }

// The host draws the local status. A generic renderer must only show instructions,
// even if another page has just returned a post, a preview or an account ID.
test('The bookmark and draft fallback has no executable fields or result bindings', () => {
  assert.deepEqual(Object.keys(widget).sort(), [
    'accessibility', 'emptyState', 'errorState', 'layout', 'presentationVersion', 'target', 'title'
  ])
  assert.equal(widget.presentationVersion, 4)
  assert.equal(widget.target, 'mastodon')
  assert.equal(widget.title, '@l10n:widget.mastodon.name')
  assert.deepEqual(widget.layout, [
    { type: 'text', text: '@l10n:tile.bookmarks' },
    { type: 'text', text: '@l10n:tile.drafts' }
  ])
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
