// Inline the local Vite entry and styles. Blob workers and embedded fonts make
// the same production build playable from disk without an HTTP server.
import { readFile, writeFile } from 'node:fs/promises'
let html = await readFile('dist/index.html', 'utf8')
const js = html.match(/<script[^>]+src="([^"]+)"[^>]*><\/script>/)
const css = html.match(/<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/)
if (!js || !css) throw Error('Missing Vite entry')
const asset = (path) => readFile('dist/' + path, 'utf8')
const script = await asset(js[1])
const style = await asset(css[1])
html = html
  .replace(css[0], () => '<style>' + style + '</style>')
  .replace(
    js[0],
    () => '<script type="module">' + script.replaceAll('</script', '<\\/script') + '</script>',
  )

// Preserve licence notices in both outputs, even when opened offline.
const packages = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  '@fontsource/cinzel',
  '@fontsource/source-sans-3',
]
const notices = await Promise.all(
  packages.map(async (pkg) => pkg + '\n' + (await readFile('node_modules/' + pkg + '/LICENSE', 'utf8'))),
)
const text = notices.join('\n\n')
await writeFile('dist/THIRD-PARTY.txt', text)
await writeFile(
  'dist/A-World-Unwritten.html',
  html.replace(
    '</body>',
    () =>
      '<template id="third-party-notices">' +
      text.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
      '</template></body>',
  ),
)
