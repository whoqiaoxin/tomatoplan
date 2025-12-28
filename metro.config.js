// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// 修复 Windows 路径问题
config.resolver = {
  ...config.resolver,
  unstable_enablePackageExports: true,
};

module.exports = config;

