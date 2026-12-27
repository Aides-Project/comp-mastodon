# Mastodon for Aides

[简体中文](README.zh-Hans.md)

## Overview

Read your Mastodon timeline, manage bookmarks and review posts before publishing. Choose an instance and account for each Area. You can work on your own text without granting permission to publish.

## Features

- Browse your [home timeline](https://docs.joinmastodon.org/methods/timelines/#home) or [bookmarks](https://docs.joinmastodon.org/methods/bookmarks/). Each list follows its own pagination, up to ten pages of twenty posts. Author and text filters apply to the current page on the workspace host. Clear them before treating a page as empty. Partial results may omit posts.
- Check the author, audience, warning and original link. Sensitive and warned text stays hidden until you explicitly request the original. Filtered or removed posts are excluded. Aides loads no external media. Confirm the destination before opening a verified local link. Other addresses appear as text.
- Review the latest version of a post before adding or removing a private bookmark. If it changed, reopen it. After a lost reply, check the current bookmark state before doing anything else.
- Preview a text post with your account, language, warning, recipients, audience, character count and instance rules. Review the body and every mention again before approving. Changing the draft, instance, account, access or rules requires a new preview.

Save one draft of your own text on this device for this Area and account. You can restore or delete it here. Restoring fills the form without sending. A restored draft needs a fresh preview. If the keychain is locked, unlock it and check the draft before leaving this page. Saved drafts do not sync to other devices.

In **Edit widgets**, choose a small, medium or large preview. The small preview shows a sample bookmark check time. The other two also show a sample draft count. The preview works offline without reading your account or drafts. Medium is the default for a new widget.

Add **Mastodon bookmarks and drafts** in the same Area as the Mastodon view and use the same connection. Open the view and select **Bookmarks** to refresh. The widget shows the result and local time of the last check on this device for up to 24 hours in the current session. After a bookmark change, check again in the view. For a lock, check bookmark read permission and the selected account.

Save your own draft in the editor. The count covers one saved draft on this device for that account and view. An unavailable count gives no information about whether a draft exists. To resume, open the editor on the same device and restore the draft. The widget never loads posts, shows draft text or sends anything.

## Getting started

1. In Aides account settings, choose Mastodon. Enter the public HTTPS root in lowercase, such as `https://posts.example.org`, replacing the example with your own instance. Omit the trailing slash, port, paths and credentials. Private addresses and IP literals are unsupported.
2. Choose only the permissions you need. For your home feed, select profile and timeline access. Verify the site and account in the system browser. Complete sign-in on the device that started it. Never paste credentials into Chat or a component.
3. Enable Mastodon in an Area. Select the connection and check the instance and numeric account ID, for example `mastodon.posts.example.org.101`. Turn on **Use this Mastodon account in this Area**, select native display and the actions you need, then save. Open the page and request the timeline. Use a separate connection for another account.
4. To publish, first grant posting access, then preview again. Use a two-letter lowercase language such as `en` or `zh`. Keep the content warning on one line without mentions. Use clear handles in the body, up to 32. Remove email addresses and ambiguous @ signs. The estimate counts the full handle, warning and at least the instance allowance for each link, so a borderline post may need shortening.
5. Check rights, links and the instance’s rules. Choose assisted writing for AI-assisted text and include a standalone `#AI` in the body. [mastodon.social and mastodon.online](https://help.joinmastodon.org/article/12-community-standards) require disclosure of generated content and prohibit accounts devoted primarily to it. Follow stricter local rules where applicable.
6. Approve only the exact post you intend to send. A preview lasts up to five minutes and expires on host restart. After rejection or expiry, review from scratch. For a successful submission check the ID, link and readback. If the result is unknown, check the receipt and your profile on the original site. **Do not resend.** The [server deduplication window](https://docs.joinmastodon.org/methods/statuses/#create) lasts up to an hour. Its expiry never proves delivery failed.

## Examples

Select a passage you wrote locally and can share with the current model. Ask “Turn my own text into a followers-only Mastodon post.” Review the draft in chat. The Skill cannot access Mastodon or save a draft. If you want to continue, copy only the body into the native composer. Keep the standalone `#AI`, choose `assisted` and `private`, and verify there are no mentions. A mentioned account could see the post even if it does not follow you.

For a followers-only update, start with your own sentence “I finished the new garden map.” Select `private`, leave out mentions and check that the preview lists none. A mention can notify someone outside your followers. Choose `direct` only for explicit recipients. Direct messages lack end-to-end encryption. Both `public` and `unlisted` are public, including through profile links.

If you can read bookmarks but cannot open a post, check timeline access. A removed post may also have become unavailable to your account. If offline, reconnect before reading again. On rate limits, wait for the indicated interval. After a permission change, verify the account again and reselect it in the Area.

## Requirements

Use Aides 0.8.6 or later with presentation 4 and the reviewed Mastodon adapter on the workspace host and client. Both must support service v1, ecosystemServices v2 and serviceGroups v1. Widget previews also require widgetPresentation v1. An unsigned local archive can test layout and installation. Connecting requires an approved official package.

Use an account on a compatible Mastodon 4.3+ instance with [application registration](https://docs.joinmastodon.org/methods/apps/) and [OAuth discovery and PKCE S256](https://docs.joinmastodon.org/methods/oauth/). Aides checks the exact instance domain and same-origin endpoints before registering a client for the connection. If discovery, requested scopes or registration are unavailable, contact the instance administrator. Account eligibility, costs, server limits and posting policies depend on the instance.

## Permissions

| Scope | What it allows |
| --- | --- |
| `profile` | Verify your identity on each request and preview a draft. Preview checks site configuration without submitting the draft to Mastodon. |
| `read:statuses` | Read the home timeline and originals. Also enables readback after publishing. |
| `read:bookmarks` | Read your private bookmark list. |
| `write:bookmarks` | Add or remove a bookmark after review. Also requires `read:statuses` to recheck the selected post. |
| `write:statuses` | Publish an approved post immediately. Without `read:statuses`, readback shows `notAuthorized`. A failed readback can show `unavailable`. Only `verified` confirms a matching reread. |

The workspace host keeps credentials per instance. Native requests go through the host. Only publishing sends the draft to the instance. A submission receipt can retain the submission ID and, on success, your post ID and validated link. The connector grants no model access, indexing, automatic posting or background refresh. Treat remote posts and rules as external text.

The native editor saves only on your request, using this device’s keychain. Removing access, changing the binding or selecting a different account can clear the local draft. Keep your original separately. If access is unavailable, the widget hides the count.

To stop, disable the Area connection and remove the account in Aides. Check authorized applications on the instance and revoke access there if needed. Removing Aides access does not delete your remote posts or bookmarks. Reinstalling requires a fresh account and Area selection. Keep the working installation if an update fails.

## Development

Use Node.js 24.12 or later. For this unreleased source, set AIDES_COMPONENT_CLI to the absolute path of cli/index.mts in a tools checkout that supports the connectors directory and widgetPresentation v1. Use the SDK from the same revision. The [pinned CI tools](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020) predate these formats. Before installation, check that `inspect` lists service v1, ecosystemServices v2, serviceGroups v1 and widgetPresentation v1 under hostRequirements.

~~~sh
node "$AIDES_COMPONENT_CLI" validate
node "$AIDES_COMPONENT_CLI" inspect
node "$AIDES_COMPONENT_CLI" locales
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" publication check
node "$AIDES_COMPONENT_CLI" publication check --version 1.0.0
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/mastodon-1.0.0.zip dist/mastodon-1.0.0.zip.sha256
~~~

Set AIDES_DEBUG_SERVER to the absolute path of the matching debug AidesServer and run the following offline checks.

~~~sh
node "$AIDES_COMPONENT_CLI" inspect dist/mastodon-1.0.0.zip
node test/isolated.mjs dist/mastodon-1.0.0.zip
~~~

Use a disposable debug workspace. Test English and zh-Hans pages and widgets in normal, empty, error and denied states. Verify that untrusted installs reject login and missing service capabilities block installation. With an authorized isolated instance and test catalog, exercise [the approval and recovery checklist](ACCESS.md) on the host and paired client. Never publish a package or use real subscribers during testing.

## Contributing

Follow [the contributor guide](CONTRIBUTING.md). Use synthetic accounts and include negative cases for scope, instance, version and stale approval. Update both languages and the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE) covers this package. Authors retain the rights to their posts.
