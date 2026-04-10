const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, '../..');
const mobileNodeModules = path.resolve(projectRoot, 'node_modules');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [monorepoRoot];

config.resolver.nodeModulesPaths = [
  mobileNodeModules,
  path.resolve(monorepoRoot, 'node_modules'),
];

// Pre-resolve the canonical react paths at config load time, using projectRoot
// as the resolution base so Node's exports-field handling picks up react@19
// from apps/mobile/node_modules correctly.
const reactAliases = {};
for (const mod of ['react', 'react/jsx-runtime', 'react/jsx-dev-runtime']) {
  reactAliases[mod] = require.resolve(mod, { paths: [projectRoot] });
}

const expoResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (reactAliases[moduleName]) {
    return { filePath: reactAliases[moduleName], type: 'sourceFile' };
  }
  if (moduleName === 'react' || moduleName.startsWith('react/')) {
    const filePath = require.resolve(moduleName, { paths: [projectRoot] });
    return { filePath, type: 'sourceFile' };
  }
  if (expoResolveRequest) {
    return expoResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;


