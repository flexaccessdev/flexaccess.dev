import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/flextunnel/with-a-vpn";

export const meta = () => guideMeta("flextunnel", "with-a-vpn");

export default function Page() {
  return <GuidePage product="flextunnel" slug="with-a-vpn" text={text} />;
}
