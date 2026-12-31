import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const file = path => fileURLToPath(new URL('../' + path, import.meta.url))
const read = path => readFileSync(file(path), 'utf8').replaceAll('\r\n', '\n')
const target = 'examples/federal-explorer.html'

// Inline a fixed, reviewable subset of the same modules used by the npm build.
// The output works on file:// without network requests or a runtime compiler.
export function renderExplorer() {
  const modules = ['money', 'tables', 'income'].map(name => {
    const { outputText } = ts.transpileModule(read('src/' + name + '.ts'), {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS,
        newLine: ts.NewLineKind.LineFeed, strict: true }
    })
    return 'modules["./' + name + '.js"] = {};\n' +
      '(function(exports, require) {\n' + outputText +
      '})(modules["./' + name + '.js"], load);'
  })
  const code = [
    '(() => {', '"use strict";', 'const modules = Object.create(null);',
    'function load(name) { if (!modules[name]) throw Error(name); return modules[name]; }',
    ...modules, 'const { compareFederal } = load("./income.js");',
    read('scripts/explorer.js'), '})();'
  ].join('\n')
  if (/<\/script/i.test(code)) throw new Error('Unexpected script terminator')
  return read('scripts/explorer.template.html').replace('/* ENGINE */', () => code)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(file(target), renderExplorer())
