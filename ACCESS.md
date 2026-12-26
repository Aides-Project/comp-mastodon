# Mastodon connection and recovery checklist

## Prerequisites

Use a dedicated test instance with synthetic accounts and no external followers or federation delivery. Obtain permission for test application registration and account changes first. A local ZIP can exercise rejection paths only. An authorized test environment needs a reviewed official installation of the matching repository, version and digest. Never relax the host trust check. The component’s reserved origin `https://mastodon.invalid` is a profile identifier. A user selects the real endpoint in native settings.

Use a public HTTPS hostname that matches the instance domain exactly. Check the [instance response](https://docs.joinmastodon.org/entities/Instance/), [authorization server metadata](https://docs.joinmastodon.org/methods/oauth/) and [app registration interface](https://docs.joinmastodon.org/methods/apps/). Expect the host to check the configured site before registration, choose a fresh client, use PKCE S256 and bind the exact loopback callback on the initiating device. Refuse cross-site callbacks, mismatched identities, changed scopes and private destinations. Keep registration credentials and tokens on the host. Test registration denial, an older version, a missing scope and rate limiting without falling back to manual credentials.

## Verification

1. Start with `profile` alone, confirm the instance and numeric account ID in the Area and preview original text. Check that no draft content reaches the instance. Repeat with a same-named account on a different server. No selection or preview should carry across. Reconnect after each grant change.
2. Add `read:statuses` for the home feed and detail. Check two pages, a warning, a deleted original, foreign pagination rejection, empty filters and retry delay. Add `read:bookmarks` separately. Repeat without timeline access and confirm that bookmark listing works but revealing originals is unavailable.
3. With timeline and `write:bookmarks`, cancel a bookmark change, then approve one for a freshly opened original. Verify addition and removal independently. Mutate the post remotely after review. Confirm a stale request stops before writing.
4. Test an assisted draft with and without standalone `#AI`. Verify overlength, invalid language, changed recipients, altered warning, changed audience, missing rights and disallowed material. Human review must reject missing rights or violations of site policy. Never assume Aides can determine ownership or an account’s posting history.
5. Only with separate test posting approval and `write:statuses`, review a synthetic followers-only post with no mentions. Confirm one approval from two paired devices creates at most one post and one submission identity. Test refusal, five-minute expiry, host restart, account downgrade and a changed instance limit before sending.
6. Compare the [status](https://docs.joinmastodon.org/methods/statuses/#create) ID and link with the approved account. Repeat with timeline access off and verify readback is explicitly unavailable to this account. Simulate response loss after acceptance and reconnect after an hour. Inspect the original site and receipt. No automatic resend or reuse of a consumed preview is allowed.
7. Remove the connection mid-read. Drop late results and clear restricted displays. Disconnect in Aides and check the instance’s authorized applications separately. Delete test content at the source only with explicit permission. Remove the debug workspace. Record counts and redacted outcome codes, never content, account identifiers, authorization URLs or credentials.

## 中文核对要点

仅在获准的隔离实例和受审测试环境中，使用没有真实关注者、不会向外联邦投递的合成账户。未签名包只做拒绝验证。实例、同源元数据、动态注册、发起设备回环地址、PKCE 和本人身份均需逐项核实，禁止手填令牌。按[双语操作指南](README.zh-Hans.md)的权限表逐项授权，每次变更都重新预览。

核对同名跨实例、分页、敏感正文、原帖删除、收藏版本冲突、限流、语言和字数。手动拒绝缺少引用许可或违反实例规则的拟稿。仅在另获发帖授权后，验证双端同时批准只提交一次。测试拒绝、五分钟过期、换权、重启和回包丢失。超过一小时也不能自动重发。撤销后确认迟到数据失效，并检查原站授权。证据仅保留计数和脱敏结果。
