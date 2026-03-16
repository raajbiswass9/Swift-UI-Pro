const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

config.resolver = config.resolver || {};
config.resolver.blockList = [
  /\.local[\\/]/,
  /node_modules[\\/].cache/,
];

module.exports = config;
