/**
 * Response headers sent with every page, asset and API answer (wired up in next.config.ts).
 * What each one is for, and what the policy does not stop, is in docs/SECURITY.md "Response headers".
 *
 * The app loads nothing from another host: fonts are bundled at build time, charts are drawn in the page,
 * and the AI provider is called by the server, never by the browser. So the policy can name 'self' alone.
 */

export interface ResponseHeader {
  key: string;
  value: string;
}

/**
 * The Content-Security-Policy, one directive per entry.
 *
 * 'unsafe-inline' stays on scripts because the framework writes each page's data into inline scripts,
 * and allowing only those would need a per-request nonce, which turns off static pages. Development
 * also needs eval (the framework rebuilds stack traces with it) and a websocket for live reload.
 */
export function contentSecurityPolicy(dev: boolean): string[] {
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    `connect-src 'self'${dev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
}

export function securityHeaders(dev: boolean): ResponseHeader[] {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(dev).join("; ") },
    // A file is only ever treated as the type the server says it is.
    { key: "X-Content-Type-Options", value: "nosniff" },
    // No other site learns which page a link was followed from.
    { key: "Referrer-Policy", value: "no-referrer" },
    // The app cannot be shown inside another site's frame (older browsers read this one, newer ones frame-ancestors).
    { key: "X-Frame-Options", value: "DENY" },
    // The app uses none of these, so no script in it may ask for them.
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
    // A page opened from the app, or one that opened it, gets no handle on its window.
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    // Another site cannot pull the app's files into its own pages.
    { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  ];
}
