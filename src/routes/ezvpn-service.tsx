import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/ezvpn/service";

export const meta = () => guideMeta("ezvpn", "service");

export default function Page() {
  return <GuidePage product="ezvpn" slug="service" text={text} />;
}
