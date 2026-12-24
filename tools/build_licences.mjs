// Lists the open-source software inside the app, with each licence in full: src/data/licences.json.
//
//   npx expo export -p ios --source-maps --output-dir /tmp/ios
//   npx expo export -p android --source-maps --output-dir /tmp/android
//   node tools/build_licences.mjs NATIVE_DIR /tmp/ios /tmp/android
//
// The source maps say which packages really end up in the app. NATIVE_DIR holds the licences of the libraries that
// React Native brings along outside npm, one file each, named after the library (download them from their projects).
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [nativeDir, ...exportsDirs] = process.argv.slice(2);
const folders = new Set();
for (const dir of exportsDirs) {
  for (const file of readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.map'))) {
    for (const source of JSON.parse(readFileSync(join(dir, file), 'utf8')).sources) {
      const match = /^.*node_modules\/(?:@[^/]+\/)?[^/]+/.exec(source);
      if (match) folders.add(match[0].replace(/^.*?(?=node_modules\/)/, ''));
    }
  }
}

const found = new Map(); // name -> { licence, text }
const missing = [];
for (const folder of [...folders].sort()) {
  const pkg = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'));
  const file = readdirSync(folder).find((f) => /^(licen[cs]e|copying)/i.test(f));
  // Some packages leave the file out. Their project's main package has it, or NATIVE_DIR does.
  const path = [file && join(folder, file), join(nativeDir, pkg.name), pkg.name.startsWith('@react-native/') && 'node_modules/react-native/LICENSE', /github\.com\/expo\/expo/.test(JSON.stringify(pkg.repository)) && 'node_modules/expo/LICENSE'].find((f) => f && existsSync(f));
  if (!path) missing.push(pkg.name);
  else found.set(pkg.name, { licence: String(pkg.license), text: readFileSync(path, 'utf8') });
  if (existsSync(join(folder, 'LICENSE_FONT'))) {
    found.set(pkg.name, { ...found.get(pkg.name), licence: 'MIT' });
    found.set(`${pkg.name.split('/')[1].replace(/(^|-)(.)/g, (_, dash, c) => (dash && ' ') + c.toUpperCase())} (lettering)`, { licence: 'OFL-1.1', text: readFileSync(join(folder, 'LICENSE_FONT'), 'utf8') });
  }
}
const NATIVE = { Boost: 'BSL-1.0', Folly: 'Apache-2.0', glog: 'BSD-3-Clause', fmt: 'MIT', fast_float: 'MIT', 'double-conversion': 'BSD-3-Clause', SocketRocket: 'BSD-3-Clause', Hermes: 'MIT' };
for (const [name, licence] of Object.entries(NATIVE)) {
  if (!existsSync(join(nativeDir, name))) throw new Error(`no licence file for ${name}`);
  found.set(name, { licence, text: readFileSync(join(nativeDir, name), 'utf8') });
}

// Packages from one project share a licence word for word, so each text appears once.
if (missing.length) throw new Error(`no licence text for ${missing.join(', ')}: add it to ${nativeDir}`);
const byText = new Map();
for (const [name, { licence, text }] of found) {
  const body = text.replace(/\r/g, '').trim();
  const key = body.replace(/\s+/g, ' ');
  if (!byText.has(key)) byText.set(key, { names: [], licence, text: body });
  byText.get(key).names.push(name);
}
const list = [...byText.values()].map((x) => ({ ...x, names: x.names.sort((a, b) => a.localeCompare(b)) })).sort((a, b) => b.names.length - a.names.length || a.names[0].localeCompare(b.names[0]));
writeFileSync('src/data/licences.json', JSON.stringify(list));
console.log(found.size, 'packages,', list.length, 'licence texts');
