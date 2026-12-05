/** Sous-ensemble de `window.location` utile au calcul de la route. */
export interface RouteLocation {
  pathname: string;
  search: string;
}

/**
 * Route copiée : `pathname` fourni (ex. `usePathname()` de Next, sans query) ou
 * `location.pathname`, suivi de `location.search` si la route n'a pas déjà de `?`.
 * Le hash (`#…`) n'est jamais repris.
 */
export function resolveRoute(pathname: string | undefined, location: RouteLocation): string {
  const base = pathname ?? (location.pathname || "/");
  if (base.includes("?")) return base;
  return base + location.search;
}
