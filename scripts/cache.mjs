import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const rawBase = process.env.VITE_BASE || '/'
const base = rawBase.endsWith('/') ? rawBase : rawBase + '/'
const prefix = base.replace(/\/$/, '')

const relFiles = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter(d => d.isFile() && d.name !== 'sw.js')
  .map(d => d.parentPath.replaceAll('\\', '/').replace(/^dist/, '') + '/' + d.name)

const hash = createHash('sha256')
relFiles.forEach(f => hash.update(readFileSync('dist' + f)))

const files = relFiles.map(f => prefix + f)
writeFileSync(
  'dist/sw.js',
  'const base=' + JSON.stringify(base) +
    ',name="orbit-' + hash.digest('hex').slice(0, 12) +
    '",files=' + JSON.stringify(files) + ';' +
    readFileSync('scripts/worker.js', 'utf8')
)
