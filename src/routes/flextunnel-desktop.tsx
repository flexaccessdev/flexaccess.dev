import { GuidePage } from "../components/guide";
import { guideMeta } from "../guides/meta";
import text from "../guides/flextunnel/desktop";

export const meta = () => guideMeta("flextunnel", "desktop");

export default function Page() {
  return <GuidePage product="flextunnel" slug="desktop" text={text} />;
}
