import { useEffect, useState, useRef } from 'react'
import L from 'leaflet'
import {
  getLandmarkList,
  getGroupedCategories,
  getAllCategories,
  getCategoryCount,
  CATEGORY_ICONS,
} from '../api/landmarks'

interface LandmarkMenuProps {
  map: L.Map | null
}

const MENU_WIDTH = 280
const MENU_LEFT = 10
const TOGGLE_SIZE = 28

export function LandmarkMenu({ map }: LandmarkMenuProps) {
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set())
  const [groupedCategories, setGroupedCategories] = useState<{ groupName: string; categories: string[] }[]>([])
  const [allCategories, setAllCategories] = useState<string[]>([])
  const [isVisible, setIsVisible] = useState(true)
  // 存储每个分类的标记引用
  const markersRef = useRef<{ [category: string]: L.Marker[] }>({})

  useEffect(() => {
    setGroupedCategories(getGroupedCategories())
    setAllCategories(getAllCategories())
  }, [])

  // 添加分类的所有标记
  const addMarkersForCategory = (category: string) => {
    if (!map) return

    const landmarks = getLandmarkList([category])
    const markers: L.Marker[] = []

    landmarks.forEach(landmark => {
      const mapX = (landmark.x + 1) * 4096
      const mapY = (1 - landmark.y) * 4096

      const marker = L.marker([mapY, mapX], {
        icon: L.icon({
          iconUrl: landmark.iconUrl || 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
          iconSize: [24, 24],
          iconAnchor: [12, 24],
        })
      }).addTo(map)

      marker.bindPopup(`<div style="font-size:12px;color:#333;">${landmark.name}</div>`)
      markers.push(marker)
    })

    markersRef.current[category] = markers
  }

  // 移除分类的所有标记
  const removeMarkersForCategory = (category: string) => {
    const markers = markersRef.current[category]
    if (markers) {
      markers.forEach(marker => marker.remove())
      delete markersRef.current[category]
    }
  }

  const toggleCategory = (category: string) => {
    const newSelected = new Set(selectedCategories)

    if (newSelected.has(category)) {
      newSelected.delete(category)
      removeMarkersForCategory(category)
    } else {
      newSelected.add(category)
      addMarkersForCategory(category)
    }

    setSelectedCategories(newSelected)
  }

  const selectGroup = (categories: string[], selected: boolean) => {
    const newSelected = new Set(selectedCategories)
    categories.forEach(c => {
      if (selected) {
        if (!newSelected.has(c)) {
          addMarkersForCategory(c)
        }
        newSelected.add(c)
      } else {
        removeMarkersForCategory(c)
        newSelected.delete(c)
      }
    })
    setSelectedCategories(newSelected)
  }

  return (
    <>
      {/* 菜单主体 */}
      <div style={{
        position: 'absolute',
        left: MENU_LEFT,
        top: '60px',
        width: MENU_WIDTH,
        maxHeight: 'calc(100vh - 70px)',
        overflowY: 'auto',
        backgroundColor: 'rgba(22, 23, 29, 0.95)',
        backdropFilter: 'blur(10px)',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
        border: '1px solid rgba(170, 59, 255, 0.3)',
        zIndex: 1000,
        padding: '8px 0',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        transform: isVisible ? 'translateX(0)' : `translateX(-${MENU_WIDTH}px)`,
        opacity: isVisible ? 1 : 0,
        pointerEvents: isVisible ? 'auto' : 'none',
        transition: 'transform 0.3s ease, opacity 0.3s ease',
      }}>
        {/* 标题栏 */}
        <div style={{
          padding: '12px 16px',
          borderBottom: '1px solid rgba(170, 59, 255, 0.3)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{
            fontWeight: 'bold',
            fontSize: '14px',
            color: '#c084fc',
            letterSpacing: '0.5px',
          }}>
            地标导航
          </div>
          <span style={{
            fontSize: '11px',
            color: 'rgba(192, 132, 252, 0.7)',
            backgroundColor: 'rgba(192, 132, 252, 0.15)',
            padding: '2px 8px',
            borderRadius: '10px',
          }}>
            {selectedCategories.size}/{allCategories.length}
          </span>
        </div>

        {/* 全选/清空按钮 */}
        <div style={{
          padding: '8px 16px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          gap: '8px',
        }}>
          <button
            onClick={() => {
              if (selectedCategories.size === allCategories.length) {
                selectGroup(allCategories, false)
              } else {
                selectGroup(allCategories, true)
              }
            }}
            style={{
              flex: 1,
              padding: '8px 12px',
              fontSize: '12px',
              border: '1px solid rgba(170, 59, 255, 0.5)',
              borderRadius: '6px',
              backgroundColor: selectedCategories.size === allCategories.length ? 'rgba(170, 59, 255, 0.3)' : 'transparent',
              color: '#c084fc',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {selectedCategories.size === allCategories.length ? '清空' : '全选'}
          </button>
          <button
            onClick={() => selectGroup(allCategories, false)}
            style={{
              flex: 1,
              padding: '8px 12px',
              fontSize: '12px',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '6px',
              backgroundColor: 'transparent',
              color: '#9ca3af',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            清空
          </button>
        </div>

        {/* 分类列表 */}
        {groupedCategories.map(group => {
          const groupSelectedCount = group.categories.filter(c => selectedCategories.has(c)).length
          const groupAllSelected = group.categories.every(c => selectedCategories.has(c))

          return (
            <div key={group.groupName}>
              {/* 分组标题 */}
              <div style={{
                padding: '10px 16px 6px',
                fontSize: '11px',
                fontWeight: 'bold',
                color: 'rgba(192, 132, 252, 0.6)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}>
                <span>{group.groupName}</span>
                {groupAllSelected && (
                  <span style={{
                    fontSize: '9px',
                    color: '#c084fc',
                    backgroundColor: 'rgba(192, 132, 252, 0.2)',
                    padding: '1px 4px',
                    borderRadius: '3px',
                  }}>
                    {groupSelectedCount}
                  </span>
                )}
              </div>

              {/* 分类项 - 两栏布局 */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '4px',
                padding: '0 16px 8px',
              }}>
                {group.categories.map(category => {
                  const isSelected = selectedCategories.has(category)
                  const count = getCategoryCount(category)
                  const iconUrl = CATEGORY_ICONS[category]

                  return (
                    <div
                      key={category}
                      onClick={() => toggleCategory(category)}
                      style={{
                        padding: '8px 10px',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: isSelected ? 'rgba(170, 59, 255, 0.25)' : 'rgba(255,255,255,0.03)',
                        borderRadius: '4px',
                        border: isSelected ? '1px solid rgba(170, 59, 255, 0.5)' : '1px solid transparent',
                        transition: 'all 0.2s',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: 0 }}>
                        {iconUrl && (
                          <img
                            src={iconUrl}
                            alt=""
                            style={{
                              width: '16px',
                              height: '16px',
                              borderRadius: '2px',
                              objectFit: 'contain',
                              flexShrink: 0,
                            }}
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none'
                            }}
                          />
                        )}
                        <span style={{
                          fontSize: '12px',
                          color: isSelected ? '#f3f4f6' : '#9ca3af',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}>
                          {category}
                        </span>
                      </div>
                      <span style={{
                        fontSize: '10px',
                        color: isSelected ? '#c084fc' : '#6b6375',
                        backgroundColor: isSelected ? 'rgba(192, 132, 252, 0.2)' : 'rgba(255,255,255,0.05)',
                        padding: '2px 6px',
                        borderRadius: '8px',
                        minWidth: '24px',
                        textAlign: 'center',
                        flexShrink: 0,
                      }}>
                        {count}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* 展开/收起按钮 - 在菜单右侧 */}
      <div
        onClick={() => setIsVisible(!isVisible)}
        style={{
          position: 'absolute',
          left: isVisible ? MENU_LEFT + MENU_WIDTH + 8 : MENU_LEFT,
          top: '60px',
          width: TOGGLE_SIZE,
          height: TOGGLE_SIZE,
          backgroundColor: 'rgba(22, 23, 29, 0.95)',
          backdropFilter: 'blur(10px)',
          borderRadius: '6px',
          border: '1px solid rgba(170, 59, 255, 0.3)',
          zIndex: 1001,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
          transition: 'left 0.3s ease',
        }}
      >
        <span style={{
          fontSize: '12px',
          color: '#c084fc',
          transform: isVisible ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.3s',
        }}>
          ◀
        </span>
      </div>
    </>
  )
}