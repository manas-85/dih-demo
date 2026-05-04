import { createRequire } from 'node:module';
import path from 'path';
import type { StorybookConfig } from '@storybook/nextjs';

const repoRoot = process.cwd();
const requireFromRoot = createRequire(path.join(repoRoot, 'package.json'));

const storybookDir = path.join(repoRoot, '.storybook');
const reactShim = path.join(storybookDir, 'react-cjs-default.js');
const reactDomShim = path.join(storybookDir, 'react-dom-cjs-default.js');
const jsxRuntime = requireFromRoot.resolve('react/jsx-runtime');
const jsxDevRuntime = requireFromRoot.resolve('react/jsx-dev-runtime');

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

  const prev = webpackConfig.resolve.alias;
  if (Array.isArray(prev)) {
    webpackConfig.resolve.alias = [
      ...prev,
      { name: 'react', alias: reactShim },
      { name: 'react-dom', alias: reactDomShim },
    ];
  } else {
    webpackConfig.resolve.alias = {
      ...((prev ?? {}) as Record<string, string | string[] | false>),
      react: reactShim,
      'react-dom': reactDomShim,
    };
  }

  const prevDedupe = webpackConfig.resolve.dedupe;
  webpackConfig.resolve.dedupe = Array.from(
    new Set([...(Array.isArray(prevDedupe) ? prevDedupe : []), 'react', 'react-dom'])
  );

  webpackConfig.plugins = webpackConfig.plugins ?? [];
  webpackConfig.plugins.push(
    new webpack.NormalModuleReplacementPlugin(/^react\/jsx-runtime$/, jsxRuntime),
    new webpack.NormalModuleReplacementPlugin(/^react\/jsx-dev-runtime$/, jsxDevRuntime)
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
