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

/** AgentRun Cloud's console. Every template page offers it; its own install screen says whether it can install the
 *  template, so this site keeps no list of what it installs. */
export const HOSTED_CONSOLE = "https://console.agentrun.ai";

/** A saved address the own-address field can show: never AgentRun Cloud, which has its own button. */
function ownAddress(saved) {
  const address = normalizeInstallAddress(saved);
  return address && new URL(address).hostname !== new URL(HOSTED_CONSOLE).hostname ? address : null;
}

/** Where this browser keeps the reader's pick. */
export const INSTALL_KEY = "agentrun.marketplace.console";
/** An older key. An address under it opens nothing by itself: it only fills the own-address field, so the reader
 *  confirms it or picks AgentRun Cloud, and that pick replaces it. */
export const OLD_INSTALL_KEY = "agentrun.marketplace.address";

const stored = (storage, key) => {
  try { return storage.getItem(key); } catch { return null; }
};

/** What Install does on a template page, from what `storage` (the page's localStorage) holds: `open` the saved address,
 *  AgentRun Cloud included, or ask, with `prefill` in the own-address field. */
export function installChoice(storage) {
  const saved = stored(storage, INSTALL_KEY);
  return {
    open: normalizeInstallAddress(saved),
    prefill: ownAddress(saved) || ownAddress(stored(storage, OLD_INSTALL_KEY)) || "",
  };
}

/** Keeps the reader's pick under INSTALL_KEY and drops the older key. A storage that refuses (private mode) keeps nothing. */
export function rememberInstallAddress(storage, address) {
  try {
    storage.setItem(INSTALL_KEY, address);
    storage.removeItem(OLD_INSTALL_KEY);
  } catch { /* private mode */ }
}
