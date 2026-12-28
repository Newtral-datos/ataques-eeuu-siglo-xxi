/**
 * Height reporting for the CMS embed.
 *
 * The graphic is published inside an iframe whose height the parent page has
 * to set, because an iframe never sizes itself to its content. Hard-coding two
 * breakpoint heights leaves a gap under short mandates and clips tall ones, so
 * instead the page measures itself and posts the number out; the parent snippet
 * in EMBED.md listens and applies it.
 */

/** Namespaced so the parent can ignore messages from other embeds. */
export const HEIGHT_MESSAGE = 'ataques-eeuu-siglo-xxi:height';

export interface HeightMessage {
  type: typeof HEIGHT_MESSAGE;
  height: number;
}

/**
 * Starts reporting this document's height to the parent frame. No-op when the
 * page is not embedded. Returns a teardown function.
 */
export function reportHeightToParent(): () => void {
  if (typeof window === 'undefined' || window.parent === window) {
    return () => {};
  }

  let last = -1;

  const send = () => {
    const height = Math.ceil(document.documentElement.getBoundingClientRect().height);
    // Only on change: a ResizeObserver can fire several times per frame.
    if (height === last || height === 0) return;
    last = height;
    const message: HeightMessage = { type: HEIGHT_MESSAGE, height };
    // '*' because the embedding origin varies (live site, CMS preview, staging)
    // and the payload is a single number with nothing private in it.
    window.parent.postMessage(message, '*');
  };

  const observer = new ResizeObserver(send);
  observer.observe(document.documentElement);

  // Late web fonts and the lazily fetched portraits both change the height
  // after the first paint.
  window.addEventListener('load', send);
  send();

  return () => {
    observer.disconnect();
    window.removeEventListener('load', send);
  };
}
