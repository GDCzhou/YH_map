import { useState } from 'react'

// 瓦片配置
const TILE_CONFIG = {
  baseUrl: '/tiles',
  xRange: [508, 509, 510, 511],
  yRange: [508, 509, 510, 511],
  tileSize: 256, // 默认瓦片尺寸，实际图片尺寸可能不同
}

interface MapProps {
  className?: string
}

export function Map({ className = '' }: MapProps) {
  const [loadedTiles, setLoadedTiles] = useState<Set<string>>(new Set())

  const handleTileLoad = (key: string) => {
    setLoadedTiles((prev) => new Set(prev).add(key))
  }

  // 计算地图总尺寸
  const mapWidth = TILE_CONFIG.xRange.length * TILE_CONFIG.tileSize
  const mapHeight = TILE_CONFIG.yRange.length * TILE_CONFIG.tileSize

  return (
    <div
      className={`relative overflow-hidden bg-gray-100 border border-gray-300 ${className}`}
      style={{
        width: mapWidth,
        height: mapHeight,
        maxWidth: '100%',
      }}
    >
      {/* 瓦片层 */}
      <div className="absolute inset-0 grid grid-cols-4 grid-rows-4">
        {TILE_CONFIG.xRange.map((x) =>
          TILE_CONFIG.yRange.map((y) => {
            const key = `${x}_${y}`
            const isLoaded = loadedTiles.has(key)

            return (
              <div
                key={key}
                className="relative overflow-hidden"
                style={{
                  width: TILE_CONFIG.tileSize,
                  height: TILE_CONFIG.tileSize,
                }}
              >
                {/* 加载占位 */}
                {!isLoaded && (
                  <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
                    <span className="text-gray-400 text-xs">{key}</span>
                  </div>
                )}

                <img
                  src={`${TILE_CONFIG.baseUrl}/${x}_${y}.webp`}
                  alt={`Tile ${x}_${y}`}
                  className={`w-full h-full object-cover transition-opacity duration-300 ${
                    isLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
                  onLoad={() => handleTileLoad(key)}
                  onError={(e) => {
                    console.error(`Failed to load tile: ${key}`)
                    const target = e.target as HTMLImageElement
                    target.style.display = 'none'
                  }}
                />
              </div>
            )
          })
        )}
      </div>

      {/* 坐标标注层 */}
      <div className="absolute inset-0 pointer-events-none">
        {/* X 轴坐标 */}
        <div className="absolute bottom-0 left-0 right-0 flex">
          {TILE_CONFIG.xRange.map((x) => (
            <div
              key={`x-${x}`}
              className="flex items-center justify-center text-xs text-red-600 bg-red-100/70 px-1"
              style={{ width: TILE_CONFIG.tileSize }}
            >
              X: {x}
            </div>
          ))}
        </div>

        {/* Y 轴坐标 */}
        <div className="absolute top-0 left-0 bottom-0 flex flex-col">
          {TILE_CONFIG.yRange.map((y) => (
            <div
              key={`y-${y}`}
              className="flex items-center justify-center text-xs text-blue-600 bg-blue-100/70 py-1"
              style={{ height: TILE_CONFIG.tileSize }}
            >
              Y: {y}
            </div>
          ))}
        </div>
      </div>

      {/* 信息栏 */}
      <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
        已加载: {loadedTiles.size} / 16
      </div>
    </div>
  )
}
