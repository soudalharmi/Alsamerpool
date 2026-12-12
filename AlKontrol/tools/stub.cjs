const M = require("module"); const orig = M._resolveFilename;
M._resolveFilename = function (r, ...a) { if (r === "server-only" || r === "client-only") return require.resolve("./empty.cjs"); return orig.call(this, r, ...a); };
