import mapboxgl from "mapbox-gl";
import type { GeoJSONSource } from 'mapbox-gl';
import type { Landmark, LandmarkDetailResponse } from '@/api/landmarks';
import { getLocalIconPath, fetchLandmarkDetail, fetchLandmarkComments } from '@/api/landmarks';

interface LandmarkProperties {
  id: number;
  name: string;
  icon: number;
  landmarkCatalogId: number;
  landmarkCatalogName: string;
  iconUrl: string;
  iconSelectedUrl: string;
  fullName: string;
  regionType: number;
  isPositionChanged: boolean;
  isToolTip: boolean;
  index: number;
  zoomShowTextRange: number[];
}

interface LandmarkFeature {
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties: LandmarkProperties;
}

interface LandmarkGeoJson {
  type: 'FeatureCollection';
  features: LandmarkFeature[];
}


const TILESIZE = 256;
const ZOOMCONFIG = {
  minZoom: 8,
  maxZoom: 13,
  zoom: 8
}
const TIELS_PATH = 'tiles/{z}/{x}_{y}.webp'

type EventCallback<T = unknown> = (data: T) => void;

class EventBus {
  private events: Map<string, EventCallback[]> = new Map();

  on<T = unknown>(event: string, callback: EventCallback<T>) {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }
    this.events.get(event)!.push(callback as EventCallback);
  }

  off<T = unknown>(event: string, callback: EventCallback<T>) {
    const callbacks = this.events.get(event);
    if (callbacks) {
      this.events.set(event, callbacks.filter(cb => cb !== callback));
    }
  }

  emit<T = unknown>(event: string, data: T) {
    const callbacks = this.events.get(event);
    if (callbacks) {
      callbacks.forEach(cb => cb(data));
    }
  }
}

const eventBus = new EventBus()

export { eventBus }

class MapInstance {
  private map: mapboxgl.Map | null = null;
  private landmarks: Landmark[] = [];
  private isMapLoaded = false;

  constructor() {
  }

  initMap() {
    this.map = new mapboxgl.Map({
      container: 'map',
      style: {
        version: 8,
        glyphs: "https://www.gamersky.com/font/free/fonts.pbf-master/{fontstack}/{range}.pbf",
        sources: {
          tileMap: {
            type: 'raster',
            // name: 'tileMap',
            tiles: [TIELS_PATH],
            tileSize: TILESIZE,
            bounds: [-1.4, 0, 0, 1.4],
          }
        },
        layers: [{
          id: 'tileMap',
          type: 'raster',
          source: 'tileMap',
          layout: {
            visibility: 'visible'
          },
          paint: {}
        }]
      },
      center: [-0.7, 0.7],
      maxPitch: 0,
      pitchWithRotate: !1,
      attributionControl: !1,
      dragRotate: !1,
      boxZoom: !1,
      touchZoomRotate: !0,
      touchPitch: !1,
      renderWorldCopies: !1,
      keyboard: !0,
      antialias: !1,
      bearing: 0,
      ...ZOOMCONFIG
    })
    this.map.on('load', () => this.mapLoaded())
  }

  mapLoaded() {
    if (!this.map) return
    this.isMapLoaded = true

    // 预加载所有分类图标
    this.preloadAllIcons()

    // 监听缺失图片事件
    this.map.on('styleimagemissing', (e: { id: string }) => {
      // 如果是本地图标路径，尝试加载
      if (e.id.startsWith('/icons/')) {
        this.loadMarkerIcon(e.id)
      }
    })
  }

  preloadAllIcons() {
    if (!this.map) return
    const map = this.map

    const iconPaths = [
      '/icons/电话亭.png',
      '/icons/维特海默塔.png',
      '/icons/打卡点.png',
      '/icons/谕石.png',
      '/icons/21的赠礼.png',
      '/icons/避役的包裹.png',
      '/icons/异象委托.png',
      '/icons/支线任务.png',
      '/icons/杂项.png',
    ]

    // 依次加载所有图标
    let loadedCount = 0
    iconPaths.forEach(path => {
      const img = new Image()
      img.onload = () => {
        if (!map.hasImage(path)) {
          map.addImage(path, img)
        }
        loadedCount++
        if (loadedCount === iconPaths.length) {
          // 所有图标加载完成后，添加标记
          if (this.landmarks.length > 0) {
            this.addMarkerSource()
            this.addMarkers()
          }
        }
      }
      img.onerror = () => {
        console.warn(`Failed to load icon: ${path}`)
        loadedCount++
      }
      img.src = path
    })
  }

  loadMarkerIcon(id: string) {
    if (!this.map || this.map.hasImage(id)) return
    const map = this.map

    const img = new Image()
    img.onload = () => {
      if (!map.hasImage(id)) {
        map.addImage(id, img)
      }
    }
    img.src = id
  }

  addMarkerSource() {
    if (!this.map || !this.isMapLoaded) return
    this.map.addSource("markers-data", {
      type: "geojson",
      data: {
        type: "FeatureCollection",
        features: []
      }
    });

    this.map.addLayer({
      id: "markers",
      type: "symbol",
      source: "markers-data",
      layout: {
        "icon-allow-overlap": !0,
        "icon-ignore-placement": !0,
        "icon-image": ["get", "iconUrl"],
        "icon-size": 0.5,
        "icon-anchor": "center",
        visibility: "visible",
        "text-field": ["get", "name"],
        "text-allow-overlap": !0,
        "symbol-z-order": "source",
        "symbol-sort-key": ["get", "index"],
        "text-anchor": "bottom",
        "text-font": ["Open Sans Regular"],
        "text-offset": [0, -1],
        "text-size": 12,
        "text-padding": 3.5,
        "text-max-width": 20
      },
      paint: {
        "text-color": "#BFA95E",
        "text-halo-blur": 1,
        "text-halo-color": "#684F00",
        "text-halo-width": 1
      }
    })

    // 添加点击事件处理
    this.map.on('click', 'markers', async (e) => {
      if (!e.features || e.features.length === 0) return
      const feature = e.features[0]
      const landmarkId = feature.properties?.id
      if (!landmarkId) return

      try {
        const detail = await fetchLandmarkDetail(landmarkId)
        this.showLandmarkPopup(e.lngLat, detail, landmarkId)
      } catch (error) {
        console.error('Failed to fetch landmark detail:', error)
      }
    })

    // 改变鼠标样式
    this.map.on('mouseenter', 'markers', () => {
      if (this.map) this.map.getCanvas().style.cursor = 'pointer'
    })
    this.map.on('mouseleave', 'markers', () => {
      if (this.map) this.map.getCanvas().style.cursor = ''
    })
  }

  showLandmarkPopup(lngLat: { lng: number; lat: number }, detail: LandmarkDetailResponse, landmarkId: number) {
    if (!this.map) return

    const popupContent = `
      <div style="
        padding: 12px;
        min-width: 200px;
        max-width: 360px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      ">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
          <img src="${detail.landmarkCatalogIconUrl}" style="width: 24px; height: 24px; border-radius: 4px;" onerror="this.style.display='none'" />
          <h3 style="
            margin: 0;
            font-size: 16px;
            font-weight: bold;
            color: #c084fc;
          ">${detail.name}</h3>
        </div>
        <div style="
          font-size: 12px;
          color: #9ca3af;
          margin-bottom: 8px;
          padding-bottom: 8px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          display: flex;
          justify-content: space-between;
          align-items: center;
        ">
          <div>
            <span>${detail.landmarkCatalogName}</span>
            ${detail.gameMapRegionName ? `<span> · ${detail.gameMapRegionName}</span>` : ''}
          </div>
          <button id="show-comments-btn" style="
            background: rgba(170, 59, 255, 0.2);
            border: 1px solid rgba(170, 59, 255, 0.4);
            color: #c084fc;
            padding: 4px 8px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 11px;
          ">评论 (0)</button>
        </div>
        <div id="comments-section" style="display: none; margin-top: 8px;">
          <div style="text-align: center; color: #9ca3af; padding: 20px;">加载中...</div>
        </div>
        ${detail.defaultIntro ? `
        <div style="
          font-size: 13px;
          color: #e5e7eb;
          line-height: 1.5;
          margin-bottom: 8px;
          padding: 8px;
          background: rgba(255,255,255,0.05);
          border-radius: 4px;
        ">
          ${detail.defaultIntro}
        </div>
        ` : ''}
        ${detail.description ? `
        <div style="
          font-size: 13px;
          color: #e5e7eb;
          line-height: 1.5;
          margin-bottom: 8px;
        ">
          ${detail.description}
        </div>
        ` : ''}
        ${detail.finishCondition ? `
        <div style="
          font-size: 12px;
          color: #9ca3af;
          margin-bottom: 8px;
        ">
          <strong>完成条件:</strong> ${detail.finishCondition}
        </div>
        ` : ''}
        ${detail.reward ? `
        <div style="
          font-size: 12px;
          color: #9ca3af;
          margin-bottom: 8px;
        ">
          <strong>奖励:</strong> ${detail.reward}
        </div>
        ` : ''}
        ${detail.relatedQuests && detail.relatedQuests.length > 0 ? `
        <div style="
          font-size: 12px;
          color: #9ca3af;
        ">
          <strong>相关任务:</strong>
          <ul style="margin: 4px 0 0 0; padding-left: 16px;">
            ${detail.relatedQuests.map(q => `<li>${q.name}</li>`).join('')}
          </ul>
        </div>
        ` : ''}
      </div>
    `

    new mapboxgl.Popup({ closeButton: true, maxWidth: '360px' })
      .setLngLat(lngLat)
      .setHTML(popupContent)
      .addTo(this.map)

    // 等待 DOM 渲染完成后绑定事件
    const bindEvents = () => {
      const btn = document.getElementById('show-comments-btn')
      const commentsSection = document.getElementById('comments-section')
      if (!btn || !commentsSection) {
        // DOM 还没准备好，稍后重试
        setTimeout(bindEvents, 100)
        return
      }

      btn.addEventListener('click', async () => {
        if (commentsSection.style.display === 'none') {
          commentsSection.style.display = 'block'
          // 检查是否已加载
          if (commentsSection.innerHTML.includes('加载中')) {
            await this.loadComments(landmarkId, commentsSection, btn)
          }
        } else {
          commentsSection.style.display = 'none'
        }
      })
    }
    setTimeout(bindEvents, 100)
  }

  async loadComments(landmarkId: number, container: HTMLElement, btn: HTMLElement) {
    try {
      const data = await fetchLandmarkComments(landmarkId)
      btn.textContent = `评论 (${data.totalCommentCount})`

      if (data.totalCommentCount === 0 || data.listElements.length === 0) {
        container.innerHTML = '<div style="text-align: center; color: #9ca3af; padding: 20px;">暂无评论</div>'
        return
      }

      container.innerHTML = data.listElements.map(comment => `
        <div style="
          padding: 10px;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        ">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
            <img src="${comment.authorHeadImageUrl}" style="width: 24px; height: 24px; border-radius: 50%;" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22><circle fill=%22%23666%22 cx=%2212%22 cy=%2212%22 r=%2212%22/></svg>'" />
            <div>
              <span style="color: #e5e7eb; font-size: 12px;">${comment.authorName}</span>
              <span style="color: #6b6375; font-size: 10px; margin-left: 6px;">${comment.commentInfo.ipLocation}</span>
            </div>
          </div>
          <div style="color: #d1d5db; font-size: 13px; line-height: 1.5;">${comment.commentInfo.contentInHtml}</div>
          <div style="color: #6b6375; font-size: 11px; margin-top: 4px;">
            ${comment.commentInfo.publishTimeCaption} · 👍 ${comment.commentInfo.praisesCount}
          </div>
        </div>
      `).join('')
    } catch {
      container.innerHTML = '<div style="text-align: center; color: #ef4444; padding: 20px;">加载评论失败</div>'
    }
  }

  addMarkers() {
    if (!this.map || !this.isMapLoaded) return
    let data = this.map.getSource("markers-data") as GeoJSONSource | undefined;
    if (!data) {
      this.addMarkerSource();
      data = this.map.getSource("markers-data") as GeoJSONSource;
    }
    const geoJson = this.getMarkerGeoJsonWithLandmarks(this.landmarks);
    data.setData(geoJson);
  }

  setLandmarks(landmarks: Landmark[]) {
    this.landmarks = landmarks;
  }

  isMapReady(): boolean {
    return this.isMapLoaded && this.map !== undefined;
  }

  getMarkerGeoJsonWithLandmarks(landmarks: Landmark[]): LandmarkGeoJson {
    const features: LandmarkFeature[] = [];
    const mapTileZoomMin = ZOOMCONFIG.minZoom;
    const mapTileZoomMax = ZOOMCONFIG.maxZoom;

    landmarks.forEach((landmark, index) => {
      // 过滤 regionType 为 1 的区域
      if (landmark.regionType === 1) {
        return;
      }

      // 计算显示名称的 zoom 范围
      const zoomShowTextRange: number[] = [];
      for (let z = mapTileZoomMin; z <= mapTileZoomMax; z++) {
        if (z > mapTileZoomMax - 6) {
          zoomShowTextRange.push(z);
        }
      }

      const feature: LandmarkFeature = {
        type: "Feature" as const,
        properties: {
          id: landmark.id,
          name: landmark.name,
          icon: landmark.landmarkCatalogId,
          landmarkCatalogId: landmark.landmarkCatalogId,
          landmarkCatalogName: landmark.landmarkCatalogName,
          iconUrl: getLocalIconPath(landmark.landmarkCatalogName),
          iconSelectedUrl: getLocalIconPath(landmark.landmarkCatalogName),
          fullName: landmark.fullName,
          regionType: landmark.regionType ? landmark.regionType : 0,
          isPositionChanged: landmark.isPositionChanged || false,
          isToolTip: false,
          index: index,
          zoomShowTextRange: zoomShowTextRange
        },
        geometry: {
          type: "Point" as const,
          coordinates: [landmark.x, landmark.y] as [number, number]
        }
      };

      features.push(feature);
    });

    return {
      type: "FeatureCollection",
      features: features
    } as LandmarkGeoJson;
  }

}

const mapInstance = new MapInstance()


export default mapInstance
