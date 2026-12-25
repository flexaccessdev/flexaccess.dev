import {
  ArrowRight,
  DoorClosed,
  KeyRound,
  Lock,
  Waypoints,
  type LucideIcon,
} from "lucide-react";

/** What every tool shares: the strip under the home page's hero. */
const sharedIdeas: {
  icon: LucideIcon;
  title: string;
  body: string;
  more?: { href: string; label: string };
}[] = [
  {
    icon: DoorClosed,
    title: "No inbound ports",
    body: "The server needs no public IP, no open port, and no port forwarding. Clients dial a stable endpoint ID instead of an address.",
    more: { href: "/connection", label: "How a connection is made" },
  },
  {
    icon: Waypoints,
    title: "NAT traversal built in",
    body: "The tools try to establish a direct path through NAT and CGNAT. A relay carries encrypted traffic when a direct path is unavailable. A connection can switch to direct when a path opens up.",
    more: { href: "/relays", label: "The public relays, or your own" },
  },
  {
    icon: Lock,
    title: "End-to-end, post-quantum",
    body: "Traffic rides QUIC with TLS 1.3 and an ML-KEM-1024 key exchange, a post-quantum algorithm, from client to server. Relays that forward it see only ciphertext and connection metadata — never plaintext.",
    more: { href: "/post-quantum", label: "What post-quantum covers" },
  },
  {
    icon: KeyRound,
    title: "Mutually authenticated",
    body: "Both ends prove ML-DSA-87 keys, a post-quantum signature, bound to the connection. The server proves the key a client pinned before the client sends its own key, its proof or any traffic; then the server checks the client's key against the clients it has authorized.",
    more: { href: "/keys", label: "The shared key format" },
  },
];

export function SharedIdeas() {
  return (
    <ul className="idea-grid">
      {sharedIdeas.map((idea) => (
        <li key={idea.title} className="idea">
          <idea.icon className="idea-icon" aria-hidden="true" />
          <h2>{idea.title}</h2>
          <p>{idea.body}</p>
          {idea.more ? (
            <a href={idea.more.href} className="idea-more">
              {idea.more.label}
              <ArrowRight aria-hidden="true" />
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
