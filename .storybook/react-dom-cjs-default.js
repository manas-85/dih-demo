'use strict';

function makeInteropModule(runtime) {
  const out = { __esModule: true, default: runtime };
  for (const k of Object.keys(runtime)) {
    if (k === '__esModule' || k === 'default') continue;
    out[k] = runtime[k];
  }
  return out;
}

const ReactDOMRuntime = require(
  process.env.NODE_ENV === 'production'
    ? '../node_modules/react-dom/cjs/react-dom.production.js'
    : '../node_modules/react-dom/cjs/react-dom.development.js'
);

module.exports = makeInteropModule(ReactDOMRuntime);
