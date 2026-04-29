import { useEffect, useRef } from 'react'
import L from 'leaflet'

const TILE_CONFIG = {
  baseUrl: '/tiles',
  xRange: [508, 509, 510, 511],
  yRange: [508, 509, 510, 511],
  tileSize: 256,
}

export function LeafletMap() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // 修改 CRS.Simple 的 transformation，让坐标原点在左上角
    // 默认是 y = -lat，需要改成 y = lat
    ;(L.CRS.Simple as L.CRS & { transformation: L.Transformation }).transformation = new L.Transformation(1, 0, 1, 0)

    // 使用 Canvas 渲染器
    const canvasRenderer = L.canvas({ padding: 0 })

    const map = L.map(containerRef.current, {
      crs: L.CRS.Simple,
      center: [0, 0],
      zoom: 0,
      minZoom: -1,
      maxZoom: 2,
      renderer: canvasRenderer, // 使用 Canvas 渲染
    })

    const width = TILE_CONFIG.xRange.length * TILE_CONFIG.tileSize
    const height = TILE_CONFIG.yRange.length * TILE_CONFIG.tileSize

    // 添加瓦片
    TILE_CONFIG.yRange.forEach((y, rowIndex) => {
      TILE_CONFIG.xRange.forEach((x, colIndex) => {
        const url = `${TILE_CONFIG.baseUrl}/${x}_${y}.webp`

        const bounds: L.LatLngBoundsExpression = [
          [rowIndex * TILE_CONFIG.tileSize, colIndex * TILE_CONFIG.tileSize],
          [(rowIndex + 1) * TILE_CONFIG.tileSize, (colIndex + 1) * TILE_CONFIG.tileSize]
        ]

        L.imageOverlay(url, bounds).addTo(map)
      })
    })

    // 设置视图显示整个区域
    map.fitBounds([[0, 0], [height, width]])

    // 修复 Leaflet 图标
    // @ts-expect-error Leaflet 类型问题
    delete L.Icon.Default.prototype._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    })

    return () => { map.remove() }
  }, [])

  return (
    <div ref={containerRef} style={{ height: '600px', width: '100%', backgroundColor: '#333' }} />
  )
}
