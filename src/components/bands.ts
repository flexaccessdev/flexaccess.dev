/**
 * Each product page composes its own order of sections; the returned function
 * hands out their classes so the plain and tinted backgrounds alternate.
 */
export function bands() {
  let count = 0;
  return () =>
    count++ % 2 === 0
      ? "product-section"
      : "product-section product-section-alt";
}
