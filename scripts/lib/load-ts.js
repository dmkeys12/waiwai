/**
 * Lets a Node script require the app's TypeScript directly (e.g. require('@/content')), the way the
 * app's bundler does: .ts files are compiled on the fly and '@/' points at src/.
 * Only plain TypeScript works this way (no React Native or Expo modules).
 */
/* global __dirname */
const fs = require('fs');
const Module = require('module');
const path = require('path');
const ts = require('typescript');

const SRC = path.join(__dirname, '..', '..', 'src');

require.extensions['.ts'] = (mod, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
    fileName: filename,
  });
  mod._compile(outputText, filename);
};
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request.startsWith('@/')) request = path.join(SRC, request.slice(2));
  return resolve.call(this, request, ...rest);
};

module.exports = { SRC };
