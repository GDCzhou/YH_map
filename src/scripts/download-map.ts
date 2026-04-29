import axios from 'axios'
import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

// 获取当前脚本的目录路径
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const SCRIPT_DIR = __dirname

// map.md 文件路径（位于项目根目录）
const MAP_FILE = path.join(SCRIPT_DIR, '..', '..', 'map.md')

// 瓦片输出目录（public/tiles/）
const OUTPUT_DIR = path.join(SCRIPT_DIR, '..', '..', 'public', 'tiles')

// 每批并发下载的数量
const CONCURRENCY = 10

// 下载结果接口
interface DownloadResult {
  folder: string    // 文件夹名（如 "11"）
  filename: string   // 文件名（如 "1019_1019.webp"）
  success: boolean  // 是否下载成功
}

/**
 * 从 URL 中解析出文件夹名和文件名
 * 例如: https://example.com/11/1019_1019.webp -> folder="11", filename="1019_1019.webp"
 */
function parseUrl(url: string): { folder: string; filename: string } {
  const urlObj = new URL(url)
  const pathParts = urlObj.pathname.split('/').filter(Boolean)
  const filename = pathParts.pop() as string
  const folder = pathParts.pop() as string
  return { folder, filename }
}

/**
 * 下载单个文件
 * - 自动创建目标文件夹
 * - 跳过已存在的文件
 * - 返回下载结果
 */
async function downloadFile(url: string): Promise<DownloadResult> {
  const { folder, filename } = parseUrl(url)

  // 确保目标文件夹存在
  const targetDir = path.join(OUTPUT_DIR, folder)
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true })
  }

  const filepath = path.join(targetDir, filename)

  // 跳过已存在的文件
  if (fs.existsSync(filepath)) {
    console.log(`Skipping (exists): ${folder}/${filename}`)
    return { folder, filename, success: true }
  }

  try {
    // 下载文件到流
    const response = await axios({
      url,
      method: 'GET',
      responseType: 'stream',
    })

    // 将响应流写入文件
    const writer = fs.createWriteStream(filepath)
    response.data.pipe(writer)

    // 等待写入完成
    const success = await new Promise<boolean>((resolve) => {
      writer.on('finish', () => {
        console.log(`Downloaded: ${folder}/${filename}`)
        resolve(true)
      })
      writer.on('error', () => {
        // 下载失败时删除不完整的文件
        fs.unlink(filepath, () => { })
        resolve(false)
      })
    })

    return { folder, filename, success }
  } catch (err) {
    console.error(`Failed: ${folder}/${filename} - ${(err as Error).message}`)
    return { folder, filename, success: false }
  }
}

/**
 * 主函数
 * - 读取 map.md 中的 URL 列表
 * - 分批并发下载
 * - 统计成功/失败数量
 */
async function main(): Promise<void> {
  // 确保输出目录存在
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true })
  }

  // 检查 map.md 是否存在
  if (!fs.existsSync(MAP_FILE)) {
    console.error(`Error: ${MAP_FILE} not found`)
    process.exit(1)
  }

  // 从 map.md 读取所有 URL（跳过空行和注释）
  const content = fs.readFileSync(MAP_FILE, 'utf-8')
  const urls = content
    .split('\n')
    .map((line: string) => line.trim())
    .filter((line: string) => line && !line.startsWith('#'))

  console.log(`Found ${urls.length} tiles to download (concurrency: ${CONCURRENCY})\n`)

  let successCount = 0
  let failCount = 0

  // 分批下载，每批 CONCURRENCY 个并发
  // 例如: urls.length=100, CONCURRENCY=10，则分 10 批
  for (let i = 0; i < urls.length; i += CONCURRENCY) {
    // 取出当前批次的 URL
    const batch = urls.slice(i, i + CONCURRENCY)
    // 并发下载当前批次
    const results = await Promise.all(batch.map((url) => downloadFile(url)))
    // 统计成功/失败数量
    successCount += results.filter((r) => r.success).length
    failCount += results.filter((r) => !r.success).length
  }

  console.log(`\nDownload complete! Success: ${successCount}, Failed: ${failCount}`)
}

main().catch(console.error)