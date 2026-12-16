const M = require("module"); const orig = M._resolveFilename; const path = require("path");
M._resolveFilename = function (r, ...a) {
  if (r === "server-only" || r === "client-only") return require.resolve("./empty.cjs");
  if (r === "next/navigation") return require.resolve("./nav.cjs");
  if (/dashboard-actions$/.test(r)) return require.resolve("./actions.cjs");
  return orig.call(this, r, ...a); };
