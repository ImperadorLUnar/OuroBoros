// Style Dictionary v5 config: design-tokens/tokens.dtcg.json -> CSS variables, SCSS, ES module, JSON.
// Run (optional, needs Node >= 18):  cd integrations/style-dictionary && npm install --ignore-scripts && npm run build
// Output: design-tokens/dist/sd/{tokens.css,_tokens.scss,tokens.mjs,tokens.flat.json}
import StyleDictionary from 'style-dictionary';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = path.join(root, 'design-tokens/dist/sd') + '/';
const sd = new StyleDictionary({
  source: [path.join(root, 'design-tokens/tokens.dtcg.json')],
  usesDtcg: true,
  platforms: {
    css:  { transformGroup: 'css',  buildPath: out, files: [{ destination: 'tokens.css',  format: 'css/variables', options: { outputReferences: false, selector: ':root' }, filter: t => !t.path.includes('semantic') }, { destination: 'semantic-light.css', format: 'css/variables', options: { selector: ':root,[data-theme="light"]' }, filter: t => t.path[0] === 'semantic' && t.path[1] === 'light' }, { destination: 'semantic-dark.css', format: 'css/variables', options: { selector: '[data-theme="dark"]' }, filter: t => t.path[0] === 'semantic' && t.path[1] === 'dark' }] },
    scss: { transformGroup: 'scss', buildPath: out, files: [{ destination: '_tokens.scss', format: 'scss/variables', filter: t => !t.path.includes('semantic') }] },
    js:   { transformGroup: 'js',   buildPath: out, files: [{ destination: 'tokens.mjs', format: 'javascript/es6' }] },
    json: { transformGroup: 'js',   buildPath: out, files: [{ destination: 'tokens.flat.json', format: 'json/flat' }] }
  }
});
await sd.buildAllPlatforms();
