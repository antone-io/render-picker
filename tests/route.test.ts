import { describe, expect, it } from "vitest";

import { resolveRoute } from "../src/core/route";

describe("resolveRoute", () => {
  it("sans prop pathname : location.pathname + search", () => {
    expect(resolveRoute(undefined, { pathname: "/connexion", search: "?create_account=1" })).toBe(
      "/connexion?create_account=1",
    );
  });

  it("prop pathname sans query : ajoute location.search", () => {
    expect(resolveRoute("/fr/connexion", { pathname: "/connexion", search: "?a=1&b=2" })).toBe(
      "/fr/connexion?a=1&b=2",
    );
  });

  it("prop pathname contenant déjà ? : pas de doublon", () => {
    expect(resolveRoute("/connexion?x=1", { pathname: "/connexion", search: "?x=1" })).toBe(
      "/connexion?x=1",
    );
  });

  it("search vide : route inchangée", () => {
    expect(resolveRoute(undefined, { pathname: "/produits", search: "" })).toBe("/produits");
    expect(resolveRoute("/produits", { pathname: "/produits", search: "" })).toBe("/produits");
  });

  it("location.pathname vide : repli sur /", () => {
    expect(resolveRoute(undefined, { pathname: "", search: "" })).toBe("/");
  });
});
