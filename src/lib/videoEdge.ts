/**
 * No light line at the edge of a film (Yoni, 11/12/2026: « sur toutes les vidéos, il y a cette ligne blanche »). The poster of a
 * film is also drawn under it, as the background of the <video> (posterBehind of src/components/Media.tsx: Safari draws nothing
 * while a film loads). Once the film plays, its picture is snapped to whole device pixels and can stop one pixel short of its box
 * on a screen at 125 % or 150 % (Windows), on a Retina Mac or a phone: the poster behind showed through on that edge, a thin bright
 * line wherever the poster is light at its border (measured online, the Keita handover in Chrome at 125 %: 157 on the edge, 19
 * without the poster behind). So the poster behind is taken away as soon as a film plays (`data-played`, the rule in
 * src/index.css), for every film of the site, and given back when a film changes its source (it loads again).
 */
export function hidePosterOncePlaying(): void {
  // Capture: the events of a film do not bubble.
  document.addEventListener(
    "playing",
    (event) => {
      if (event.target instanceof HTMLVideoElement) event.target.setAttribute("data-played", "");
    },
    true,
  );
  document.addEventListener(
    "emptied",
    (event) => {
      if (event.target instanceof HTMLVideoElement) event.target.removeAttribute("data-played");
    },
    true,
  );
}
