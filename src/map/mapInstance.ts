import mapboxgl from "mapbox-gl";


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

  constructor() {
    this.eventBus = new EventBus();
  }

  initMap() {
    this.map = new mapboxgl.Map({
      container: 'map',
      style: {
        version: 8,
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
    this.map.on('load', () => this.mapLoaded)
  }

  mapLoaded() {
    this.loadMapLabel()
  }

  loadMapLabel() {
    if (!this.map) return
    this.map.addLayer({
      id: 'map-label',
      type: 'symbol',
      source: "mapLabels-data",
      layout: {
        visibility: "visible",
        "text-field": "{name}",
        "text-ignore-placement": !0,
        "text-allow-overlap": !0,
        "text-anchor": "center",
        "text-font": ["Open Sans Regular"],
        "text-size": {
          type: "identity",
          property: "nameFontSize"
        }
      },
    }, 'markers')
  }
}

const mapInstance = new MapInstance()


export default mapInstance
