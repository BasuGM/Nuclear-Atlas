import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const root = resolve('out')
const port = Number(process.env.NUCLEARATLAS_PORT ?? 4175)
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon' }
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost')
    const pathname = decodeURIComponent(url.pathname)
    if (basePath && pathname !== basePath && !pathname.startsWith(`${basePath}/`)) {
      response.writeHead(404).end('NuclearAtlas page or asset unavailable.')
      return
    }
    const path = pathname.slice(basePath.length)
    let file = resolve(root, '.' + path)
    if (file !== root && !file.startsWith(root + sep)) {
      response.writeHead(403).end()
      return
    }
    if ((await stat(file)).isDirectory()) {
      if (!path.endsWith('/')) {
        response.writeHead(308, { Location: `${url.pathname}/${url.search}` }).end()
        return
      }
      file = resolve(file, 'index.html')
    }
    const { size } = await stat(file)
    response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream', 'Content-Length': size })
    if (request.method === 'HEAD') response.end()
    else createReadStream(file).pipe(response)
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain' }).end('NuclearAtlas page or asset unavailable.')
  }
})
server.listen(port, '127.0.0.1', () => console.log(`NuclearAtlas static export at http://127.0.0.1:${port}${basePath}/`))
