export type ProtectedRouteDecision =
  | { kind: "allow" }
  | { kind: "redirect"; hash: string };

export function safeReturnPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\\\")) {
    return "/account/profile";
  }
  try {
    const url = new URL(value, "https://same-origin.invalid");
    if (url.origin !== "https://same-origin.invalid") return "/account/profile";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/account/profile";
  }
}

export function protectedRouteDecision(
  authenticated: boolean,
  requestedPath: string | null | undefined,
): ProtectedRouteDecision {
  if (authenticated) return { kind: "allow" };
  const next = encodeURIComponent(safeReturnPath(requestedPath));
  return { kind: "redirect", hash: `#/sign-in?next=${next}` };
}
