# Follow-ups

Changes found while checking this site against the flexaccessdev repos that belong in
another repo, or that were left out of the site on purpose. Work an item in its repo
(or here), then delete it from this list.

## Here

- **`src/app.css`: the narrow-frame `.m-field` rule has no effect.** The
  `@container (max-width: 540px)` block sits before the base `.m-field` rule, which
  overrides it, so an unstacked field keeps two columns in a narrow frame. The same
  ordering bug was fixed for `.m-value` (its value was squeezed into the label's column).
  `.m-field` was left alone: making the rule win changes every narrow mockup and wants a
  pass over all of them at phone width.

## ezvpn

- **README and `docs/Windows-App.md` describe the old elevated Windows app.** The README
  NOTE says the CLI and Windows app need root or Administrator, its Windows App section
  says the app "runs elevated", and `docs/Windows-App.md` describes an elevated WinUI app
  with no Windows service and no IPC (`requireAdministrator`). ezvpn-windows is now
  `asInvoker` and runs the tunnel in the `EzvpnService` service; the site says so.

## ezvpn-apple

- **Doubled error prefix.** A failed connect reads "connect failed: connect failed: …":
  `ezvpn/src/ffi.rs:491` and `Sources/PacketTunnel/PacketTunnelProvider.swift:220` both
  add it.
- **Privacy & Security mentions.** `docs/building.md:104` and the comment at
  `TunnelListView.swift:202` still send the user to Privacy & Security; on macOS 15 the
  extension is approved under General › Login Items & Extensions, as the site says.

## flextunnel

- **README quick mode.** "each side shows its key's fingerprint for the other's prompt":
  the client prints its public key ID, the server its endpoint ID and key fingerprint.
- **`server.toml.example:148-149`** says a bracketed `[::1]` host-alias value "would fail
  to parse"; the code accepts it.
