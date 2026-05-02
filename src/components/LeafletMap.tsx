import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'

// 瓦片层级配置：level -> { folder, 文件名中的坐标起始值 }
const LEVEL_CONFIG = {
  0: { folder: '9', fileCoord: 254 },
  1: { folder: '10', fileCoord: 508 },
  2: { folder: '11', fileCoord: 1016 },
  3: { folder: '12', fileCoord: 2032 },
  4: { folder: '13', fileCoord: 4064 },
}

const TILE_SIZE = 256

export function LeafletMap() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const overlaysRef = useRef<L.ImageOverlay[]>([])
  const [currentLevel, setCurrentLevel] = useState(2)

  // 切换到指定层级（按钮点击时调用）
  function switchLevel(level: number) {
    if (!mapRef.current || level < 0 || level > 4) return

    setCurrentLevel(level)

    const config = LEVEL_CONFIG[level as keyof typeof LEVEL_CONFIG]
    if (!config) return

    const { folder, fileCoord } = config
    const tilesPerAxis = Math.pow(2, level + 1)
    const totalSize = tilesPerAxis * TILE_SIZE

    // 清除旧瓦片
    overlaysRef.current.forEach(overlay => overlay.remove())
    overlaysRef.current = []

    // 加载该层级所有瓦片
    for (let row = 0; row < tilesPerAxis; row++) {
      for (let col = 0; col < tilesPerAxis; col++) {
        const x = fileCoord + col
        const y = fileCoord + row
        const url = `/tiles/${folder}/${x}_${y}.webp`

        const southWest: L.LatLngExpression = [row * TILE_SIZE, col * TILE_SIZE]
        const northEast: L.LatLngExpression = [(row + 1) * TILE_SIZE, (col + 1) * TILE_SIZE]

        const overlay = L.imageOverlay(url, L.latLngBounds(southWest, northEast))
        overlay.addTo(mapRef.current)
        overlaysRef.current.push(overlay)
      }
    }

    // 调整视图显示整个层级
    mapRef.current.setView([totalSize / 2, totalSize / 2], 0)
  }

  useEffect(() => {
    if (!containerRef.current) return

    // 修改 CRS.Simple 的 transformation，让坐标原点在左上角
    ;(L.CRS.Simple as L.CRS & { transformation: L.Transformation }).transformation = new L.Transformation(1, 0, 1, 0)

    const map = L.map(containerRef.current, {
      crs: L.CRS.Simple,
      center: [0, 0],
      zoom: 0,
      minZoom: 0,
      maxZoom: 4,
      zoomControl: false,
      dragging: true,
      doubleClickZoom: true,
      scrollWheelZoom: true,
      boxZoom: false,
      keyboard: false,
    })

    mapRef.current = map

    // 修复 Leaflet 图标（如果使用默认图标）
    if (L.Icon && L.Icon.Default) {
      // @ts-expect-error Leaflet 类型问题
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })
    }

    // 初始加载层级 2
    switchLevel(2)

    return () => {
      map.remove()
    }
  }, [])

  return (
    <div style={{ position: 'relative', height: '100vh', width: '100vw' }}>
      <div ref={containerRef} style={{ height: '100%', width: '100%', backgroundColor: '#333' }} />

      {/* 自定义层级切换控件 */}
      <div style={{
        position: 'absolute',
        right: '10px',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'white',
        borderRadius: '4px',
        boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
      }}>
        <button
          onClick={() => switchLevel(Math.min(currentLevel + 1, 4))}
          disabled={currentLevel >= 4}
          style={{
            width: '32px',
            height: '32px',
            border: 'none',
            borderBottom: '1px solid #ccc',
            background: 'white',
            cursor: currentLevel >= 4 ? 'not-allowed' : 'pointer',
            fontSize: '18px',
            color: currentLevel >= 4 ? '#ccc' : '#333',
          }}
        >
          +
        </button>
        <div style={{
          padding: '8px 12px',
          textAlign: 'center',
          fontSize: '14px',
          fontWeight: 'bold',
          color: '#333',
          borderBottom: '1px solid #ccc',
        }}>
          {currentLevel}
        </div>
        <button
          onClick={() => switchLevel(Math.max(currentLevel - 1, 0))}
          disabled={currentLevel <= 0}
          style={{
            width: '32px',
            height: '32px',
            border: 'none',
            background: 'white',
            cursor: currentLevel <= 0 ? 'not-allowed' : 'pointer',
            fontSize: '18px',
            color: currentLevel <= 0 ? '#ccc' : '#333',
          }}
        >
          −
        </button>
      </div>
    </div>
  )
}