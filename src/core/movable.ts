/**
 * Surfaces flottantes déplaçables : calculs purs (bornage, seuil, retour à
 * l'origine) et position mémorisée en `localStorage`. Sans React.
 *
 * La position stockée est un **décalage** par rapport à la place d'origine de la
 * surface (son ancrage CSS). Elle reste donc valable quelle que soit la taille de
 * la fenêtre ou l'ancrage (coin, centre, bas).
 */

import { MOVE_STORAGE_PREFIX } from "./inspector/constants/behavior";

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Point, Size {}

export const ZERO_OFFSET: Point = { x: 0, y: 0 };

/** Décalage nul : la surface est à sa place d'origine. */
export function isZeroOffset(offset: Point): boolean {
  return offset.x === 0 && offset.y === 0;
}

/** Début borné sur un axe ; trop grand pour l'écran → collé au bord de départ. */
function clampAxis(start: number, length: number, max: number, margin: number): number {
  const hi = max - margin - length;
  if (hi < margin) return margin;
  return Math.min(Math.max(start, margin), hi);
}

/**
 * Borne `offset` pour que `home` décalé reste dans la fenêtre, à `margin` px des bords.
 * Retourne le décalage corrigé.
 */
export function clampOffset(offset: Point, home: Rect, viewport: Size, margin: number): Point {
  return {
    x: clampAxis(home.x + offset.x, home.width, viewport.width, margin) - home.x,
    y: clampAxis(home.y + offset.y, home.height, viewport.height, margin) - home.y,
  };
}

/**
 * `rect` couvre assez l'encart `home` (élargi de `tolerance` px) pour y être
 * déposé : au moins `minOverlap` (0 à 1) de sa surface est dedans. Ratio
 * indépendant de la taille (même geste pour un bouton et pour le panneau).
 */
export function isOverHome(rect: Rect, home: Rect, tolerance: number, minOverlap: number): boolean {
  const area = rect.width * rect.height;
  if (area <= 0) return false;
  const w =
    Math.min(rect.x + rect.width, home.x + home.width + tolerance) -
    Math.max(rect.x, home.x - tolerance);
  const h =
    Math.min(rect.y + rect.height, home.y + home.height + tolerance) -
    Math.max(rect.y, home.y - tolerance);
  if (w <= 0 || h <= 0) return false;
  return (w * h) / area >= minOverlap;
}

/** Le pointeur s'est assez éloigné de son point d'appui pour lancer un glisser. */
export function exceedsThreshold(start: Point, current: Point, threshold: number): boolean {
  return Math.hypot(current.x - start.x, current.y - start.y) >= threshold;
}

/** Clé `localStorage` de la position d'une surface. */
export function positionKey(id: string): string {
  return MOVE_STORAGE_PREFIX + id;
}

/** Lit un décalage stocké. `null` si absent, illisible ou invalide. */
export function parseOffset(raw: string | null): Point | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const { x, y } = value as Record<string, unknown>;
    if (typeof x !== "number" || typeof y !== "number") return null;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x, y };
  } catch {
    return null;
  }
}

/** Décalage mémorisé d'une surface (`null` si aucun, ou `localStorage` indisponible). */
export function loadOffset(id: string): Point | null {
  try {
    return parseOffset(window.localStorage.getItem(positionKey(id)));
  } catch {
    return null;
  }
}

/** Mémorise le décalage d'une surface. Un décalage nul efface la clé. */
export function saveOffset(id: string, offset: Point): void {
  if (isZeroOffset(offset)) {
    clearOffset(id);
    return;
  }
  try {
    window.localStorage.setItem(positionKey(id), JSON.stringify({ x: offset.x, y: offset.y }));
  } catch {
    // quota / mode privé : la position ne survivra pas au rechargement
  }
}

/** Oublie le décalage d'une surface (retour à la place d'origine). */
export function clearOffset(id: string): void {
  try {
    window.localStorage.removeItem(positionKey(id));
  } catch {
    // ignore
  }
}

/** L'utilisateur demande moins d'animations (`prefers-reduced-motion`). */
export function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  } catch {
    return false;
  }
}
