# Follow-ups

Changes found while checking this site against the flexaccessdev repos that belong in
another repo, or that were left out of the site on purpose. Work an item in its repo
(or here), then delete it from this list.

## In the product repos

- **flextunnel desktop and flextunnel-android: the relay token hint doesn't name the TLS
  rule.** The desktop app's `Relay auth token` placeholder (`view.rs`, client and server
  forms) and the Android app's `Relay auth token (custom relays only)` label still read
  as before flexaccess-iroh v0.0.34. The ezvpn apps and flextunnel-ios say
  `custom https:// or wss:// relays only`. The site's mockups copy the apps as they are,
  and the guides state the rule in their text; update the mockups when the apps change.
- **flextunnel desktop: say what happens to a `profiles.json` from before v0.0.123.**
  Keys and authorized clients were stored under `public_key` and are now under
  `authorized_key`, with no migration in the source. The desktop guide says nothing about
  updating from an earlier release because what the app does with the old file was not
  tested; once it is known (keys re-derived, or clients to authorize again), add a line
  to the guide's Troubleshooting.

## Here

- **`src/app.css`: the narrow-frame `.m-field` rule has no effect.** The
  `@container (max-width: 540px)` block sits before the base `.m-field` rule, which
  overrides it, so an unstacked field keeps two columns in a narrow frame. The same
  ordering bug was fixed for `.m-value` (its value was squeezed into the label's column).
  `.m-field` was left alone: making the rule win changes every narrow mockup and wants a
  pass over all of them at phone width.
