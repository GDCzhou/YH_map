import axios from 'axios'
import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const SCRIPT_DIR = __dirname

// 图标输出目录（public/icons/）
const OUTPUT_DIR = path.join(SCRIPT_DIR, '..', '..', 'public', 'icons')

interface IconDownload {
  name: string
  catalog: string
  url: string
  filename: string
}

async function downloadIcon(icon: IconDownload): Promise<boolean> {
  const filepath = path.join(OUTPUT_DIR, icon.filename)

  // 跳过已存在的文件
  if (fs.existsSync(filepath)) {
    console.log(`Skipping (exists): ${icon.filename}`)
    return true
  }

  try {
    const response = await axios({
      url: icon.url,
      method: 'GET',
      responseType: 'stream',
    })

    const writer = fs.createWriteStream(filepath)
    response.data.pipe(writer)

    return await new Promise<boolean>((resolve) => {
      writer.on('finish', () => {
        console.log(`Downloaded: ${icon.filename}`)
        resolve(true)
      })
      writer.on('error', () => {
        fs.unlink(filepath, () => { })
        resolve(false)
      })
    })
  } catch (err) {
    console.error(`Failed: ${icon.filename} - ${(err as Error).message}`)
    return false
  }
}

async function main(): Promise<void> {
  // 读取地标数据
  const dataPath = path.join(SCRIPT_DIR, '..', 'data', 'getLandmarkList.json')
  if (!fs.existsSync(dataPath)) {
    console.error(`Error: ${dataPath} not found`)
    process.exit(1)
  }

  const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'))

  // 提取唯一图标
  const iconsMap = new Map<string, IconDownload>()
  for (const lm of data.landmarks) {
    const url = lm.iconUrl
    if (!iconsMap.has(url)) {
      // 从 URL 提取文件名
      const urlObj = new URL(url)
      const urlFilename = urlObj.pathname.split('/').pop() || 'icon.png'

      iconsMap.set(url, {
        name: lm.name,
        catalog: lm.landmarkCatalogName,
        url: url,
        filename: urlFilename,
      })
    }
  }

  const icons = Array.from(iconsMap.values())
  console.log(`Found ${icons.length} unique icons to download\n`)

  // 确保输出目录存在
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true })
  }

  // 并发下载（限制为 3 个）
  const CONCURRENCY = 3
  let successCount = 0
  let failCount = 0

  for (let i = 0; i < icons.length; i += CONCURRENCY) {
    const batch = icons.slice(i, i + CONCURRENCY)
    const results = await Promise.all(batch.map((icon) => downloadIcon(icon)))
    successCount += results.filter((r) => r).length
    failCount += results.filter((r) => !r).length
  }

  console.log(`\nDownload complete! Success: ${successCount}, Failed: ${failCount}`)
}

main().catch(console.error)
