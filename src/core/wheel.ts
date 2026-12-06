/** Hauteur d'une « ligne » de molette (`deltaMode` = 1), en px. */
export const WHEEL_LINE_PX = 16;

/**
 * Convertit le `deltaY` d'un événement `wheel` en pixels, selon son `deltaMode`
 * (0 = px, 1 = lignes, 2 = pages). `pageSize` = hauteur visible du conteneur.
 */
export function wheelPixels(
  deltaY: number,
  deltaMode: number,
  pageSize: number,
): number {
  if (deltaMode === 1) return deltaY * WHEEL_LINE_PX;
  if (deltaMode === 2) return deltaY * pageSize;
  return deltaY;
}

/**
 * Fait défiler `el` à la molette, même si la page hôte capte la molette (défilement
 * fluide, zoom) : l'événement ne remonte plus et le défilement est appliqué à la main.
 * Retourne une fonction d'arrêt.
 */
export function initWheelScroll(el: HTMLElement): () => void {
  const onWheel = (e: WheelEvent) => {
    e.stopPropagation();
    if (el.scrollHeight <= el.clientHeight) return;
    e.preventDefault();
    el.scrollTop += wheelPixels(e.deltaY, e.deltaMode, el.clientHeight);
  };
  el.addEventListener("wheel", onWheel, { passive: false });
  return () => el.removeEventListener("wheel", onWheel);
}
