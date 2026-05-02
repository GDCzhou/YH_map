function mitt(d) {
  return {
    all: d = d || new Map,
    on: function (v, _) {
      var I = d.get(v);
      I ? I.push(_) : d.set(v, [_])
    },
    off: function (v, _) {
      var I = d.get(v);
      I && (_ ? I.splice(I.indexOf(_) >>> 0, 1) : d.set(v, []))
    },
    emit: function (v, _) {
      var I = d.get(v);
      I && I.slice().map(function (l) {
        l(_)
      }),
        (I = d.get("*")) && I.slice().map(function (l) {
          l(v, _)
        })
    }
  }
}
const commStore = defineStore({
  id: "commStore",
  state: () => ({
    mapid: 0,
    map: null,
    isShowAddMarkerForm: !1,
    isAddMarker: !1,
    modifyLatlng: !1,
    mapCenter: null,
    showSearch: !1,
    showFilter: !1,
    catalogIdsSelected: [],
    landmarks: [],
    needModifyMarkerId: 0,
    showDetail: !1,
    detailPopUpHeight: "181px",
    makerId: "",
    showViewVideo: !1,
    downLoad: !1,
    selectMarker: null,
    makerNameSwitch: !0,
    firstShowDownLoadApp: !1,
    isEditMapArea: !1,
    isPreviewEditMapArea: !1,
    isMapAreaEditMode: !1,
    isEditMapMarker: !1,
    isEditMapLabel: !1,
    editPolygonCoordinateGroup: new Array,
    editPolygonCoordinateGroupNeedAdd: !0,
    editPolygonCoordinate: new Array,
    editMapPolygon: null,
    mapPolygons: [],
    pcSearchShow: !1,
    pcAddMarker: !1,
    pcAddMarkerData: null,
    currentMarker: null,
    mapboxPopup: null,
    showCollectList: !1,
    screenshotStatistics: "",
    wuKongDownLoadLock: "",
    pcStrategyColumnIsRetract: !1,
    pcPopupAdLock: "",
    isBMap: window.location.href.indexOf("wkmap.gamersky.com") != -1,
    pcCommentShow: !1,
    pcCurrentClubPostId: 0,
    pcStrategyColumnVaild: !1,
    qrCodeShortUrl: "https://app.gamersky.com/toApp/index.html",
    pcCommentLandmarkId: 0,
    currentMapAreaLabel: null,
    viewAreaPointsSwitch: !1,
    markerTypeState: null,
    awaitIdleMarkerId: null
  }),
  getters: {
    isCatalogIdsSelected(d) {
      return v => !(d.catalogIdsSelected.findIndex(I => I == v) < 0)
    },
    getShowLandmarkNameToMarker(d) {
      return v => {
        const _ = d.map.landmarkCatalogGroups;
        for (let I = 0; I < _.length; I++) {
          const D = _[I].landmarkCatalogs;
          for (let k = 0; k < D.length; k++) {
            const q = D[k];
            if (q.id == v.landmarkCatalogId && q.showLandmarkName)
              return !0
          }
        }
        return !1
      }
    },
    isPointInPolygon: () => (d, v) => {
      if (!d || !v)
        return !1;
      const _ = point(d)
        , I = polygon(v);
      return booleanPointInPolygon(_, I)
    }
    ,
    findAreaContainingPoint: () => (d, v, _) => {
      var I;
      if (v)
        for (const l of v) {
          if ((((I = l.areaPointList) == null ? void 0 : I.length) ?? 0) === 0)
            continue;
          const D = l.areaPointList
            , k = [[...D[0], D[0][0]]];
          if (_(d, k))
            return l
        }
      return null
    }
    ,
    countLandmarksInArea: () => (d, v, _, I) => {
      let l = 0
        , D = 0;
      for (const k of d)
        k.landmarkCatalogId === v && I([k.x, k.y], _) && (l++,
          k.isUserLabeledYiWanCheng && D++);
      return {
        totalMarkers: l,
        userLabeledMarkers: D
      }
    }
    ,
    findLandmarkCatalog: () => (d, v) => {
      for (const _ of v) {
        const I = _.landmarkCatalogs.find(l => l.id === d);
        if (I)
          return I
      }
    }
    ,
    getTotalIsUserLabeled: d => (v, _ = !1) => {
      var I;
      if (console.log(v),
        _) {
        const l = (I = d.map.gameMapAreas) == null ? void 0 : I.filter(q => {
          var G;
          return (((G = q.areaPointList) == null ? void 0 : G.length) ?? 0) > 0
        }
        )
          , D = d.findAreaContainingPoint([v.x, v.y], l, d.isPointInPolygon);
        if (!D)
          return {
            totalMarkers: 0,
            userLabeledMarkers: 0
          };
        const k = [[...D.areaPointList[0], D.areaPointList[0][0]]];
        return d.countLandmarksInArea(d.landmarks, v.landmarkCatalogId, k, d.isPointInPolygon)
      } else {
        const l = d.findLandmarkCatalog(v.landmarkCatalogId, d.map.landmarkCatalogGroups)
          , D = (l == null ? void 0 : l.landmarksCount) || 0
          , k = d.landmarks.filter(q => q.landmarkCatalogId === v.landmarkCatalogId && q.isUserLabeledYiWanCheng).length;
        return {
          totalMarkers: D,
          userLabeledMarkers: k
        }
      }
    }
  },
  actions: {
    updatedMapId(d) {
      this.mapid = d
    },
    updatedMap(d) {
      this.map = d
    },
    switchAddMarkerForm() {
      this.isShowAddMarkerForm = !this.isShowAddMarkerForm
    },
    switchisAddMarker(d = !1) {
      this.isAddMarker = d
    },
    switchModifyLatlng() {
      this.modifyLatlng = !this.modifyLatlng
    },
    updatedMapCenter(d) {
      this.mapCenter = d
    },
    switchShowSearch() {
      this.showSearch = !this.showSearch
    },
    switchShowFilter() {
      this.showFilter = !this.showFilter
    },
    switchShowDetail(d) {
      typeof d == "boolean" ? this.showDetail = d : this.showDetail = !this.showDetail,
        this.showDetail ? this.screenshotStatistics = "点位信息" : this.screenshotStatistics = ""
    },
    setDetailPopupHeight(d) {
      this.detailPopUpHeight = d,
        d == "513px" && (this.mapid == 20 || this.mapid == 19 || this.mapid == 18) && bussiness.Record("B13327_王国之泪地图_访问二段弹窗用户数", "")
    },
    setMakerId(d) {
      this.makerId = d
    },
    changeCatalogIdsSelected(d, v = []) {
      const _ = this.catalogIdsSelected.findIndex(I => I == d);
      v && v.length > 0 && _ < 0 && (console.log(v),
        v.forEach(I => {
          const l = this.catalogIdsSelected.findIndex(D => D == I);
          l != -1 && this.catalogIdsSelected.splice(l, 1)
        }
        )),
        _ < 0 ? this.catalogIdsSelected.push(d) : this.catalogIdsSelected.splice(_, 1)
    },
    resetCatalogIdsSelected() {
      this.catalogIdsSelected = []
    },
    updatedLandmarks(d) {
      this.landmarks = d
    },
    updateNeedModifyMarkerData(d) {
      this.needModifyMarkerId = d
    },
    changeShowVideo() {
      this.showViewVideo = !this.showViewVideo
    },
    changeDownLoad(d = !0) {
      this.downLoad = d
    },
    setSelectMarker(d) {
      this.selectMarker = d
    },
    changeMakerNameSwitch(d) {
      this.makerNameSwitch = d
    },
    updateMarkerIsPositionChanged(d, v) {
      this.landmarks.forEach(_ => {
        _.id == d && (_.isUserLabeledYiWanCheng = v)
      }
      )
    },
    setFirstShowDownLoadApp() {
      this.firstShowDownLoadApp = !0
    },
    initEditMapAreaMrker() {
      this.editPolygonCoordinateGroup = new Array,
        this.editPolygonCoordinate = new Array,
        this.editPolygonCoordinateGroupNeedAdd = !0,
        this.editMapPolygon = null
    },
    openEditMapArea() {
      this.isMapAreaEditMode = !0
    },
    closeEditMapArea() {
      this.isMapAreaEditMode = !1
    },
    updateisEditMapArea(d = !1) {
      this.isEditMapArea = d
    },
    updateIsPreviewEditMapArea(d = !1) {
      this.isPreviewEditMapArea = d
    },
    updateIsEditMapMarker(d = !1) {
      this.isEditMapMarker = d
    },
    updateIsEditMapLabel(d = !1) {
      this.isEditMapLabel = d
    },
    updateMapAreaEditMode(d = !1) {
      this.isMapAreaEditMode = d
    },
    updateEditPolygonCoordinateGroupNeedAdd(d = !0) {
      this.editPolygonCoordinateGroupNeedAdd = d
    },
    updateEditPolygonCoordinateGroup(d = !1) {
      d ? this.editPolygonCoordinateGroupNeedAdd ? this.editPolygonCoordinateGroup.push(this.editPolygonCoordinate) : this.editPolygonCoordinateGroup[this.editPolygonCoordinateGroup.length - 1] = this.editPolygonCoordinate : this.editPolygonCoordinateGroup = new Array
    },
    updateEditPolygonCoordinate(d = new Array) {
      d.length > 1 ? this.editPolygonCoordinate.push(d) : this.editPolygonCoordinate = new Array
    },
    updateEditMapPolygon(d = null) {
      this.editMapPolygon = d
    },
    addMapPolygons(d) {
      this.mapPolygons.push(d)
    },
    clearMapPolygons() {
      this.mapPolygons = []
    },
    updatePcSearchShow(d) {
      this.pcSearchShow = d
    },
    updatePcAddMarker(d) {
      this.pcAddMarker = d
    },
    updatePcAddMarkerData(d) {
      this.pcAddMarkerData = d
    },
    updateCurrentMarker(d) {
      this.currentMarker = d
    },
    updateMapboxPopup(d) {
      this.mapboxPopup = d
    },
    toggleShowCollectList(d) {
      this.showCollectList = d,
        this.showCollectList ? this.screenshotStatistics = "收集清单" : this.screenshotStatistics = ""
    },
    updateScreenshotStatistics(d) {
      this.screenshotStatistics = d
    },
    updateWuKongDownLoadLock(d) {
      this.wuKongDownLoadLock = d
    },
    updatePcStrategyColumnIsRetract(d) {
      this.pcStrategyColumnIsRetract = d
    },
    updatePcPopupAdLock(d) {
      this.pcPopupAdLock = d
    },
    updatePcCommentShow(d) {
      this.pcCommentShow = d
    },
    updatePcCurrentClubPostId(d) {
      this.pcCurrentClubPostId = d
    },
    updatePcCommentLandmarkId(d) {
      this.pcCommentLandmarkId = d
    },
    updatePcStrategyColumnVaild(d) {
      this.pcStrategyColumnVaild = d
    },
    updateShortUrl(d) {
      this.qrCodeShortUrl = d
    },
    getMapAreaLabel() {
      const d = this.map.gameMapAreas;
      return d ? d == null ? void 0 : d.filter(v => v.areaPointList && v.areaPointList.length > 0 && v.beArea) : []
    },
    updateCurrentMapAreaLabel(d) {
      this.currentMapAreaLabel = d
    },
    changeViewAreaPointsSwitch(d) {
      this.viewAreaPointsSwitch = d
    },
    updateMarkerTypeState(d) {
      this.markerTypeState = d
    },
    updateAwaitIdleMarkerId(d) {
      this.awaitIdleMarkerId = d
    }
  }
});
const mittBus = mitt();

const _hoisted_1 = ["name"]
  , _sfc_main = defineComponent({
    __name: "mapbox",
    props: {
      device: {
        type: String,
        default: ""
      }
    },
    setup(__props) {
      const utils = inject("$utils")
        , store = commStore()
        , bussiness = inject("$bussiness")
        , GSAppJsApi = inject("GSAppJsApi")
        , mapboxgl = window.mapboxgl;
      let map = ref(null);
      onMounted(() => {
        mittBus.on("initMap", initMap),
          mittBus.on("addMarkers", addMarkers),
          mittBus.on("getCenter", getCenterStore),
          mittBus.on("addCenterMarker", addCenterMarker),
          mittBus.on("modifyCenterMarker", modifyCenterMarker),
          mittBus.on("markerPositionChanged", markerPositionChanged),
          mittBus.on("resetSelectedMarker", resetSelectedMarker),
          mittBus.on("dingweiMarker", dingweiMarker),
          mittBus.on("dingweiCurrentZoomMarker", dingweiCurrentZoomMarker),
          mittBus.on("addMapLabel", addMapLabel),
          mittBus.on("removeMapLabel", removeMapLabel),
          mittBus.on("setMapZoom", setMapZoom),
          mittBus.on("zoomIn", zoomIn),
          mittBus.on("zoomOut", zoomOut),
          mittBus.on("removePcAddMarkerData", removePcAddMarkerData),
          mittBus.on("addAppointMarkerId", addAppointMarkerId),
          mittBus.on("removeEditMapAreaPolygon", removeEditMapAreaPolygon),
          mittBus.on("drawArea", drawArea),
          mittBus.on("removeArea", removeArea),
          mittBus.on("editMapAreaATool", editMapAreaATool),
          mittBus.on("triggerMarkerById", triggerMarkerById)
      }
      );
      let IconSize = 24;
      const initMap = () => {
        const d = store.map;
        if (IconSize = d.defaultIconSize ? d.defaultIconSize : 24,
          d == null)
          return;
        const v = d.mapTileSize && d.mapTileSize > 0 ? d.mapTileSize : 256
          , _ = d.mapTileZoomMin && d.mapTileZoomMin > 0 ? d.mapTileZoomMin : 1
          , I = d.mapTileZoomMax && d.mapTileZoomMax > 0 ? d.mapTileZoomMax : 1;
        let l = d.mapDefaultPositionX;
        (l == null || l == 0) && (l = "-0.7");
        let D = d.mapDefaultPositionY;
        (D == null || D == 0) && (D = "0.7"),
          store.isBMap && (d.mapTileUrlsRoot = "//wkimg.gamersky.com" + d.mapTileUrlsRoot.split("gamersky.com")[1]),
          map.value = new mapboxgl.Map({
            container: "map",
            style: {
              glyphs: "https://www.gamersky.com/font/free/fonts.pbf-master/{fontstack}/{range}.pbf",
              version: 8,
              sources: {
                tileMap: {
                  type: "raster",
                  name: "tileMap",
                  tiles: [d.mapTileUrlsRoot],
                  tileSize: v,
                  bounds: [-1.4, 0, 0, 1.4]
                }
              },
              layers: [{
                id: "tileMap",
                type: "raster",
                source: "tileMap",
                layout: {
                  visibility: "visible"
                },
                paint: {}
              }]
            },
            center: [l, D],
            zoom: d.mapDefaultZoom || _,
            maxPitch: 0,
            minZoom: _,
            maxZoom: I,
            pitchWithRotate: !1,
            attributionControl: !1,
            dragRotate: !1,
            boxZoom: !1,
            touchZoomRotate: !0,
            touchPitch: !1,
            renderWorldCopies: !1,
            keyboard: !0,
            antialias: !1,
            bearing: 0
          }),
          map.value.touchZoomRotate._tapDragZoom.disable(),
          map.value.touchZoomRotate.disableRotation(),
          map.value.on("load", mapLoaded);
        const k = store.map.siblingMapIds || store.map.id
          , q = utils.storage.get(`mapMakerNameSwitch-${k}`)
          , G = utils.storage.get(`mapViewAreaPointsSwitch-${k}`);
        store.changeViewAreaPointsSwitch(G ?? !1),
          store.changeMakerNameSwitch(q ?? !0)
      }
        , mapLoaded = async () => {
          await loadMapMarkerIcon(),
            addMarkerSource(),
            loadMapLabel(),
            registerMapEvent(),
            createAreaMarkerSource(),
            mittBus.emit("getZoom", parseInt(map.value.getZoom()))
        }
        , loadMapMarkerIcon = async () => {
          const d = store.map.landmarkCatalogGroups;
          let v = [];
          d.forEach(I => {
            I.landmarkCatalogs.forEach(D => {
              v.push({
                id: D.id,
                iconSelectedUrl: D.iconSelectedUrl,
                name: D.name
              })
            }
            )
          }
          );
          const _ = v.map(I => new Promise((l, D) => {
            let k = I.iconSelectedUrl;
            k.indexOf("?") != -1 ? k += "&" : k += "?",
              k += `time=${Math.floor(new Date().getTime() / 6e5)}`,
              map.value.loadImage(k, (q, G) => {
                q && D(new Error(q)),
                  map.value.hasImage(I.id) || map.value.addImage(I.id, G),
                  l(!0)
              }
              )
          }
          ));
          await Promise.all(_)
        }
        , loadMapLabel = () => {
          const d = store.map.gameMapAreas;
          map.value.addSource("mapLabels-data", {
            type: "geojson",
            data: getMapLableGeoJsonWithGameMapAreas(d)
          }),
            map.value.addLayer({
              id: "mapLabels",
              type: "symbol",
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
              paint: {
                "text-color": store.map.mapAreaNameColor,
                "text-halo-color": store.map.mapAreaNameStrokeColor,
                "text-halo-width": 1.5
              }
            }, "markers");
          const v = store.map.mapTileZoomMin
            , _ = store.map.mapTileZoomMax;
          let I = ["interpolate", ["linear"], ["zoom"]];
          for (var l = v; l <= _; l++)
            I.push(l),
              I.push(["case", ["in", l, ["get", "visibleMapZoom"]], 1, 0]);
          map.value.setPaintProperty("mapLabels", "text-opacity", I)
        }
        , registerMapEvent = () => {
          map.value.on("move", function (d) {
            if (centerMarker) {
              const v = map.value.getCenter();
              centerMarker.setLngLat([v.lng, v.lat])
            }
            storageMapInfo()
          }),
            map.value.on("zoomend", function (d) {
              const v = parseInt(map.value.getZoom());
              mittBus.emit("getZoom", v),
                storageMapInfo()
            }),
            map.value.on("click", function (d) {
              var v = d.lngLat.lat
                , _ = d.lngLat.lng;
              console.log("当前点击坐标", [_, v]),
                store.isMapAreaEditMode && editMapAreaATool({
                  lat: v,
                  lng: _
                }),
                store.pcAddMarker && (store.modifyLatlng ? store.switchModifyLatlng() : store.switchAddMarkerForm(),
                  store.updatePcAddMarker(!1),
                  store.updatedMapCenter([_, v]),
                  createPcAddMarker([_, v])),
                resetSelectedMarker()
            }),
            map.value.on("click", "markers", function (d) {
              console.log("点击标记", d);
              const v = d.features[0];
              store.updateCurrentMarker(v),
                utils.browser.IsMobile() ? v.properties.regionType == 1 ? (store.setDetailPopupHeight("513px"),
                  store.setMakerId(String(v.properties.id))) : (map.value.setFilter("markers", ["!=", ["get", "id"], v.properties.id]),
                    addSelectedMarker(!0, v),
                    store.setDetailPopupHeight("513px"),
                    store.setMakerId(String(v.properties.id)),
                    store.setSelectMarker(v)) : showPcMarkerDetailPopup(v);
              var _ = utils.getMapIdInUrl();
              (_ == 20 || _ == 19 || _ == 18) && bussiness.Record("B13326_王国之泪地图_访问一段弹窗用户数", ""),
                bussiness.Record(`地图_${store.map.gameId}_标点详情弹窗`, ""),
                store.switchShowDetail(!0),
                pageViewCountClick()
            }),
            map.value.on("click", "mapLabels", function (e) {
              var d;
              const isMapAdmin = utils.getQueryString("mapAdmin")
                , currentLabel = e.features[0];
              if (isMapAdmin == "editMapLabel") {
                console.log("点击图注", e.features[0]);
                const visibleMapZoom = eval(currentLabel.properties.visibleMapZoom).join(",");
                currentLabel.properties.visibleMapZoom = visibleMapZoom,
                  mittBus.emit("setLabelInfo", currentLabel.properties)
              } else if (currentLabel.properties.mapAreaLabel) {
                const v = JSON.parse(currentLabel.properties.mapAreaLabel);
                ((d = v.areaPointList) == null ? void 0 : d.length) > 0 && v.beArea && (store.updateCurrentMapAreaLabel(v),
                  drawArea(),
                  setMapZoom({
                    zoom: store.currentMapAreaLabel.areaClickZoom,
                    center: [store.currentMapAreaLabel.x, store.currentMapAreaLabel.y]
                  }),
                  setTimeout(() => {
                    removeArea(!0)
                  }
                    , 500),
                  addMarkers())
              }
            }),
            map.value.on("mousemove", function (d) {
              store.pcAddMarker ? map.value.getCanvas().style.cursor = 'url("//image.gamersky.com/webimg13/db/mapTools/pcAddMarkerCur.png") 13 32, auto' : map.value.getCanvas().style.cursor = ""
            }),
            map.value.on("mousemove", "markers", function (d) {
              map.value.getCanvas().style.cursor = "pointer"
            }),
            map.value.on("mouseenter", "markers", function (d) {
              map.value.getCanvas().style.cursor = "pointer"
            }),
            map.value.on("mouseleave", "markers", function (d) {
              map.value.getCanvas().style.cursor = ""
            }),
            map.value.on("idle", () => {
              store.awaitIdleMarkerId && setTimeout(() => {
                dingweiCurrentZoomMarker(store.awaitIdleMarkerId),
                  triggerMarkerById(store.awaitIdleMarkerId),
                  store.updateAwaitIdleMarkerId(null)
              }
                , 300)
            }
            )
        }
        , pageViewCountClick = () => {
          store.mapid >= 48 && store.mapid <= 62 && axios.get(`https://router3.gamersky.com/@/importantLog/pageViewCount/record?pageName=游戏地图工具_黑神话&gsUserId=${GSAppJsApi.User.getCurrentUserId()}&type=click`)
        }
        , triggerMarkerById = d => {
          const v = map.value.getSource("markers-data");
          if (v && typeof v._data < "u") {
            const I = v._data;
            if (I && I.features) {
              const l = I.features.find(D => D.properties && D.properties.id == d);
              if (l) {
                console.log("手动触发标记点击", l),
                  store.updateCurrentMarker(l),
                  utils.browser.IsMobile() ? l.properties.regionType == 1 ? (store.setDetailPopupHeight("513px"),
                    store.setMakerId(String(l.properties.id))) : (map.value.setFilter("markers", ["!=", ["get", "id"], l.properties.id]),
                      addSelectedMarker(!0, l),
                      store.setDetailPopupHeight("513px"),
                      store.setMakerId(String(l.properties.id)),
                      store.setSelectMarker(l)) : showPcMarkerDetailPopup(l);
                var _ = utils.getMapIdInUrl();
                (_ == 20 || _ == 19 || _ == 18) && bussiness.Record("B13326_王国之泪地图_访问一段弹窗用户数", ""),
                  bussiness.Record(`地图_${store.map.gameId}_标点详情弹窗`, ""),
                  store.switchShowDetail(!0),
                  pageViewCountClick()
              }
            }
          }
        }
        , addMarkerSource = () => {
          if (map.value.getSource("markers-data"))
            return;
          map.value.addSource("markers-data", {
            type: "geojson",
            data: {
              type: "FeatureCollection",
              features: []
            }
          }),
            map.value.addLayer({
              id: "markers",
              type: "symbol",
              source: "markers-data",
              layout: {
                "icon-allow-overlap": !0,
                "icon-ignore-placement": !0,
                "icon-image": "{icon}",
                "icon-size": IconSize == 24 ? 1 / 4 : 1 / 3,
                "icon-anchor": "center",
                visibility: "visible",
                "text-field": ["case", ["==", ["get", "isToolTip"], !1], "", ["==", ["get", "isToolTip"], !0], ["get", "name"], ""],
                "text-allow-overlap": !0,
                "symbol-z-order": "source",
                "symbol-sort-key": ["get", "index"],
                "text-anchor": "bottom",
                "text-font": ["Open Sans Regular"],
                "text-offset": [0, IconSize == 24 ? -1 : -1.5],
                "text-size": 12,
                "text-padding": 3.5,
                "text-max-width": 20
              },
              paint: {
                "icon-opacity": ["case", ["==", ["get", "isPositionChanged"], !1], 1, ["==", ["get", "isPositionChanged"], !0], .3, .2],
                "text-color": store.map.landmarkNameColor || "#BFA95E",
                "text-halo-blur": 1,
                "text-halo-color": store.map.landmarkNameBackgroundColor || "#684F00",
                "text-halo-width": 1
              }
            });
          const d = store.map.mapTileZoomMin
            , v = store.map.mapTileZoomMax;
          let _ = ["interpolate", ["linear"], ["zoom"]];
          for (var I = d; I <= v; I++)
            _.push(I),
              _.push(["case", ["in", I, ["get", "zoomShowTextRange"]], 1, 0]);
          map.value.setPaintProperty("markers", "text-opacity", _)
        }
        , addMarkers = () => {
          store.mapboxPopup && store.mapboxPopup.remove(),
            removeEditMapAreaPolygon();
          let d = map.value.getSource("markers-data");
          d || (addMarkerSource(),
            d = map.value.getSource("markers-data"));
          const v = getMarkerGeoJsonWithLandmarks(store.landmarks);
          d.setData(v);
          const _ = utils.getQueryString("landmarkId");
          _ && (utils.browser.IsMobile() ? (store.setDetailPopupHeight("513px"),
            store.setMakerId(_),
            store.switchShowDetail(!0),
            store.setSelectMarker(v.features.find(I => I.properties.id == _) || null)) : (store.updatePcCurrentClubPostId(_),
              store.updatePcCommentLandmarkId(_),
              store.updatePcCommentShow(!0)))
        }
        ;
      let centerMarker = null;
      const addCenterMarker = d => {
        if (d) {
          if (centerMarker != null)
            return;
          const v = map.value.getCenter()
            , _ = document.createElement("div");
          _.className = "centerMarker",
            _.style.width = "44px",
            _.style.height = "44px",
            _.style.background = "url('//image.gamersky.com/webimg13/db/mapTools/dian.png')  no-repeat center / 100%",
            centerMarker = new mapboxgl.Marker({
              anchor: "bottom",
              element: _
            }).setLngLat([v.lng, v.lat]).addTo(map.value)
        } else
          centerMarker != null && (centerMarker.remove(),
            centerMarker = null)
      }
        , modifyCenterMarker = d => {
          if (d) {
            if (centerMarker != null)
              return;
            const v = map.value.getCenter()
              , _ = document.createElement("div");
            _.className = "centerMarker",
              _.style.width = "44px",
              _.style.height = "44px",
              _.style.background = `url(${d})  no-repeat center / 100%`,
              centerMarker = new mapboxgl.Marker({
                anchor: "bottom",
                element: _
              }).setLngLat([v.lng, v.lat]).addTo(map.value)
          } else
            centerMarker != null && (centerMarker.remove(),
              centerMarker = null)
        }
        , getCenterStore = () => {
          const d = map.value.getCenter();
          store.updatedMapCenter([d.lng, d.lat])
        }
        , dingweiMarker = d => {
          const v = map.value.getSource("markers-data");
          if (v && typeof v._data < "u") {
            const _ = v._data;
            if (_ && _.features) {
              const I = _.features.find(l => l.properties && l.properties.id == d);
              if (I) {
                let l = store.map.mapTileZoomMax > 0 ? store.map.mapTileZoomMax : store.map.mapDefaultZoom;
                map.value.flyTo({
                  center: I.geometry.coordinates,
                  zoom: l
                }),
                  resetSelectedMarker()
              } else
                console.warn(`在数据源中未找到ID为 ${d} 的标记`)
            }
          } else {
            const I = map.value.querySourceFeatures("markers-data").find(l => l.properties && l.properties.id == d);
            if (I) {
              let l = store.map.mapTileZoomMax > 0 ? store.map.mapTileZoomMax : store.map.mapDefaultZoom;
              map.value.flyTo({
                center: I.geometry.coordinates,
                zoom: l
              }),
                resetSelectedMarker()
            } else
              console.warn(`未找到ID为 ${d} 的标记`)
          }
        }
        , dingweiCurrentZoomMarker = d => {
          const v = map.value.getSource("markers-data");
          if (v && typeof v._data < "u") {
            const _ = v._data;
            if (_ && _.features) {
              const I = _.features.find(l => l.properties && l.properties.id == d);
              I ? (map.value.jumpTo({
                center: I.geometry.coordinates,
                zoom: map.value.getZoom()
              }),
                resetSelectedMarker()) : console.warn(`在数据源中未找到ID为 ${d} 的标记`)
            }
          } else {
            const I = map.value.querySourceFeatures("markers-data").find(l => l.properties && l.properties.id == d);
            I ? (map.value.flyTo({
              center: I.geometry.coordinates,
              zoom: map.value.getZoom()
            }),
              resetSelectedMarker()) : console.warn(`未找到ID为 ${d} 的标记`)
          }
        }
        ;
      let selectedMarker = null;
      const addSelectedMarker = (d, v) => {
        if (d) {
          selectedMarker != null && (selectedMarker.remove(),
            selectedMarker = null);
          const _ = v.geometry.coordinates
            , I = document.createElement("div");
          I.className = "marker-icon-select",
            I.style.width = "32px",
            I.style.height = "32px";
          const l = document.createElement("img");
          l.src = v.properties.iconSelectedUrl,
            I.appendChild(l),
            selectedMarker = new mapboxgl.Marker({
              anchor: "bottom",
              element: I
            }).setLngLat(_).addTo(map.value)
        } else
          selectedMarker != null && (selectedMarker.remove(),
            selectedMarker = null)
      }
        , markerPositionChanged = d => {
          store.updateMarkerIsPositionChanged(d.id, d.isPositionChanged);
          const v = map.value.getSource("markers-data")
            , _ = v._data;
          _.features.forEach(I => {
            I.properties.id == d.id && (I.properties.isPositionChanged = d.isPositionChanged)
          }
          ),
            v.setData(_)
        }
        , addMapLabel = d => {
          const v = map.value.getSource("mapLabels-data")
            , _ = v._data
            , I = getMapLableGeoJsonWithGameMapAreas([d]).features[0];
          _.features.push(I),
            v.setData(_),
            map.value.flyTo({
              center: I.geometry.coordinates,
              zoom: I.properties.visibleMapZoom[0]
            })
        }
        , removeMapLabel = d => {
          const v = map.value.getSource("mapLabels-data")
            , _ = v._data
            , I = _.features.findIndex(l => l.properties.id == d);
          I != -1 && _.features.splice(I, 1),
            v.setData(_)
        }
        , resetSelectedMarker = () => {
          map.value.setFilter("markers", null),
            addSelectedMarker(!1),
            store.setSelectMarker(null),
            store.switchShowDetail(!1)
        }
        , setMapZoom = d => {
          const v = [-1.4, 0, 0, 1.4]
            , I = new mapboxgl.LngLatBounds(v).getCenter()
            , l = d.zoom > 0 ? d.zoom : store.map.mapTileZoomMax
            , D = d.center ? d.center : [I.lng, I.lat];
          map.value.flyTo({
            center: D,
            zoom: l
          })
        }
        , zoomIn = () => {
          map.value.zoomIn()
        }
        , zoomOut = () => {
          map.value.zoomOut()
        }
        , showPcMarkerDetailPopup = d => {
          const v = d.geometry.coordinates
            , _ = new mapboxgl.Popup({
              maxWidth: "436px"
            }).setLngLat(v).addTo(map.value)
            , I = document.createElement("div");
          let l;
          store.setMakerId(String(d.properties.id)),
            l = createApp(pcMarkerDetail, {
              marker: d.properties,
              onPopupLoaded() {
                _.setDOMContent(I)
              }
            }),
            l.provide("$utils", utils),
            l.provide("$bussiness", bussiness),
            l.provide("GSAppJsApi", GSAppJsApi),
            l.mount(I),
            store.updateMapboxPopup(_)
        }
        , createPcAddMarker = d => {
          removePcAddMarkerData();
          const v = document.createElement("img");
          v.src = "//image.gamersky.com/webimg13/db/mapTools/pcAddMarkerCur.png",
            v.style.display = "block",
            v.style.width = "26px",
            v.style.height = "32px";
          const _ = new mapboxgl.Marker({
            anchor: "bottom",
            element: v
          }).setLngLat(d).addTo(map.value);
          store.updatePcAddMarkerData(_)
        }
        , removePcAddMarkerData = () => {
          store.pcAddMarkerData != null && (store.pcAddMarkerData.remove(),
            store.updatePcAddMarkerData(null))
        }
        , addAppointMarkerId = d => {
          const v = document.createElement("img");
          v.style.display = "block",
            v.style.width = `${IconSize}px`,
            v.style.height = `${IconSize}px`,
            v.src = d.landmarkCatalogIconSelectedUrl,
            new mapboxgl.Marker({
              anchor: "bottom",
              element: v
            }).setLngLat([d.x, d.y]).addTo(map.value),
            map.value.flyTo({
              center: [d.x, d.y],
              zoom: store.map.mapTileZoomMax - 2
            })
        }
        , createAreaMarkerSource = () => {
          if (map.value.getSource("areaMarker-data"))
            return;
          map.value.addSource("areaMarker-data", {
            type: "geojson",
            data: {
              type: "FeatureCollection",
              features: []
            }
          });
          const d = store.map.opacity && parseInt(store.map.opacity.replace("%", "")) / 100 || .2;
          map.value.addLayer({
            id: "areaMarker",
            type: "fill",
            source: "areaMarker-data",
            paint: {
              "fill-color": store.map.fillColor ? store.map.fillColor : "#409EFF",
              "fill-outline-color": store.map.frameColor ? store.map.frameColor : "#409EFF",
              "fill-opacity": d,
              "fill-antialias": !0
            }
          }, "markers")
        }
        , editMapAreaATool = d => {
          console.log("当前坐标：", {
            x: d.lng,
            y: d.lat
          }),
            store.updateEditPolygonCoordinate([d.lng, d.lat]),
            store.editPolygonCoordinateGroupNeedAdd ? (store.updateEditPolygonCoordinateGroup(!0),
              store.updateEditPolygonCoordinateGroupNeedAdd(!1)) : store.updateEditPolygonCoordinateGroup(!0),
            store.editMapPolygon || (createAreaMarkerSource(),
              store.updateEditMapPolygon(!0)),
            updateMapAreaToolCoordinate()
        }
        , updateMapAreaToolCoordinate = () => {
          const d = map.value.getSource("areaMarker-data")._data;
          let v = [];
          store.editPolygonCoordinateGroup.forEach(_ => {
            v.push({
              type: "Feature",
              geometry: {
                type: "Polygon",
                coordinates: [_]
              }
            })
          }
          ),
            d.features = v,
            map.value.getSource("areaMarker-data").setData(d)
        }
        , drawMapArea = d => {
          let v = map.value.getSource("areaMarker-data");
          v || (createAreaMarkerSource(),
            v = map.value.getSource("areaMarker-data"));
          const _ = v._data;
          let I = [];
          d.regionPoints.forEach(l => {
            l.push(l[0]),
              I.push({
                type: "Feature",
                geometry: {
                  type: "Polygon",
                  coordinates: [l]
                }
              })
          }
          ),
            _.features = I,
            v.setData(_)
        }
        , removeEditMapAreaPolygon = () => {
          let d = map.value.getSource("areaMarker-data");
          d && d.setData({
            type: "FeatureCollection",
            features: []
          })
        }
        , getMarkerGeoJsonWithLandmarks = d => {
          const v = utils.getQueryString("isRepairMode");
          let _ = new Array;
          return d ? (d.forEach((I, l) => {
            if (I.regionType == 1) {
              drawMapArea(I);
              return
            }
            if (store.currentMapAreaLabel && store.viewAreaPointsSwitch && !store.isPointInPolygon([I.x, I.y], store.currentMapAreaLabel.areaPointList) || store.markerTypeState != null && store.markerTypeState == "yiWanCheng" && !I.isUserLabeledYiWanCheng || store.markerTypeState != null && store.markerTypeState == "weiWanCheng" && I.isUserLabeledYiWanCheng)
              return;
            let D = !1;
            v ? D = I.isPositionChanged || !1 : D = I.isUserLabeledYiWanCheng || !1;
            const k = store.map.mapTileZoomMin
              , q = store.map.mapTileZoomMax;
            let G = [];
            for (var at = k; at <= q; at++)
              at > q - 6 && G.push(at);
            let rt = new Object;
            rt.id = I.id,
              rt.type = "Feature",
              rt.properties = {
                id: I.id,
                name: I.name,
                icon: I.landmarkCatalogId,
                landmarkCatalogId: I.landmarkCatalogId,
                landmarkCatalogName: I.landmarkCatalogName,
                iconUrl: I.iconUrl,
                iconSelectedUrl: I.iconSelectedUrl,
                fullName: I.fullName,
                regionType: I.regionType ? I.regionType : 0,
                isPositionChanged: D,
                isToolTip: !!(store.makerNameSwitch && store.getShowLandmarkNameToMarker(I)),
                index: l,
                zoomShowTextRange: G
              },
              rt.geometry = {
                type: "Point",
                coordinates: [I.x, I.y]
              },
              _.push(rt)
          }
          ),
          {
            type: "FeatureCollection",
            features: _
          }) : {
            type: "FeatureCollection",
            features: _
          }
        }
        , getMapLableGeoJsonWithGameMapAreas = (d = []) => {
          let v = new Array;
          return d ? (console.log(d),
            d.forEach(_ => {
              let I = new Object;
              I.id = _.id,
                I.type = "Feature",
                I.properties = {
                  id: _.id,
                  name: _.name,
                  nameFontSize: _.nameFontSize,
                  visibleMapZoom: _.visibleMapZoom.split(",").map(Number),
                  mapAreaLabel: _
                },
                I.geometry = {
                  type: "Point",
                  coordinates: [_.x, _.y]
                },
                v.push(I)
            }
            ),
          {
            type: "FeatureCollection",
            features: v
          }) : {
            type: "FeatureCollection",
            features: v
          }
        }
        , createAreaSource = () => {
          if (map.value.getSource("area-data"))
            return;
          map.value.addSource("area-data", {
            type: "geojson",
            data: {
              type: "FeatureCollection",
              features: []
            }
          });
          const d = store.map.opacity && parseInt(store.map.opacity.replace("%", "")) / 100 || .2;
          map.value.addLayer({
            id: "area",
            type: "fill",
            source: "area-data",
            paint: {
              "fill-color": store.map.fillColor ? store.map.fillColor : "#ffffff",
              "fill-opacity": d,
              "fill-antialias": !0
            }
          }, "markers"),
            map.value.addLayer({
              id: "area-outline",
              type: "line",
              source: "area-data",
              layout: {},
              paint: {
                "line-color": store.map.frameColor ? store.map.frameColor : "#409EFF",
                "line-width": 3
              }
            })
        }
        , drawArea = () => {
          let d = map.value.getSource("area-data");
          d || (createAreaSource(),
            d = map.value.getSource("area-data"));
          const v = d._data;
          let _ = [];
          store.currentMapAreaLabel.areaPointList.forEach(I => {
            I.push(I[0]),
              _.push({
                type: "Feature",
                geometry: {
                  type: "Polygon",
                  coordinates: [I]
                }
              })
          }
          ),
            v.features = _,
            d.setData(v)
        }
        , removeArea = (d = !1) => {
          if (map.value.getSource("area-data") && map.value.getLayer("area") && map.value.getLayer("area-outline"))
            if (d) {
              if (!map.value.getLayer("area") || !map.value.getLayer("area-outline"))
                return;
              map.value.setPaintProperty("area", "fill-opacity", 0),
                map.value.setPaintProperty("area-outline", "line-opacity", 0),
                setTimeout(() => {
                  map.value.removeLayer("area"),
                    map.value.removeLayer("area-outline"),
                    map.value.removeSource("area-data")
                }
                  , 300)
            } else
              map.value.removeLayer("area"),
                map.value.removeLayer("area-outline"),
                map.value.removeSource("area-data")
        }
        , storageMapInfo = () => {
          const d = map.value.getCenter()
            , v = {
              mapId: store.mapid,
              center: [d.lng, d.lat],
              zoom: map.value.getZoom()
            };
          utils.storage.set("mapEnterInfo", v)
        }
        ;
      return (d, v) => (openBlock(),
        createElementBlock("div", {
          id: "map",
          class: "map",
          name: unref(store).pcAddMarker ? "pcAddMarker" : ""
        }, null, 8, _hoisted_1))
    }
  })
  , mapbox_vue_vue_type_style_index_0_scoped_02a78197_lang = ""
  , mapboxMap = _export_sfc(_sfc_main, [["__scopeId", "data-v-02a78197"]])
  , Achievement_vue_vue_type_style_index_0_scoped_e1b20ebd_lang = ""
  , pcAchievement_vue_vue_type_style_index_0_scoped_ff01483a_lang = "";
