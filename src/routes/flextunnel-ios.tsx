import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/flextunnel/ios";

export const meta = () => guideMeta("flextunnel", "ios");

export default function Page() {
  return <GuidePage product="flextunnel" slug="ios" text={text} />;
}
