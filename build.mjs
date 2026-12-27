import { copyFile, cp, mkdir, readdir, rm } from 'node:fs/promises'
import { join } from 'node:path'

const root = process.cwd()
const distDir = join(root, 'dist')

await rm(distDir, { recursive: true, force: true })
await mkdir(distDir, { recursive: true })

const entries = await readdir(root)
const staticFiles = entries.filter((name) =>
  /^(?:index\.html|mark\.svg|[\w-]+\.(?:css|js))$/.test(name),
)

await Promise.all(
  staticFiles.map((file) => copyFile(join(root, file), join(distDir, file))),
)

const srcAssetsDir = join(root, 'src', 'assets')
try {
  await cp(srcAssetsDir, join(distDir, 'src', 'assets'), { recursive: true })
} catch {
  // src/assets is optional if not yet created
}

console.log(`Built static site to dist/ (${staticFiles.length} root files + local assets)`)
