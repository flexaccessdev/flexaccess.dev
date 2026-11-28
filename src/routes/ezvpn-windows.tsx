import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/ezvpn/windows";

export const meta = () => guideMeta("ezvpn", "windows");

export default function Page() {
  return <GuidePage product="ezvpn" slug="windows" text={text} />;
}
