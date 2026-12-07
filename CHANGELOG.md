# Changelog

All notable changes to this package are documented here. For cross-SDK release notes, see [ethora/RELEASE-NOTES.md](https://github.com/dappros/ethora/blob/main/RELEASE-NOTES.md).

---

## [Unreleased]

- **Fixed:** `createUser` no longer replaces a missing or short `lastName` with `"User"`. Single-name users (`firstName: "Alice"`, or `displayName: "Alice"`) are created with an empty last name and display as "Alice". The API has accepted an empty last name since the 2610 release line; older servers reject it with a 422, and `createUser` then retries once with `"User"`, as before.
- **Fixed:** `updateUsers` sends `lastName: ""`, so a last name can be cleared; before, the empty value was dropped.
- **Changed:** `BatchCreateUsersRequest.usersList[].lastName` is optional.

## [26.12.1]

- **Security:** SDK logs no longer include tokens, request payloads or response bodies, regardless of `NODE_ENV`.
- **Security:** `createUser` without a password now generates a random one instead of deriving it from the user ID. Accounts created by earlier versions keep their old password: reset them.
- **Changed:** errors thrown by API calls no longer carry `config` or `url`; `response` is limited to `status` and a redacted `data`.

## [26.03.09]

- **Improved:** New logic handling and documentation updates ([`d6af11b`](https://github.com/dappros/ethora-sdk-backend-integration/commit/d6af11b))
