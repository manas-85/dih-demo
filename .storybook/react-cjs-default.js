'use strict';

/**
 * React 19 CJS has no `default` and must not be mutated with a `default` own
 * property (that breaks interop). Next's bundles use `require("react").default`
 * and `__esModule ? mod : { default: mod }`. Export a small interop object
 * that forwards named hooks/APIs without touching the real React module.
 */
function makeInteropModule(runtime) {
  const out = { __esModule: true, default: runtime };
  for (const k of Object.keys(runtime)) {
    if (k === '__esModule' || k === 'default') continue;
    out[k] = runtime[k];
  }
  return out;
}

const ReactRuntime = require(
  process.env.NODE_ENV === 'production'
    ? '../node_modules/react/cjs/react.production.js'
    : '../node_modules/react/cjs/react.development.js'
);

module.exports = makeInteropModule(ReactRuntime);
