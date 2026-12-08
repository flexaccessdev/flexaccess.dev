import type { ReactNode } from "react";

const CRYPTO_DOC =
  "https://github.com/flexaccessdev/flexaccess-iroh/blob/main/docs/cryptography.md";

/**
 * What protects a connection, and what is still classical: the same for both
 * tools, since both run on flexaccess-iroh. Sourced from its
 * docs/cryptography.md; keep the two in step, and claim no more than it does.
 */
export function ConnectionSecurity({
  authorizedClients,
  quick,
}: {
  /** How the server decides which client keys it admits. */
  authorizedClients: ReactNode;
  /** An extra sentence for a mode that makes its keys per session. */
  quick?: ReactNode;
}) {
  return (
    <>
      <p>
        The connection uses post-quantum algorithms, the ones NSA's CNSA 2.0
        suite names:
      </p>
      <ul>
        <li>
          <strong>Key exchange: ML-KEM-1024.</strong> Every connection is QUIC
          with TLS 1.3, and a server accepts no other key exchange. It is there
          so that traffic recorded today stays unreadable even to a future
          quantum computer.
        </li>
        <li>
          <strong>Authentication: ML-DSA-87, both ways.</strong> The server
          proves its authentication key first. The client checks it against the
          fingerprint it pinned, and only then proves its own key, which the
          server checks against {authorizedClients}. Each proof signs the
          connection's own TLS session, so a captured handshake proves nothing
          on another connection.{quick ? <> {quick}</> : null}
        </li>
        <li>
          <strong>Traffic: AES-256-GCM.</strong>
        </li>
      </ul>
      <p>Some layers are still classical; none of them carries your traffic:</p>
      <ul>
        <li>
          <strong>Endpoint IDs are Ed25519 keys</strong>, because iroh has no
          other kind. They only say where to dial; no authentication rests on
          them. Someone able to forge Ed25519 could take over a server's
          connections — denying service and seeing who dials whom — but could
          not complete the server's proof, so a client would send it neither its
          ML-DSA-87 key and proof nor any traffic. iroh's handshake does show
          the client's endpoint ID before any proof, so connections from one
          long-lived client ID can be linked.
        </li>
        <li>
          <strong>The TLS to relays and address lookup services</strong> uses
          X25519 when they offer nothing better, as the public relays and the
          stock <code>iroh-relay</code> do today. It carries which endpoint uses
          which relay and, with custom relays, the shared relay token; rotating
          the token limits what a later break could expose.
        </li>
      </ul>
      <p>
        Post-quantum cryptography is young: read this as resistance to the
        attacks known today, not a guarantee. Which releases are post-quantum,
        and what stays classical across all the tools, is on the{" "}
        <a href="/post-quantum">post-quantum scope</a> page; every algorithm,
        what it protects, and what remains classical is listed in{" "}
        <a href={CRYPTO_DOC}>flexaccess-iroh's cryptography inventory</a>.
      </p>
    </>
  );
}

/** For a relay list: what TLS an HTTPS relay must offer to the client. */
export function RelayTlsNote() {
  return (
    <>
      A relay reached over HTTPS, or the proxy or CDN in front of it, must offer
      TLS 1.3 with X25519 or ML-KEM-1024 key exchange and the cipher suite{" "}
      <code>TLS_AES_256_GCM_SHA384</code> or <code>TLS_AES_128_GCM_SHA256</code>
      . A front limited to TLS 1.2, or to P-256 / P-384, or to ChaCha20, fails
      the handshake even though the relay is up. Upstream{" "}
      <code>iroh-relay</code> and Cloudflare work as configured by default.
    </>
  );
}
