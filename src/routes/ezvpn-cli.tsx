import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/ezvpn/cli";

export const meta = () => guideMeta("ezvpn", "cli");

export default function Page() {
  return <GuidePage product="ezvpn" slug="cli" text={text} />;
}
