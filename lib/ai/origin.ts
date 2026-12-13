/**
 * Who may call the tutor endpoint.
 *
 * The endpoint has no sign-in and runs only on a local development server
 * (lib/ai/config.ts), so the one caller it accepts is this app's own page,
 * opened on this computer. Three checks, each against a way another web site
 * could otherwise spend the owner's API key through the owner's browser:
 *
 * 1. The address used must be this computer (localhost, 127.0.0.1 or [::1]).
 *    A page on another site can point its own name at 127.0.0.1 (DNS
 *    rebinding); the request then arrives with that site's name as Host.
 * 2. The body must be declared as application/json. A page on another site
 *    can send a plain form or text post without asking, but not JSON: the
 *    browser first asks this server for permission (a CORS preflight), which
 *    this endpoint never grants.
 * 3. When the browser says where the request came from (Origin,
 *    Sec-Fetch-Site), it must be this same site.
 *
 * None of this stops a program on the same network that forges these headers.
 * See docs/SECURITY.md, "Who can reach the tutor".
 */
export interface CallerProblem {
  status: 403 | 415;
  error: string;
}

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** The host name of a Host header value, without the port: "localhost:3000" gives "localhost", "[::1]:3000" gives "[::1]". */
export function hostName(host: string): string {
  const h = host.trim().toLowerCase();
  if (h.startsWith("[")) return h.slice(0, h.indexOf("]") + 1);
  return h.split(":")[0];
}

/** Null when the request may be answered; otherwise the status and the message to refuse it with. */
export function callerProblem(headers: Headers): CallerProblem | null {
  const host = headers.get("host") ?? "";
  if (!LOCAL_HOSTS.has(hostName(host))) {
    return { status: 403, error: "The tutor only answers when the app is opened on this computer, at a localhost address." };
  }
  const type = (headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return { status: 415, error: "Send the request as application/json." };

  const elsewhere: CallerProblem = { status: 403, error: "The tutor only answers requests from this app's own pages." };
  const origin = headers.get("origin");
  if (origin !== null) {
    let originHost: string | null = null;
    try {
      originHost = new URL(origin).host.toLowerCase();
    } catch {
      originHost = null;
    }
    if (originHost === null || originHost !== host.trim().toLowerCase()) return elsewhere;
  }
  const site = headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin") return elsewhere;
  return null;
}
