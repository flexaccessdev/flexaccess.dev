import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/ezvpn/server";

export const meta = () => guideMeta("ezvpn", "server");

export default function Page() {
  return <GuidePage product="ezvpn" slug="server" text={text} />;
}
