# Follow-ups

Changes found while checking this site against the flexaccessdev repos that belong in
another repo, or that were left out of the site on purpose. Work an item in its repo
(or here), then delete it from this list. Last checked 5 December 2026.

## In other repos

### flexaccess-keys — `README.md`, "Consumers"

- **Stale:** lists only tunnel-rs and calls flextunnel "the planned phase-2 consumer";
  ezvpn and flexaccess-iroh are missing.
- **Evidence:** ezvpn (since v0.0.79) and flextunnel (since v0.0.117) authenticate with
  flexaccess-keys keys through flexaccess-iroh.
- **Change:** list ezvpn, flextunnel, tunnel-rs and flexaccess-iroh as consumers.

### flexaccess-keys — `README.md`, installing a specific release

- **Stale:** the pinned-install example uses v0.0.4.
- **Evidence:** the latest release is v0.0.5 (SHA-384 fingerprints).
- **Change:** pin v0.0.5 in the example, or use a `vX.Y.Z` placeholder.

### flextunnel — `README.md`, "How it relates to ezvpn"

- **Stale:** "Each has its own wire protocol and authentication."
- **Evidence:** since v0.0.117 both use flexaccess-iroh's shared mutual, session-bound
  ML-DSA-87 handshake; only the per-app context label and ALPN differ.
- **Change:** say they share the transport and the authentication, and differ in what
  they carry (IP packets in datagrams through a TUN device vs TCP streams through
  SOCKS5/HTTP proxies and port forwards).

### ezvpn — `README.md`

- **Missing:** doesn't mention flextunnel at all.
- **Change:** a short line presenting flextunnel as the app layer that runs beside
  ezvpn (no root, not a VPN, so it sits next to one), linking https://flexaccess.dev/flextunnel/,
  to match the site's framing of the two as complementary layers.

## Left out of the site

### Link flexaccess-iroh's `docs/iroh-relay-connection-trace.md` from the server guides

- **What:** the doc traces iroh's relay calls by hand with `curl`, useful when a
  self-hosted relay won't connect. It could sit next to the `self-hosting.md` links in
  `src/guides/ezvpn/server.tsx` and `src/guides/flextunnel/server.tsx`.
- **Why not yet:** the doc frames itself around tunnel-rs (its e2e test is "the
  reference check"), and the site doesn't promote tunnel-rs (see AGENTS.md). Link it
  once the doc is tool-neutral.
