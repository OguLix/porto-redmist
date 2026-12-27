import { createServer } from 'node:http'
import { access, readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.woff2': 'font/woff2',
}

const allowedFilePattern =
  /^(?:index\.html|mark\.svg|[\w-]+\.(?:css|js)|(?:src\/)?assets\/(?:images|audio)\/[\w.-]+\.(?:jpg|jpeg|png|webp|svg|mp3|wav)|fonts\/[\w-]+\.woff2)$/

const rootDir = process.cwd()
const distDir = join(rootDir, 'dist')

async function resolveBaseDir() {
  if (process.env.NODE_ENV === 'production') {
    try {
      await access(join(distDir, 'index.html'))
      return distDir
    } catch {
      return rootDir
    }
  }
  return rootDir
}

const baseDir = await resolveBaseDir()
const port = Number(process.env.PORT || 3000)
const host = '0.0.0.0'

const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' })
    res.end()
    return
  }

  let pathname = '/'
  try {
    pathname = new URL(req.url || '/', 'http://localhost').pathname
  } catch {
    res.writeHead(400)
    res.end()
    return
  }

  const file = pathname === '/' ? 'index.html' : pathname.slice(1)
  if (file.includes('..') || !allowedFilePattern.test(file)) {
    res.writeHead(404)
    res.end()
    return
  }

  try {
    const data = await readFile(join(baseDir, file))
    const ext = extname(file).toLowerCase()
    const isCodeAsset = ext === '.html' || ext === '.css' || ext === '.js'
    res.writeHead(200, {
      'Content-Type': contentTypes[ext] || 'application/octet-stream',
      'Content-Length': data.byteLength,
      'Cache-Control': isCodeAsset ? 'no-cache, must-revalidate' : 'public, max-age=3600',
    })
    if (req.method === 'HEAD') {
      res.end()
    } else {
      res.end(data)
    }
  } catch {
    res.writeHead(404)
    res.end()
  }
})

server.listen(port, host, () => {
  console.log(`Server listening on http://${host}:${port}/`)
})
