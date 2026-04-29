# YH Map - 游戏互动地图查看器

基于 Leaflet 的游戏地图瓦片查看器，支持拖拽、缩放、Canvas 高性能渲染。

## 功能特性

- 4x4 瓦片地图拼接显示
- 拖拽平移地图
- 鼠标滚轮缩放（支持多级缩放）
- Canvas 高性能渲染
- 响应式布局
- 游戏坐标系支持（原点左上角）

## 技术栈

| 技术 | 版本 | 说明 |
|------|------|------|
| React | 19.x | UI 框架 |
| TypeScript | 6.x | 类型安全 |
| TailwindCSS | 4.x | 样式框架 |
| Leaflet | 1.9.x | 地图引擎 |
| Bun | 1.x | 包管理器 |
| Vite | 8.x | 构建工具 |

## 项目结构

```
YH_map/
├── public/
│   └── tiles/                    # 地图瓦片资源
│       ├── 508_508.webp
│       ├── 508_509.webp
│       └── ...
├── src/
│   ├── components/
│   │   └── LeafletMap.tsx        # 地图组件
│   ├── App.tsx                   # 应用入口
│   ├── main.tsx                  # React 入口
│   └── index.css                 # 全局样式
├── package.json
├── vite.config.ts
└── README.md
```

## 快速开始

### 安装依赖

```bash
bun install
```

### 开发模式

```bash
bun dev
```

访问 http://localhost:5173/

### 构建生产版本

```bash
bun build
```

## 瓦片下载脚本

项目包含 Python 瓦片下载脚本，可用于批量下载游戏地图瓦片。

### 配置

编辑 `public/tiles/download.py` 中的配置：

```python
BASE_URL = "https://image.gamersky.com/webimg13/db/game_map/yihuan/10"
X_RANGE = [508, 509, 510, 511]
Y_RANGE = [508, 509, 510, 511]
```

### 运行

```bash
cd public/tiles
python3 download.py
```

## 地图配置说明

编辑 `src/components/LeafletMap.tsx` 中的 `TILE_CONFIG`：

```typescript
const TILE_CONFIG = {
  baseUrl: '/tiles',           # 瓦片资源路径
  xRange: [508, 509, 510, 511], # X 轴瓦片范围
  yRange: [508, 509, 510, 511], # Y 轴瓦片范围
  tileSize: 256,               # 瓦片尺寸（像素）
}
```

## Leaflet 配置

### CRS.Simple 坐标系

本项目使用 Leaflet 的 `CRS.Simple` 坐标系，并通过修改 transformation 将坐标原点设置在左上角，适配游戏地图布局：

```typescript
L.CRS.Simple.transformation = new L.Transformation(1, 0, 1, 0)
```

### Canvas 渲染

使用 Canvas 渲染器提升性能：

```typescript
const canvasRenderer = L.canvas({ padding: 0 })
const map = L.map(containerRef.current, {
  // ...
  renderer: canvasRenderer,
})
```

## 瓦片命名规范

瓦片文件命名格式：`{x坐标}_{y坐标}.webp`

例如：`510_510.webp` 表示 x=510, y=510 的瓦片。

## 浏览器支持

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT
