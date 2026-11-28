import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/ezvpn/site-gateway";

export const meta = () => guideMeta("ezvpn", "site-gateway");

export default function Page() {
  return <GuidePage product="ezvpn" slug="site-gateway" text={text} />;
}
