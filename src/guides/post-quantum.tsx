import { Table } from "./visuals";
import type { GuideText } from "./types";
import { GITHUB_ORG_URL } from "../data";

const CRYPTO_DOC = `${GITHUB_ORG_URL}/flexaccess-iroh/blob/main/docs/cryptography.md`;
const LOOKUP_DOC = `${GITHUB_ORG_URL}/flexaccess-iroh/blob/main/docs/relays-and-address-lookup.md`;

/**
 * The date this page was last checked against the current releases. Update it
 * and the text together, from flexaccess-iroh's docs/cryptography.md, whenever
 * a release changes what is covered. The page names no versions and keeps no
 * history: it says what the current releases do.
 */
export const REVIEWED = "11 December 2026";

/**
 * When n0's public relays and its dns.iroh.link lookup server were last
 * probed for their key exchange (openssl s_client -tls1_3 -groups
 * MLKEM1024:X25519MLKEM768, then MLKEM1024 alone, 16:28 UTC on
 * 11 December 2026). n0 can change them at any time: re-probe before
 * changing it.
 */
const N0_CHECKED = "11 December 2026 (UTC)";

/** What is post-quantum and what is not, in the current releases. */
const text: GuideText = {
  intro: (
    <>
      <p>
        What the post-quantum cryptography in ezvpn, flextunnel and tunnel-rs
        covers, and what it leaves classical or unencrypted. In short: your data
        is post-quantum. Your traffic and both ends' authentication are
        protected end to end, on a direct path and through a relay alike.
        Outside that protection are connection metadata and one credential.
        Relay connections, address lookups, iroh's endpoint IDs, and mDNS on the
        local network can show who connects to whom, never what they send; a
        custom relay's token, sent only over TLS or within the same machine,
        grants use of the relay, not of your server.
      </p>
      <p className="pq-asof">
        Describes the current releases. Reviewed {REVIEWED}.
      </p>
    </>
  ),
  sections: [
    {
      id: "summary",
      title: "At a glance",
      body: (
        <>
          <h3 id="your-data">Your data: post-quantum</h3>
          <p>
            What you send through the tunnel, which server you are talking to,
            and who is allowed to connect at all are protected end to end with
            post-quantum algorithms, on a direct path and through a relay alike.
          </p>
          <Table
            head={["What", "Protected by"]}
            rows={[
              [
                "Your traffic, direct or relayed",
                <>
                  ML-KEM-1024 key exchange and AES-256-GCM, end to end from
                  client to server
                </>,
              ],
              [
                "Server identity, like an SSH host key",
                <>
                  The server's ML-DSA-87 key, proved on every connection against
                  the <code>SHA384:</code> fingerprint the client was given in
                  advance
                </>,
              ],
              [
                "Client access, like SSH authorized keys",
                <>
                  Each client's ML-DSA-87 key, proved after the server's, and
                  admitted only if its public key ID, the key's SHA-384, is
                  among the server's authorized clients, or in flextunnel's{" "}
                  <code>--quick</code> mode is the one client key entered at the
                  server's prompt
                </>,
              ],
              ["Keys", "ML-DSA-87 key files in the flexaccess-keys format"],
            ]}
          />
          <h3 id="metadata">Metadata: not fully post-quantum</h3>
          <p>
            Some of what it takes to find and reach a peer is classical, and
            mDNS, like a relay reached over plain <code>http://</code> or{" "}
            <code>ws://</code> and a DNS lookup, is not encrypted at all. None
            of it carries your traffic, a key or a proof; it can show who
            connects to whom, through which relay, and when. For typical use
            that is not a concern; it matters only if that pattern is itself
            sensitive to you.
          </p>
          <p>
            The exception is a custom relay's token, which is a credential, not
            just metadata: whoever captures it can use your relay for as long as
            the token stays valid, whether or not your connection pattern is
            private. It is sent only over TLS, to an <code>https://</code> or{" "}
            <code>wss://</code> relay, or to an <code>http://</code> or{" "}
            <code>ws://</code> relay on the same machine, where it never leaves
            the host; it grants no access to your server or your traffic. Rotate
            it if it may have been exposed.
          </p>
          <Table
            head={["What", "What it shows", "Protected by"]}
            rows={[
              [
                <a href="#relays">Connections to relays</a>,
                <>
                  Which endpoint IDs use which relay; with custom relays, the
                  relay token, which grants use of the relay, not of your server
                </>,
                <>
                  TLS with a post-quantum key exchange, the hybrid
                  X25519MLKEM768 with public relays, but classical certificates;
                  nothing at all for an <code>http://</code> or{" "}
                  <code>ws://</code> URL, which is accepted with a token only on
                  the same machine
                </>,
              ],
              [
                <a href="#address-lookup">
                  Address lookup, with the default relays
                </a>,
                <>
                  A client's DNS lookup shows which endpoint ID it is looking
                  up; a server publishes its home relay URL, not its IP
                  addresses
                </>,
                <>
                  Lookups: plain DNS over UDP from iroh's own resolver, even
                  where the system is set to encrypted DNS; if the system's
                  nameservers fail, Cloudflare, Google or Quad9 get the query,
                  over plain DNS or DNS over HTTPS. Publishing: HTTPS to{" "}
                  <code>dns.iroh.link</code>, with X25519MLKEM768
                </>,
              ],
              [
                <a href="#endpoint-ids">Endpoint IDs</a>,
                "Who dials whom; a long-lived client's connections can be linked. It is an address, not the server's identity",
                "Ed25519, iroh's only identity algorithm",
              ],
              [
                <a href="#mdns">mDNS on the local network</a>,
                "A server's endpoint ID, local addresses and home relay, to anyone on the same network",
                "Nothing: plaintext multicast",
              ],
            ]}
          />
        </>
      ),
    },
    {
      id: "covered",
      title: "Your data: covered",
      body: (
        <>
          <p>
            Every connection between a client and a server is QUIC with TLS 1.3.
            The algorithms are the ones NSA's CNSA 2.0 suite names:
          </p>
          <ul>
            <li>
              <strong>Key exchange: ML-KEM-1024, required.</strong> A server
              answers no other key exchange, and a client sends its proof and
              its data only once it has checked that the connection negotiated
              ML-KEM-1024. It protects traffic recorded today against the
              quantum attacks known today, so that a future quantum computer
              cannot simply decrypt it.
            </li>
            <li>
              <strong>Traffic: AES-256-GCM.</strong>
            </li>
            <li>
              <strong>Server identity: ML-DSA-87, like an SSH host key.</strong>{" "}
              The server's authentication key does the job of an SSH host key,
              and the <code>SHA384:</code> fingerprint a client pins does the
              job of its <code>known_hosts</code> entry. Unlike SSH, there is no
              trust on first use: a client is given the fingerprint before it
              connects (in its config, its app profile, or at flextunnel's{" "}
              <code>--quick</code> prompt), and none of the tools connects
              without one. The server proves its key first, on every connection,
              and a client that gets no valid proof closes the connection before
              it sends its own key, its proof or any data.
            </li>
            <li>
              <strong>
                Client access: ML-DSA-87, like SSH authorized keys.
              </strong>{" "}
              Only then does the client send its public key and prove it. The
              server admits it only if its authorized-clients list holds that
              key's SHA-384, as its <code>mldsa87-id:</code> public key ID, and
              the proof is the key's. Anyone can make a key and prove it, so the
              list is what admits a client. The pinned fingerprint and the
              public key IDs are SHA-384, a CNSA 2.0 hash: a key forged to match
              one would be a second preimage of it. A flextunnel{" "}
              <code>--quick</code> server has no such file: it admits the one
              client key whose public key ID was typed at its prompt.
            </li>
          </ul>
          <p>
            Each proof signs the connection's own TLS session, so a captured
            handshake proves nothing on another connection, and a relay or
            anyone else in the middle cannot pass one on.
          </p>
          <p>
            <strong>
              The end-to-end data path is the same through a relay.
            </strong>{" "}
            A relayed connection is the same QUIC connection as a direct one:
            the relay forwards packets that are already encrypted, and never
            holds a key that could decrypt them. Nor does it matter how the
            client found the server: DNS, pkarr and mDNS only find addresses,
            and the connection to an address found any of these ways is the same
            session.
          </p>
        </>
      ),
    },
    {
      id: "relays",
      title: "Metadata: iroh relays and address lookup",
      body: (
        <>
          <p>
            Each endpoint keeps its own TLS connection to its relay, separate
            from the end-to-end connection it relays. That TLS, and with the
            default relays the HTTPS by which a server publishes its address
            record to n0, takes a post-quantum key exchange or none at all:
            ML-KEM-1024 with a server that offers it, otherwise the hybrid
            X25519MLKEM768, and never a classical key exchange alone. The stock{" "}
            <code>iroh-relay</code> serving its own TLS speaks the hybrid from
            version 1.7.0, as Cloudflare's edge does for a relay behind a
            Cloudflare Tunnel; a relay or front that speaks neither is not
            reached. n0's services speak the hybrid too: checked on {N0_CHECKED}
            , its four public relays and <code>dns.iroh.link</code>, where
            servers publish, each picked X25519MLKEM768 when offered it with
            ML-KEM-1024, and none completed a handshake offering ML-KEM-1024
            alone. So in practice it is the hybrid, whose ML-KEM half is
            ML-KEM-768: post-quantum, but short of the ML-KEM-1024 that CNSA 2.0
            asks for. The relays' certificates are classical (ECDSA or RSA).
          </p>
          <p>It carries no traffic, but it does carry metadata:</p>
          <ul>
            <li>which endpoint IDs use which relay;</li>
            <li>
              with custom relays that require one, the shared relay token, sent
              on each connection to the relay, and only over TLS or within the
              same machine (see below). Captured, it lets someone use the relay
              until the token is rotated.
            </li>
          </ul>
          <p>
            A custom relay given as an <code>http://</code> or{" "}
            <code>ws://</code> URL, such as <code>iroh-relay --dev</code> for
            local testing, has no TLS at all: the connection to it is a
            plaintext WebSocket, so anyone on the path can read that metadata
            today. It carries a relay token only on the same machine, at a
            loopback address or <code>localhost</code>, where the connection
            never leaves the host, as for a server beside a relay behind a
            Cloudflare Tunnel; the tools refuse a token with a plaintext relay
            anywhere else. Your traffic through such a relay stays end-to-end
            encrypted and post-quantum. Give relays reached over a network{" "}
            <code>https://</code> or <code>wss://</code> URLs outside a local
            test.
          </p>
          <p>
            Someone who records these connections today and breaks X25519 later
            still faces the hybrid's ML-KEM-768, so the recording does not give
            up that metadata or the token. Someone with a quantum computer at
            connection time could pose as a relay, through its classical
            certificate, and receive the token; rotating the token limits how
            long a captured one is useful. Neither gives them your traffic or
            lets them pass either end's authentication.
          </p>
          <h3 id="address-lookup">Address lookup</h3>
          <p>
            With the default relays, a client finds a server by a DNS TXT query
            for <code>_iroh.&lt;z32-endpoint-id&gt;.dns.iroh.link</code>, where
            the endpoint ID is written in z-base-32, not the hexadecimal the
            tools print. iroh sends that query itself: it takes only the
            nameserver addresses from the system's settings and queries them
            over plain UDP, so an encrypted-DNS setting in the operating system,
            such as Android's Private DNS, does not apply to it. The nameserver
            and anyone on the path to it can see which endpoint ID is being
            looked up. When the system's settings can't be read or list no
            nameservers, as on some Android versions, or every nameserver fails
            or times out, iroh asks public resolvers instead: Cloudflare, Google
            and Quad9, over plain DNS or DNS over HTTPS. Each resolver it
            queries sees the endpoint ID, and any query over plain DNS shows it
            to anyone on the path too. The record that comes back is the
            server's home relay URL, without its IP addresses, and it is public
            by design: anyone who knows the endpoint ID can look it up. Custom
            relays turn these lookups and the publishing off.
          </p>
          <p>
            Separately from any cryptography, a relay sees what every relay
            sees: the IP addresses of the endpoints using it, and when and how
            much they send.
          </p>
          <p>
            Bringing this to the CNSA 2.0 level needs a relay that speaks
            ML-KEM-1024 and presents an ML-DSA-87 certificate. It is not
            implemented, as it means building and maintaining a relay of our own
            for metadata only; the{" "}
            <a href={`${CRYPTO_DOC}#relay-tls-what-is-closed-and-what-is-not`}>
              inventory
            </a>{" "}
            lays out the path.
          </p>
        </>
      ),
    },
    {
      id: "endpoint-ids",
      title: "Metadata: endpoint IDs",
      body: (
        <>
          <p>
            An endpoint ID, what a client dials, is an Ed25519 key, because iroh
            has no other kind and does not plan to change it before a new major
            version. It is an address, not an identity: it says where to dial,
            the way a host name does in SSH, and no authentication rests on it.
            What identifies the server is its ML-DSA-87 key, checked against the
            pinned fingerprint (see <a href="#covered">Your data: covered</a>).
          </p>
          <p>
            Someone able to forge Ed25519 could claim a server's endpoint ID and
            take its connections, which is denial of service and shows who dials
            whom. They could not complete the server's ML-DSA-87 proof, so a
            client would send them neither its own key and proof nor any
            traffic. iroh's handshake does show the client's endpoint ID before
            any proof, so connections from one long-lived client ID can be
            linked.
          </p>
        </>
      ),
    },
    {
      id: "mdns",
      title: "Metadata: mDNS on the local network",
      body: (
        <>
          <p>
            mDNS finds peers on the same local network without a relay. It is
            plain multicast DNS, not encrypted at all, so the question of
            post-quantum does not arise: anyone on the same network segment can
            read it today. Where it runs, every endpoint looks peers up over it,
            but only a server announces itself: its endpoint ID, its local
            addresses and its home relay. A client only dials out, so it
            publishes no record of its own: nothing with its endpoint ID, its
            candidate addresses or its home relay. Its lookups are still
            multicast questions for the iroh service, sent from its address on
            that network, so anyone on the segment can see that the device at
            that address is looking for iroh peers. An announcement carries no
            keys, no proofs and no traffic, and what a client finds over mDNS is
            only an address: the connection to it is authenticated like any
            other.
          </p>
          <Table
            head={["Tool", "mDNS"]}
            rows={[
              ["ezvpn", "Never: built without it, on every platform"],
              [
                "flextunnel",
                "On, in both relay modes; left out of the iOS app, which has no multicast entitlement",
              ],
              [
                "tunnel-rs",
                <>
                  On, in both relay modes; off under <code>--relay-only</code>
                </>,
              ],
            ]}
          />
          <p>
            More in <a href={`${LOOKUP_DOC}#mdns`}>relays and address lookup</a>
            .
          </p>
        </>
      ),
    },
    {
      id: "edges",
      title: "Edges that need a foreign peer",
      body: (
        <>
          <p>
            Two outcomes short of the algorithms above are possible only when
            one end is not one of these tools:
          </p>
          <ul>
            <li>
              A client dialing a program that picks the hybrid X25519MLKEM768
              over ML-KEM-1024 can complete that handshake, but refuses the
              server's proof on it, so it closes the connection before sending
              its key, its proof or any data.
            </li>
            <li>
              A dialer that offers only AES-128-GCM can get it, because iroh
              needs that suite for QUIC's first packets. Between the tools
              themselves the traffic cipher is always AES-256-GCM.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "caveat",
      title: "How to read this",
      body: (
        <>
          <p>
            Post-quantum cryptography is young: read this page as resistance to
            the attacks known today, not a guarantee. It describes the current
            releases as of {REVIEWED}. Every algorithm, where it is set, and
            what remains classical is in{" "}
            <a href={CRYPTO_DOC}>flexaccess-iroh's cryptography inventory</a>,
            which changes with the code.
          </p>
        </>
      ),
    },
  ],
};

export default text;
