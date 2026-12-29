import { parseFile } from 'music-metadata'
import { readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const musicDir = path.join(here, '..', '..', 'static', 'music')

const files = readdirSync(musicDir).filter((name) => name.endsWith('.mp3'))

for (let file of files) {
    const meta = await parseFile(path.join(musicDir, file))
    console.log(`===== ${file} =====`)
    console.log(meta.common)
}
