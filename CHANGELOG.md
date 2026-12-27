# Changelog

## Unreleased

### Added

- Preview three widget sizes offline with a sample bookmark check time and local draft count. Opening the preview reads no posts or drafts.

### Upgrade

- Use Aides 0.8.6 or later on the host and client. The new widget format and connector directory require no additional Mastodon permissions.

## 1.0.0

### Added

- Browse home and bookmark pages, filter visible posts and reveal warned text on demand.
- Review a private bookmark change or preview a text post with the instance rules, audience and mentions.
- Check the submitted post ID, link and available readback before taking another action.
- Draft from your own selected text in Chat without a Mastodon connection. Save a draft separately in the native editor.
- Check bookmark refresh status and the saved draft count in a read-only widget on this device.

### Security

- Select the instance, verified account and permissions explicitly. Enable posting separately.
- Changes to a reviewed draft or account require a new preview. Uncertain writes never retry automatically.
