import type { Landmark } from '@/api/landmarks'

export interface LandmarkFeature {
  type: 'Feature'
  geometry: {
    type: 'Point'
    coordinates: [number, number]
  }
  properties: {
    id: number
    name: string
    icon: number
    landmarkCatalogId: number
    landmarkCatalogName: string
    iconUrl: string
    iconSelectedUrl: string
    fullName: string
    regionType: number
    isPositionChanged: boolean
    isToolTip: boolean
    index: number
    zoomShowTextRange: number[]
  }
}

export interface MarkerGeoJson {
  type: 'FeatureCollection'
  features: LandmarkFeature[]
}

/**
 * 将 landmarks 转换为 Mapbox GeoJSON 格式
 */
export function getMarkerGeoJsonWithLandmarks(
  landmarks: Landmark[],
  options?: {
    showToolTip?: boolean
    filterByRegionType?: number | null
    mapTileZoomMin?: number
    mapTileZoomMax?: number
  }
): MarkerGeoJson {
  const {
    showToolTip = true,
    filterByRegionType = null,
    mapTileZoomMin = 8,
    mapTileZoomMax = 13
  } = options || {}

  const features: LandmarkFeature[] = []

  landmarks?.forEach((landmark, index) => {
    // 过滤区域类型的标记（regionType == 1 是区域，不作为点标记）
    if (filterByRegionType !== null && landmark.regionType !== filterByRegionType) {
      return
    }

    if (landmark.regionType === 1) {
      // 区域类型不作为点标记处理
      return
    }

    // 计算显示名称的 zoom 范围
    const zoomRange: number[] = []
    for (let z = mapTileZoomMin; z <= mapTileZoomMax; z++) {
      if (z > mapTileZoomMax - 6) {
        zoomRange.push(z)
      }
    }

    const feature: LandmarkFeature = {
      type: 'Feature',
      properties: {
        id: landmark.id,
        name: landmark.name,
        icon: landmark.landmarkCatalogId,
        landmarkCatalogId: landmark.landmarkCatalogId,
        landmarkCatalogName: landmark.landmarkCatalogName,
        iconUrl: landmark.iconUrl,
        iconSelectedUrl: landmark.iconSelectedUrl,
        fullName: landmark.fullName,
        regionType: landmark.regionType || 0,
        isPositionChanged: landmark.isPositionChanged || false,
        isToolTip: showToolTip,
        index: index,
        zoomShowTextRange: zoomRange
      },
      geometry: {
        type: 'Point',
        coordinates: [landmark.x, landmark.y]
      }
    }

    features.push(feature)
  })

  return {
    type: 'FeatureCollection',
    features
  }
}
