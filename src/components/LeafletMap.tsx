import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { LandmarkMenu } from './LandmarkMenu'

const TILE_SIZE = 256

export function LeafletMap() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const tileLayerRef = useRef<L.TileLayer | null>(null)
  const [currentLevel, setCurrentLevel] = useState(1)
  const [mapReady, setMapReady] = useState(false)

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
      preferCanvas: true,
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

    // 创建 tileLayer - 使用新的 {z}/{x}/{y} 结构
    const tileLayer = L.tileLayer('/tiles/{z}/{x}/{y}.webp', {
      tileSize: TILE_SIZE,
      minZoom: 0,
      maxZoom: 4,
      bounds: L.latLngBounds([0, 0], [8192, 8192]),
    }).addTo(map)

    tileLayerRef.current = tileLayer

    // 标记地图已就绪
    setMapReady(true)
    setCurrentLevel(1)

    // 缩放结束：更新层级显示
    map.on('zoomend', () => {
      if (!mapRef.current) return
      const currentZoom = mapRef.current.getZoom()
      const level = getLevelForZoom(currentZoom)
      setCurrentLevel(level)
    })

    return () => {
      map.remove()
    }
  }, [])

  // 切换层级
  function zoomToLevel(level: number) {
    if (!mapRef.current) return
    const targetZoom = level - 1
    mapRef.current.setZoom(targetZoom, { animate: true })
  }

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

      {/* 地标菜单 */}
      {mapReady && <LandmarkMenu map={mapRef.current} />}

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
          onClick={() => zoomToLevel(Math.min(currentLevel + 1, 5))}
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
          onClick={() => zoomToLevel(Math.max(currentLevel - 1, 1))}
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