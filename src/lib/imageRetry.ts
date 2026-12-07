/**
 * A photo of the site that fails to arrive (the connection dropped for a moment, a file of the previous version while
 * the site is being updated) is asked for once more, a moment later, instead of staying a broken image (07/12/2026:
 * the Tulips on Tour Medallion seen broken once in Safari, never again). Only the files of the site (/media/…), once.
 */
const MEDIA = /(\/media\/[^\s,?#]+)(?:\?[^\s,#]*)?/g;
const bust = (list: string, n: number) => list.replace(MEDIA, "$1?retry=" + n);

function retry(img: HTMLImageElement): void {
  const url = img.currentSrc || img.src;
  if (!url || !url.includes("/media/")) return;
  const tries = Number(img.dataset.retried ?? 0);
  if (tries >= 2) return;
  img.dataset.retried = String(tries + 1);
  window.setTimeout(
    () => {
      const picture = img.parentElement instanceof HTMLPictureElement ? img.parentElement : null;
      picture?.querySelectorAll("source").forEach((s) => {
        if (s.srcset.includes("/media/")) s.srcset = bust(s.srcset, tries + 1);
      });
      if (img.srcset) img.srcset = bust(img.srcset, tries + 1);
      const src = img.getAttribute("src");
      if (src?.includes("/media/")) img.setAttribute("src", bust(src, tries + 1));
    },
    700 * (tries + 1),
  );
}

export function retryBrokenImages(): void {
  // Capture: the error of an image does not bubble.
  window.addEventListener(
    "error",
    (event) => {
      if (event.target instanceof HTMLImageElement) retry(event.target);
    },
    true,
  );
  // The images of the page sent by the server, failed before this script ran.
  for (const img of Array.from(document.images)) if (img.complete && img.naturalWidth === 0 && (img.currentSrc || img.src)) retry(img);
}
