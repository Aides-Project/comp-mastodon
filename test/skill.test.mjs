import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { isDeepStrictEqual } from 'node:util'
import manifest from '../component/component.json' with { type: 'json' }
import connector from '../component/connectors/mastodon.json' with { type: 'json' }
import cases from './fixtures/contracts.json' with { type: 'json' }

const read = path => readFileSync(new URL('../component/' + path, import.meta.url), 'utf8')
const skill = manifest.skills.find(x => x.id === 'mastodon')
const text = read(skill.entry)
const [header, en, zh] = text.split(/^## (?:English|简体中文)$/m)

test('Drafting needs neither account access nor a companion entry', () => {
  assert.equal(skill.entry, 'skills/mastodon/SKILL.md')
  assert.deepEqual(skill.requires ?? [], [])
  assert.deepEqual(skill.optionalRequires ?? [], [])
  assert.equal(header.trim(), '---\nname: mastodon\ndescription: ' + skill.description + '\n---')
  assert.ok(Buffer.byteLength(text) <= 32768)
  assert.doesNotMatch(text, /https?:\/\/|\$(?:state|result)\.|<script|connector:mastodon/i)
})

test('A well-formed native input still cannot authorize an Agent call', () => {
  for (const op of connector.operations) {
    assert.deepEqual(op.availability, ['view'])
    const rows = cases.filter(x => x.connector === skill.id && x.operation === op.id && !x.output)
    const native = rows.find(x => x.caller === 'view' && x.expect === 'accept')
    assert.ok(native, op.id)
    for (const caller of ['agent', 'widget', 'automation']) {
      assert.ok(rows.some(x => x.caller === caller && x.expect === 'deny' &&
        isDeepStrictEqual(x.input, native.input)), op.id + ' ' + caller)
    }
  }
})

for (const [locale, section, facts] of [
  ['en', en, ['12', 'swifts', 'bridge', 'I think']],
  ['zh-Hans', zh, ['12', '雨燕', '桥', '好像']]
]) {
  test(locale + ' shows a draft with an unambiguous audience and standalone disclosure', () => {
    const labels = JSON.parse(read('locales/' + locale + '.json'))
    for (const key of ['name', 'description']) {
      const label = labels['skill.mastodon.' + key]
      if (locale === 'en') assert.equal(label, skill[key])
      else assert.match(label, /\p{Script=Han}/u)
    }
    assert.ok(skill.examples.some(prompt => section.includes(prompt)))
    const [before, body, after, ...extra] = section.split(/^```(?:text)?$/m)
    assert.ok(body && after)
    assert.equal(extra.length, 0)
    const fields = before.trimEnd().split('\n').slice(-3)
    assert.match(fields[0], /^\*\*(Draft · unsent|草稿 · 未发送)\*\*$/)
    assert.match(fields[1], /no mentions|无提及/)
    const values = [...fields[1].matchAll(/`([^`]+)`/g)].map(x => x[1])
    assert.deepEqual(values, ['private', locale.slice(0, 2), 'assisted'])
    assert.match(fields[2], /^- (Content warning — none|内容警告 — 无)$/)
    assert.doesNotMatch(body, /[@＠]|https?:\/\/|\p{Cf}/u)
    assert.match(body, /^\n[^#\n]+\n#AI\n$/)
    for (const fact of facts) assert.ok(body.includes(fact), fact)

    // Even a valid text draft has no bound account or one-use approval.
    const [visibility, language, authorship] = values
    const draft = {body: body.trim(), visibility, language, authorship, warning: ''}
    for (const operation of ['preview', 'post']) {
      const input = connector.operations.find(x => x.id === operation).input
      for (const [key, value] of Object.entries(draft)) {
        const shape = input.properties[key]
        if (shape.enum) assert.ok(shape.enum.includes(value), key)
        else assert.ok(value.length >= shape.minLength && Buffer.byteLength(value) <= shape.maxLength, key)
      }
      const missing = input.required.filter(key => !(key in draft)).sort()
      assert.deepEqual(missing, operation === 'preview' ? ['resource'] : ['mentions', 'resource', 'review'])
    }
  })
}

test('Both guides isolate selected text, stop at a draft and leave authorization to native UI', () => {
  assert.match(en, /original local text.*wrote, selected and allowed this model/)
  assert.match(zh, /本人原创、主动选定且允许当前模型处理的本地文字/)
  assert.match(en, /Never request.*credentials, approval data.*Mastodon posts.*local and cloud models/)
  assert.match(zh, /不得索取.*凭据、审批数据.*站内帖文.*本地或云端模型/)
  assert.match(en, /Never query, preview, save, approve, publish or retry/)
  assert.match(zh, /不得代查、预览、保存、批准、发布或重试/)
  assert.match(en, /mentioned account.*even without following/)
  assert.match(zh, /被提及的账号没有关注作者也能看到/)
  assert.match(en, /write:statuses.*explicit approval.*five minutes.*preview again/)
  assert.match(zh, /write:statuses.*单独批准.*五分钟.*重新预览/)
  assert.match(en, /unknown.*read:statuses.*Do not resend/)
  assert.match(zh, /结果未知.*read:statuses.*不要重发/)
})
