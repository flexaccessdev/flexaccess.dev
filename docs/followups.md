# Follow-ups

Changes found while checking this site against the flexaccessdev repos that belong in
another repo, or that were left out of the site on purpose. Work an item in its repo
(or here), then delete it from this list.

## In the product repos

- **flextunnel-android: a token with an `http://` relay saves and then fails at start.**
  `Rules.settings` takes `http://` and `https://` relay URLs (not `ws://` or `wss://`,
  which the core accepts), and Save checks only that a token has a relay URL, so the core's
  `relay_auth_token requires https:// or wss:// relay URLs` error appears only when the
  session starts. The label and the guide name `https://`; if the app comes to take
  `wss://`, or to refuse the pair at Save, change both.
- **flextunnel desktop: a `profiles.json` from before v0.0.126 is not read.** Keys and
  authorized clients were stored under `public_key`, then from v0.0.123 under another
  name, and are now under `public_key_id`, with no migration, so the file fails to load and the app shows "Saved settings can't be
  read" (Quit or Start fresh). The desktop guide's Troubleshooting says to quit, go back
  to the earlier release and export first. That is read from the source (`config.rs`,
  `app.rs`), not run: nobody has taken an old file through it. Drop the guide's row once
  no install can still hold such a file.

## Here

- **`src/app.css`: the narrow-frame `.m-field` rule has no effect.** The
  `@container (max-width: 540px)` block sits before the base `.m-field` rule, which
  overrides it, so an unstacked field keeps two columns in a narrow frame. The same
  ordering bug was fixed for `.m-value` (its value was squeezed into the label's column).
  `.m-field` was left alone: making the rule win changes every narrow mockup and wants a
  pass over all of them at phone width.
