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
