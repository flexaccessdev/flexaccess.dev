import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/ezvpn/apple";

export const meta = () => guideMeta("ezvpn", "apple");

export default function Page() {
  return <GuidePage product="ezvpn" slug="apple" text={text} />;
}
