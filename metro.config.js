const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Treat the bundled Hanzi Writer stroke data as a binary asset (lazily fetched
// on demand) instead of a JS/JSON source module (which would eagerly parse
// all ~4.2MB into memory on every app start, even for users who never open
// stroke practice). See lib/strokes.ts.
config.resolver.assetExts.push('dat');

module.exports = config;
