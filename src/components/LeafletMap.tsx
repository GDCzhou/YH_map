import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'

// 瓦片层级配置：level -> { folder, 文件名中的坐标起始值 }
const LEVEL_CONFIG = {
  1: { folder: '9', fileCoord: 254 },
  2: { folder: '10', fileCoord: 508 },
  3: { folder: '11', fileCoord: 1016 },
  4: { folder: '12', fileCoord: 2032 },
  5: { folder: '13', fileCoord: 4064 },
}

const TILE_SIZE = 256

export function LeafletMap() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const overlaysRef = useRef<L.ImageOverlay[]>([])
  const [currentLevel, setCurrentLevel] = useState(1)

  // 加载指定层级的瓦片
  function loadLevelTiles(map: L.Map, level: number) {
    // 1. 获取该层级的配置（文件夹名、起始坐标）
    const config = LEVEL_CONFIG[level as keyof typeof LEVEL_CONFIG]
    if (!config) return

    const { folder, fileCoord } = config
    // 2. 计算该层级的瓦片数量
    //    level 1: 2^1 = 2 (2x2=4张), level 2: 2^2 = 4 (4x4=16张), 以此类推
    const tilesPerAxis = Math.pow(2, level)
    // 3. 计算该层级的像素尺寸
    const levelSize = tilesPerAxis * TILE_SIZE

    // 4. 清除旧瓦片
    overlaysRef.current.forEach(overlay => overlay.remove())
    overlaysRef.current = []

    // 5. 加载所有瓦片
    for (let row = 0; row < tilesPerAxis; row++) {
      for (let col = 0; col < tilesPerAxis; col++) {
        // 文件名坐标 = 起始坐标 + 当前索引
        const x = fileCoord + col
        const y = fileCoord + row
        const url = `/tiles/${folder}/${x}_${y}.webp`

        // 计算瓦片在地图上的像素区域（原点左上角）
        // Leaflet CRS.Simple 的 [lat, lng] 对应 [y, x]，所以顺序是 [row, col]
        const southWest: L.LatLngExpression = [row * TILE_SIZE, col * TILE_SIZE]
        const northEast: L.LatLngExpression = [(row + 1) * TILE_SIZE, (col + 1) * TILE_SIZE]

        const overlay = L.imageOverlay(url, L.latLngBounds(southWest, northEast))
        overlay.addTo(map)
        overlaysRef.current.push(overlay)
      }
    }

    // 6. 更新 maxBounds 为当前层级的尺寸（禁用以允许自由拖动）
    // map.setMaxBounds(L.latLngBounds([0, 0], [levelSize, levelSize]))

    setCurrentLevel(level)
  }

  // 根据 Leaflet 缩放值确定应该显示的层级
  // zoom 0→level1, 1→level2, 2→level3, 3→level4, 4→level5
  function getLevelForZoom(zoom: number): number {
    return Math.max(1, Math.min(5, zoom + 1))
  }

  useEffect(() => {
    if (!containerRef.current) return

    // 修改 CRS.Simple 的 transformation，让坐标原点在左上角
    ; (L.CRS.Simple as L.CRS & { transformation: L.Transformation }).transformation = new L.Transformation(1, 0, 1, 0)

    const map = L.map(containerRef.current, {
      crs: L.CRS.Simple,
      center: [256, 256],  // level 1 的瓦片区域中心 (512/2, 512/2)
      zoom: 0,
      minZoom: 0,
      maxZoom: 4,
      maxBoundsViscosity: 0.9,
      zoomControl: false,
      dragging: true,
      doubleClickZoom: true,
      scrollWheelZoom: true,
      wheelPxPerZoomLevel: 80,
      zoomDelta: 1,
      zoomSnap: 1,
      boxZoom: false,
      keyboard: false,
      attributionControl: false,
    })

    mapRef.current = map

    // 修复 Leaflet 图标
    if (L.Icon && L.Icon.Default) {
      // @ts-expect-error Leaflet 类型问题
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      })
    }

    // 初始加载层级 1（zoom=0 对应 level 1）
    loadLevelTiles(map, 1)

    // 缩放结束：检查是否需要切换层级
    let zoomTimeout: ReturnType<typeof setTimeout>

    map.on('zoomend', () => {
      if (!mapRef.current) return

      clearTimeout(zoomTimeout)
      zoomTimeout = setTimeout(() => {
        if (!mapRef.current) return

        const currentZoom = mapRef.current.getZoom()
        const targetLevel = getLevelForZoom(currentZoom)

        if (targetLevel !== currentLevel) {
          loadLevelTiles(mapRef.current, targetLevel)
        }
      }, 150)
    })

    return () => {
      map.remove()
    }
  }, [])

  return (
    <div style={{ position: 'relative', height: '100vh', width: '100vw' }}>
      <div ref={containerRef} style={{ height: '100%', width: '100%', backgroundColor: '#000' }} />

      {/* 当前层级显示 */}
      <div style={{
        position: 'absolute',
        left: '10px',
        top: '10px',
        padding: '8px 16px',
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderRadius: '4px',
        fontSize: '14px',
        fontWeight: 'bold',
        color: '#333',
        zIndex: 1000,
      }}>
        Level: {currentLevel}
      </div>

      {/* 自定义层级切换按钮 */}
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
          onClick={() => mapRef.current && loadLevelTiles(mapRef.current, Math.min(currentLevel + 1, 5))}
          disabled={currentLevel >= 5}
          style={{
            width: '32px',
            height: '32px',
            border: 'none',
            borderBottom: '1px solid #ccc',
            background: 'white',
            cursor: currentLevel >= 5 ? 'not-allowed' : 'pointer',
            fontSize: '18px',
            color: currentLevel >= 5 ? '#ccc' : '#333',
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
          onClick={() => mapRef.current && loadLevelTiles(mapRef.current, Math.max(currentLevel - 1, 1))}
          disabled={currentLevel <= 1}
          style={{
            width: '32px',
            height: '32px',
            border: 'none',
            background: 'white',
            cursor: currentLevel <= 1 ? 'not-allowed' : 'pointer',
            fontSize: '18px',
            color: currentLevel <= 1 ? '#ccc' : '#333',
          }}
        >
          −
        </button>
      </div>
    </div>
  )
}