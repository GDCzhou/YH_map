import * as fs from 'fs'
import * as path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const SCRIPT_DIR = __dirname

// 瓦片目录（public/tiles/）
const TILES_DIR = path.join(SCRIPT_DIR, '..', '..', 'public', 'tiles')

// 旧结构配置：folder -> { level, fileCoord }
const OLD_CONFIG: Record<string, { level: number; fileCoord: number }> = {
  '9': { level: 1, fileCoord: 254 },
  '10': { level: 2, fileCoord: 508 },
  '11': { level: 3, fileCoord: 1016 },
  '12': { level: 4, fileCoord: 2032 },
  '13': { level: 5, fileCoord: 4064 },
}

interface MoveResult {
  folder: string
  filename: string
  success: boolean
}

async function moveTile(
  oldPath: string,
  newPath: string
): Promise<MoveResult> {
  const filename = path.basename(oldPath)
  const folder = path.basename(path.dirname(oldPath))

  try {
    // 确保目标文件夹存在
    const newDir = path.dirname(newPath)
    if (!fs.existsSync(newDir)) {
      fs.mkdirSync(newDir, { recursive: true })
    }

    // 移动文件
    fs.copyFileSync(oldPath, newPath)
    console.log(`Moved: ${folder}/${filename} -> ${path.basename(newDir)}/${filename}`)
    return { folder, filename, success: true }
  } catch (err) {
    console.error(`Failed: ${folder}/${filename} - ${(err as Error).message}`)
    return { folder, filename, success: false }
  }
}

async function main(): Promise<void> {
  if (!fs.existsSync(TILES_DIR)) {
    console.error(`Error: ${TILES_DIR} not found`)
    process.exit(1)
  }

  console.log('Restructuring tiles from old format to tileLayer format...\n')

  let successCount = 0
  let failCount = 0

  // 遍历旧文件夹 (9, 10, 11, 12, 13)
  for (const [folder, config] of Object.entries(OLD_CONFIG)) {
    const oldFolderPath = path.join(TILES_DIR, folder)

    if (!fs.existsSync(oldFolderPath)) {
      console.log(`Skipping folder ${folder} (not found)`)
      continue
    }

    const { level, fileCoord } = config
    const files = fs.readdirSync(oldFolderPath).filter((f) => f.endsWith('.webp'))

    console.log(`Processing folder ${folder} (level ${level}, fileCoord ${fileCoord}): ${files.length} files`)

    for (const file of files) {
      // 解析旧文件名 (e.g., "254_254.webp")
      const coordStr = file.replace('.webp', '')
      const [oldX, oldY] = coordStr.split('_').map(Number)

      // 计算新坐标
      const newX = oldX - fileCoord
      const newY = oldY - fileCoord

      // 旧路径: /tiles/{folder}/{x}_{y}.webp
      const oldPath = path.join(oldFolderPath, file)

      // 新路径: /tiles/{level}/{x}/{y}.webp
      const newPath = path.join(TILES_DIR, String(level), String(newX), `${newY}.webp`)

      const result = await moveTile(oldPath, newPath)
      if (result.success) {
        successCount++
      } else {
        failCount++
      }
    }
  }

  console.log(`\nRestructure complete! Success: ${successCount}, Failed: ${failCount}`)
  console.log('\nYou can now:')
  console.log('1. Run `npm run dev` to test the new tileLayer')
  console.log('2. Delete old folders: rm -rf public/tiles/9 public/tiles/10 public/tiles/11 public/tiles/12 public/tiles/13')
}

main().catch(console.error)
