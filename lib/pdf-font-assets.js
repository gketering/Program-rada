/* eslint-disable @typescript-eslint/no-require-imports */
const path = require('node:path');

function getPdfFontFileCandidates(weight, style) {
  const normalizedWeight = String(weight ?? '400');
  const normalizedStyle = String(style ?? 'normal');

  return [
    `roboto-latin-${normalizedWeight}-${normalizedStyle}.woff`,
    `roboto-latin-ext-${normalizedWeight}-${normalizedStyle}.woff`,
  ];
}

function resolvePdfFontPath({ cwd = process.cwd(), weight = '400', style = 'normal' } = {}) {
  const candidates = getPdfFontFileCandidates(weight, style);

  return candidates.map((fileName) => path.join(cwd, 'node_modules', '@fontsource', 'roboto', 'files', fileName));
}

module.exports = {
  getPdfFontFileCandidates,
  resolvePdfFontPath,
};
