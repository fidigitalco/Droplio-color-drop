const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Keep the separate video-tooling clones out of the bundler's file crawl.
const escape = (p) => p.replace(/[/\\^$.*+?()[\]{}|]/g, '\\$&');
config.resolver.blockList = [
  ...[].concat(config.resolver.blockList || []),
  new RegExp(`^${escape(path.join(__dirname, 'remotion'))}[/\\\\].*`),
  new RegExp(`^${escape(path.join(__dirname, 'generative-media-skills'))}[/\\\\].*`),
];

module.exports = config;
