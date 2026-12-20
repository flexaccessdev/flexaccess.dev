import { Cloud, House } from "lucide-react";
import { guidePath } from "../guides/catalog";
import { SectionHeading } from "./section-heading";

/** ezvpn-only: how little the server needs, and the AWS Client VPN comparison. */

const easyToHost = [
  "One binary, one config file, and two server key files",
  "No public IP and no inbound port: clients dial the server's endpoint ID",
  "No certificates or PKI: each client is one short line in an authorized-clients file",
  "No client address plan: the server hands out client addresses itself",
];

const awsRows = [
  {
    label: "What you pay",
    aws: "An hourly fee for each associated subnet and each connected client, plus traffic",
    ezvpn:
      "The instance it runs on, plus traffic; no endpoint or connection fees",
  },
  {
    label: "Client sign-in",
    aws: "Mutual TLS certificates, Active Directory, or SAML",
    ezvpn:
      "A per-client post-quantum (ML-DSA-87) key, and a server key every client pins",
  },
  {
    label: "Reaching the VPC",
    aws: "Subnet associations, authorization rules, and endpoint routes",
    ezvpn:
      "IP forwarding and NAT on the instance; the VPC route tables stay as they are",
  },
  {
    label: "Clients",
    aws: "AWS Client VPN client, or a compatible OpenVPN client where supported. SAML requires the AWS client.",
    ezvpn: "The ezvpn CLI, and apps for macOS, iOS, Android, and Windows",
  },
];

export function EzvpnHosting() {
  return (
    <>
      <SectionHeading
        title="Easy to host"
        lede="The server runs on a box you already have, at home or in the cloud."
      />
      <ul className="good-for hosting-points">
        {easyToHost.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div className="side-heading">
        <House aria-hidden="true" />
        <h3>At home, on a Raspberry Pi or a home server</h3>
      </div>
      <div className="product-prose">
        <p>
          Install the server on an always-on machine at home, such as a home
          server or a Raspberry Pi with a 64-bit OS, and reach the home LAN from
          anywhere: the NAS, the router's admin page, printers and cameras, each
          at the address it already has. Nothing changes on the router: no port
          forwarding and no dynamic DNS, and it works behind CGNAT. Set up
          forwarding once with{" "}
          <a href={guidePath("ezvpn", "site-gateway")}>
            Reach the whole site LAN
          </a>
          .
        </p>
      </div>

      <div className="side-heading">
        <Cloud aria-hidden="true" />
        <h3>Like AWS Client VPN, for the cost of an instance</h3>
      </div>
      <div className="product-prose">
        <p>
          Install the ezvpn server on an EC2 instance in your VPC and clients
          reach the VPC's private instances and services, as they would through
          AWS Client VPN, over IPv4 and IPv6. It is the same trade the
          instance-based NAT projects make against NAT Gateway: instead of a
          managed endpoint billed by the hour for each subnet and each connected
          client, you pay for one small instance, or nothing extra on an
          instance you already run. The instance can sit in a private or
          egress-only subnet with outbound access to the configured relays and
          any required address lookup services. It needs no public IP or inbound
          security-group rule for the tunnel. Set up forwarding once with{" "}
          <a href={guidePath("ezvpn", "site-gateway")}>
            Reach the whole site LAN
          </a>
          .
        </p>
      </div>
      <div className="compare-scroll">
        <div
          className="compare-table"
          role="table"
          aria-label="AWS Client VPN compared with ezvpn on an EC2 instance"
        >
          <div className="compare-row compare-head" role="row">
            <span role="columnheader">
              <span className="sr-only">What is compared</span>
            </span>
            <span role="columnheader">AWS Client VPN</span>
            <span role="columnheader">ezvpn on an EC2 instance</span>
          </div>
          {awsRows.map((row) => (
            <div key={row.label} className="compare-row" role="row">
              <span className="compare-label" role="rowheader">
                {row.label}
              </span>
              <span role="cell" data-label="AWS Client VPN">
                {row.aws}
              </span>
              <span role="cell" data-label="ezvpn">
                {row.ezvpn}
              </span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
