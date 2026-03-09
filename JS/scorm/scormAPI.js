// SCORM 1.2 API discovery (safe + defensive).
// Many LMSes expose window.API. This helper tries to find it.

export function findScorm12Api(win = window) {
  let current = win;
  const maxHops = 50;
  let hops = 0;

  while (current && hops < maxHops) {
    if (current.API) return current.API;
    if (current.parent && current.parent !== current) current = current.parent;
    else break;
    hops++;
  }

  // Also check opener (sometimes SCORM launches in new window)
  if (win.opener && win.opener.API) return win.opener.API;

  return null;
}