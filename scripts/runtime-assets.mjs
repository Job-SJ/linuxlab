import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { copyFile, mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { loadEnv } from 'vite'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const pkg = require('unkernel/package.json')
const sdk = dirname(require.resolve('unkernel/package.json'))
const output = 'public/runtime'
const release = `https://github.com/pithings/unkernel/releases/download/v${pkg.version}`
const images = {
  debian: '3287d779063081d036e1e616ef0b41c601736ad46ad778ad048644a26eaa7450',
  alpine: '22e7226a1025ae2bdac7bc82c3508f037c20f73056fe0c8e8b1ae8c0a93b4095',
}

async function digest(file) {
  const sha = createHash('sha256')
  for await (const chunk of createReadStream(file)) sha.update(chunk)
  return sha.digest('hex')
}

await mkdir(output, { recursive: true })
for (const name of ['LICENSE', 'LICENSE-MIT', 'THIRD-PARTY.md']) {
  await copyFile(join(sdk, name), join(output, name))
}
const lock = require('../package-lock.json')
const notices = ['# LinuxLab third-party notices', await readFile('LICENSE', 'utf8')]
for (const [directory, entry] of Object.entries(lock.packages)) {
  if (!directory || (entry.dev && directory !== 'node_modules/tailwindcss')) continue
  const licenseFiles = (await readdir(directory)).filter((file) => /^(license|licence|notice|copying)([.-].*)?$/i.test(file))
  notices.push(`## ${directory.replace(/^node_modules\//, '')} ${entry.version} (${entry.license || 'see license'})`)
  for (const file of licenseFiles) notices.push(await readFile(join(directory, file), 'utf8'))
}
await writeFile(join(output, 'THIRD-PARTY-APP.txt'), notices.join('\n\n'))

const env = loadEnv('production', process.cwd(), 'VITE_')
const distro = process.argv[2] || env.VITE_LINUX_DISTRO || 'debian'
if (!Object.hasOwn(images, distro)) throw new Error(`Unknown distro: ${distro}`)
const file = join(output, `${distro}.erofs`)
const existing = await digest(file).catch((error) => {
  if (error.code !== 'ENOENT') throw error
})
if (existing !== images[distro]) {
  const staged = `${file}.${process.pid}.tmp`
  try {
    const response = await fetch(`${release}/${distro}.erofs`, { signal: AbortSignal.timeout(180_000) })
    if (!response.ok || !response.body) throw new Error(`Distro download failed: HTTP ${response.status}`)
    await pipeline(Readable.fromWeb(response.body), createWriteStream(staged))
    if (await digest(staged) !== images[distro]) throw new Error('Distro checksum mismatch')
    await rename(staged, file)
  } finally {
    await rm(staged, { force: true })
  }
}
console.log(`Unkernel ${pkg.version} and ${distro} are ready in ${output}.`)
