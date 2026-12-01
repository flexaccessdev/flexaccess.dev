import type { MetaDescriptor } from "react-router";
import { guideInfo, guidePath } from "./catalog";
import type { ProductSlug } from "./types";
import { pageMeta } from "../seo";

export function guideMeta(
  product: ProductSlug,
  slug: string,
): MetaDescriptor[] {
  const info = guideInfo(product, slug);
  return pageMeta({
    title: `${info.title} — ${product} guide`,
    description: info.description,
    path: guidePath(product, slug),
  });
}
