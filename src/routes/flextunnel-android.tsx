import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/flextunnel/android";

export const meta = () => guideMeta("flextunnel", "android");

export default function Page() {
  return <GuidePage product="flextunnel" slug="android" text={text} />;
}
