# Changelog

All notable changes to this package are documented here. For cross-SDK release notes, see [ethora/RELEASE-NOTES.md](https://github.com/dappros/ethora/blob/main/RELEASE-NOTES.md).

---

## [26.12.1]

- **Security:** SDK logs no longer include tokens, request payloads or response bodies, regardless of `NODE_ENV`.
- **Security:** `createUser` without a password now generates a random one instead of deriving it from the user ID. Accounts created by earlier versions keep their old password: reset them.
- **Changed:** errors thrown by API calls no longer carry `config` or `url`; `response` is limited to `status` and a redacted `data`.

## [26.03.09]

- **Improved:** New logic handling and documentation updates ([`d6af11b`](https://github.com/dappros/ethora-sdk-backend-integration/commit/d6af11b))
