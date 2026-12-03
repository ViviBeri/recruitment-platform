import { describe, expect, it } from "vitest";
import { protectedRouteDecision, safeReturnPath } from "./routeGuard";

describe("protected route guard", () => {
  it("redirects anonymous visitors and preserves a same-origin path", () => {
    expect(protectedRouteDecision(false, "/account/profile?tab=details")).toEqual({
      kind: "redirect",
      hash: "#/sign-in?next=%2Faccount%2Fprofile%3Ftab%3Ddetails",
    });
  });

  it("allows authenticated visitors", () => {
    expect(protectedRouteDecision(true, "/account/profile")).toEqual({ kind: "allow" });
  });

  it("rejects protocol-relative and external destinations", () => {
    expect(safeReturnPath("//evil.example/path")).toBe("/account/profile");
    expect(safeReturnPath("https://evil.example/path")).toBe("/account/profile");
  });

  it("rejects backslash-based URL confusion", () => {
    expect(safeReturnPath("/\\\\evil.example")).toBe("/account/profile");
  });
});
