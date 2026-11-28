import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/ezvpn/android";

export const meta = () => guideMeta("ezvpn", "android");

export default function Page() {
  return <GuidePage product="ezvpn" slug="android" text={text} />;
}
