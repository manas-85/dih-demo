import { createRequire } from 'node:module';
import path from 'path';
import type { StorybookConfig } from '@storybook/nextjs';

const repoRoot = process.cwd();
const requireFromRoot = createRequire(path.join(repoRoot, 'package.json'));

const storybookDir = path.join(repoRoot, '.storybook');
const reactShim = path.join(storybookDir, 'react-cjs-default.js');
const reactDomShim = path.join(storybookDir, 'react-dom-cjs-default.js');
const reactDomPkgDir = path.dirname(requireFromRoot.resolve('react-dom/package.json'));
const reactDomClientEntry = requireFromRoot.resolve('react-dom/client');
const reactDomServerBrowserEntry = path.join(reactDomPkgDir, 'server.browser.js');
const jsxRuntime = requireFromRoot.resolve('react/jsx-runtime');
const jsxDevRuntime = requireFromRoot.resolve('react/jsx-dev-runtime');

function isNextCompiledReactAlias(target: string | string[] | false | undefined): boolean {
  if (typeof target !== 'string') return false;
  const n = target.replace(/\\/g, '/');
  // Dynamic `import("react-dom/test-utils")` in @storybook/react does not reliably
  // honor our aliases; keep Next's compiled test-utils mapping so the preview builds.
  if (n.includes('react-dom-test-utils')) return false;
  return n.includes('next/dist/compiled/react');
}

function flattenResolveAlias(prev: unknown): Record<string, string | string[] | false> {
  const out: Record<string, string | string[] | false> = {};
  if (prev == null) return out;
  if (Array.isArray(prev)) {
    for (const entry of prev as Array<{ name?: string; alias?: string | string[] | false }>) {
      if (entry && typeof entry === 'object' && typeof entry.name === 'string' && 'alias' in entry) {
        out[entry.name] = entry.alias as string | string[] | false;
      }
    }
    return out;
  }
  return { ...(prev as Record<string, string | string[] | false>) };
}

/**
 * Single React for Next + Storybook (pnpm duplicate / wrong instance), and
 * reliable resolution of automatic JSX runtime from the `.storybook/` context.
 *
 * React 19 CJS does not set `module.exports.default`; Next's precompiled
 * client bundles expect `require("react").default`. Shims load the CJS
 * implementation and attach `default` for interop.
 */
function applyReactResolution(webpackConfig: { resolve?: any; plugins?: any[] }) {
  const webpack = requireFromRoot('webpack') as typeof import('webpack');

  webpackConfig.resolve = webpackConfig.resolve ?? {};
  const nmAbs = path.join(repoRoot, 'node_modules');
  const prevModules = webpackConfig.resolve.modules;
  if (Array.isArray(prevModules)) {
    const hasRoot = prevModules.some(m => path.resolve(String(m)) === path.resolve(nmAbs));
    webpackConfig.resolve.modules = hasRoot ? prevModules : [nmAbs, ...prevModules];
  } else {
    webpackConfig.resolve.modules = [nmAbs, ...(prevModules ? [prevModules] : []), 'node_modules'];
  }

  /**
   * @storybook/nextjs (Next 16+) aliases `react`, `react-dom`, and
   * `react-dom/client` to `next/dist/compiled/*`. That bundles a second React
   * copy: hooks come from the app shim while `react-dom/client` (Storybook's
   * renderer) still uses Next's compiled React → null dispatcher /
   * `useMemo` errors in `HeadManagerProvider`. Strip those aliases and force
   * the project's react-dom entries (must be first match if alias is an array).
   */
  const prevFlat = flattenResolveAlias(webpackConfig.resolve.alias);
  for (const key of Object.keys(prevFlat)) {
    if (isNextCompiledReactAlias(prevFlat[key] as string)) {
      delete prevFlat[key];
    }
  }

  webpackConfig.resolve.alias = {
    ...prevFlat,
    react: reactShim,
    'react-dom': reactDomShim,
    'react-dom$': reactDomShim,
    'react-dom/client': reactDomClientEntry,
    'react-dom/server': reactDomServerBrowserEntry,
  };

  webpackConfig.resolve.symlinks = false;

  webpackConfig.plugins = webpackConfig.plugins ?? [];
  webpackConfig.plugins.push(
    new webpack.NormalModuleReplacementPlugin(/^react\/jsx-runtime$/, jsxRuntime),
    new webpack.NormalModuleReplacementPlugin(/^react\/jsx-dev-runtime$/, jsxDevRuntime),
    new webpack.NormalModuleReplacementPlugin(/^react-dom\/client$/, reactDomClientEntry),
    new webpack.NormalModuleReplacementPlugin(/^react-dom\/server$/, reactDomServerBrowserEntry)
  );
}

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
  addons: ['@storybook/addon-docs'],
  framework: {
    name: '@storybook/nextjs',
    options: {},
  },
  staticDirs: ['../public'],
  webpackFinal: async webpackConfig => {
    applyReactResolution(webpackConfig);
    return webpackConfig;
  },
};

export default config;
