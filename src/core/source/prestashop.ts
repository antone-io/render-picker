/**
 * Détecte une page servie par PrestaShop, pour n'afficher que là les outils propres
 * à PrestaShop (rectangles des modules). Indices, du moins coûteux au plus coûteux :
 * 1. `window.prestashop` : objet global posé par le thème front de PrestaShop ;
 * 2. `window.renderPickerAdminDir` : variable posée par le module render-picker ;
 * 3. un commentaire marqueur du module (`rp-module:` ou `rp@`) dans le DOM.
 */
export function detectPrestaShop(win: Window, doc: Document): boolean {
  const globals = win as unknown as {
    prestashop?: unknown;
    renderPickerAdminDir?: unknown;
  };
  if (globals.prestashop && typeof globals.prestashop === "object") return true;
  if (typeof globals.renderPickerAdminDir === "string") return true;
  if (!doc.body) return false;
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_COMMENT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = (n.nodeValue ?? "").trim();
    if (text.startsWith("rp-module:") || text.startsWith("rp@")) return true;
  }
  return false;
}
