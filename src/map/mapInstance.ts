import mapboxgl from "mapbox-gl";
import type { GeoJSONSource } from 'mapbox-gl';
import type { Landmark } from '@/api/landmarks';
import { getLocalIconPath } from '@/api/landmarks';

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
const ICONSIZE = 24;
const ZOOMCONFIG = {
  minZoom: 8,
  maxZoom: 13,
  zoom: 8
}
const TIELS_PATH = 'tiles/{z}/{x}_{y}.webp'

type EventCallback<T = unknown> = (data: T) => void;

class EventBus {
  private events: Map<string, EventCallback[]> = new Map();

  constructor() {
  }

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


class MapInstance {
  private map: mapboxgl.Map | void = void 0;
  private eventBus: EventBus;
  private landmarks: Landmark[] = [];
  private isMapLoaded = false;

  constructor() {
    this.eventBus = new EventBus();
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
    this.isMapLoaded = true
    // 监听缺失图片事件，自动加载
    this.map.on('styleimagemissing', (e) => {
      const id = e.id
      this.loadMarkerIcon(id)
    })
  }

  loadMarkerIcon(id: string) {
    if (!this.map || this.map.hasImage(id)) return

    // 加载本地图标（id 就是图标路径，如 /icons/电话亭.png）
    this.map.loadImage(id, (error, image) => {
      if (error || !image) return
      if (!this.map?.hasImage(id)) {
        this.map.addImage(id, image)
      }
    })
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
