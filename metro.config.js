const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

config.resolver = config.resolver || {};
config.resolver.blockList = [
  /\.local[\\/]state[\\/]/,
  /\.local[\\/]secondary_skills[\\/]\.tmp/,
  /node_modules[\\/].cache/,
];

module.exports = config;
