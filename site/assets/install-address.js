const loopback = (hostname) => {
  const host = hostname.replace(/\.$/, "").toLowerCase();
  return host === "localhost" || host.endsWith(".localhost") || host === "[::1]" || /^127\.\d+\.\d+\.\d+$/.test(host);
};

/** The console's base URL, preserving an explicit scheme and any deployment path. */
export function normalizeInstallAddress(value) {
  const text = String(value || "").trim();
  if (!text) return null;
  const explicitScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(text);
  const address = text.replace(/^\/\//, "");
  let url;
  try {
    url = new URL(explicitScheme ? text : `https://${address}`);
    // AgentRun's local server listens over HTTP. Remote addresses default to HTTPS;
    // a scheme the reader supplies always wins, including HTTPS on localhost.
    if (!explicitScheme && loopback(url.hostname)) url = new URL(`http://${address}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
}

/** Match AgentRun's console deep link without carrying a pasted query or fragment. */
export function templateInstallUrl(address, source) {
  const base = normalizeInstallAddress(address);
  return base ? `${base}/#/templates/install?src=${encodeURIComponent(source)}` : null;
}

/** AgentRun's hosted console. It installs only the templates site/hosted-console.json lists. */
export const HOSTED_CONSOLE = "https://console.agentrun.ai";

/** The saved address Install opens on a template page, or null to ask first. A page whose template the hosted console
 *  can't install never opens that console, whatever is saved: the reader is asked for their own AgentRun instead. */
export function savedInstallAddress(saved, hostedInstalls) {
  const address = normalizeInstallAddress(saved);
  if (!address || hostedInstalls) return address;
  return new URL(address).hostname === new URL(HOSTED_CONSOLE).hostname ? null : address;
}

/** Where this browser keeps the reader's pick. */
export const INSTALL_KEY = "agentrun.marketplace.console";
/** An older key. An address under it opens nothing by itself: it only fills the own-address field, so the reader
 *  confirms it or picks the hosted console, and that pick replaces it. */
export const OLD_INSTALL_KEY = "agentrun.marketplace.address";

const stored = (storage, key) => {
  try { return storage.getItem(key); } catch { return null; }
};

/** What Install does on a template page, from what `storage` (the page's localStorage) holds: `open` the saved address,
 *  or ask, with `prefill` in the own-address field. The prefill is never the hosted console, which has its own button. */
export function installChoice(storage, hostedInstalls) {
  const saved = stored(storage, INSTALL_KEY);
  return {
    open: savedInstallAddress(saved, hostedInstalls),
    prefill: savedInstallAddress(saved, false) || savedInstallAddress(stored(storage, OLD_INSTALL_KEY), false) || "",
  };
}

/** Keeps the reader's pick under INSTALL_KEY and drops the older key. A storage that refuses (private mode) keeps nothing. */
export function rememberInstallAddress(storage, address) {
  try {
    storage.setItem(INSTALL_KEY, address);
    storage.removeItem(OLD_INSTALL_KEY);
  } catch { /* private mode */ }
}
