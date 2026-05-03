# YH Map - 游戏地图查看器

《异环》游戏地图查看工具，基于 Mapbox GL JS 构建，支持地标导航、评论查看等功能。

## 技术栈

| 技术         | 版本 | 说明     |
| ------------ | ---- | -------- |
| React        | 19.x | UI 框架  |
| TypeScript   | 6.x  | 类型安全 |
| TailwindCSS  | 4.x  | 样式框架 |
| Mapbox GL JS | -    | 地图引擎 |
| Vite         | 8.x  | 构建工具 |

## 快速开始

```bash
# 安装依赖
npm install

# 开发服务器
npm run dev

# 构建生产版本
npm run build

# 代码检查
npm run lint

# 预览生产版本
npm run preview
```

## 项目结构

```
src/
├── main.tsx              # React 入口
├── App.tsx               # 根组件
├── index.css             # Tailwind + Mapbox 样式
├── api/
│   └── landmarks.ts      # 地标 API 接口
├── components/
│   ├── LandmarkPopup.tsx  # 地标详情弹窗
│   ├── LandmarkMenu.tsx   # 左侧分类菜单
│   ├── CommentModal.tsx   # 评论弹窗
│   └── Map.tsx            # 地图容器
├── map/
│   └── mapInstance.tsx    # Mapbox 实例管理
└── data/
    └── getLandmarkList.json  # 地标静态数据
```

## 功能特性

- **地标导航** - 左侧菜单按分类筛选地标标记
- **地标详情** - 点击标记查看详情、描述、图片、视频
- **评论查看** - 实时加载游戏地标评论
- **分类管理** - 全选/清空、分组显示、地标数量统计

## 地标分类

| 分组   | 分类                       |
| ------ | -------------------------- |
| 地点   | 电话亭、维特海默塔、打卡点 |
| 收集品 | 谕石、21的赠礼、避役的包裹 |
| 任务   | 异象委托、支线任务         |
| 其他   | 官方留言、留言提醒、杂项   |

## 地图配置

- 坐标系：笛卡尔坐标系 (L.CRS.Simple)
- 瓦片路径：`/tiles/{x}_{y}.webp`
- 缩放范围：8-13 级
- 中心点：`[-0.7, 0.7]`

## API 代理

开发环境通过 Vite 代理解决跨域：

| 路径            | 目标         | 用途          |
| --------------- | ------------ | ------------- |
| `/api/comment`  | gamersky.com | 评论 API      |
| `/img-proxy`    | gamersky.com | 游戏图片      |
| `/bilibili-api` | bilibili.com | Bilibili API  |
| `/bilibili-img` | hdslb.com    | Bilibili 图片 |

## 数据流

```
getLandmarkList.json
       ↓
LandmarkMenu (分类选择)
       ↓
mapInstance.setLandmarks()
       ↓
GeoJSON Source → Symbol Layer
       ↓
点击标记 → fetchLandmarkDetail → LandmarkPopup
       ↓
评论按钮 → fetchLandmarkComments → CommentModal
```

## 静态资源

地图瓦片和图标需预先配置：

- **瓦片目录**：`/public/tiles/` - 命名格式 `{x}_{y}.webp`
- **图标目录**：`/public/icons/` - 分类图标 PNG 文件

## 浏览器支持

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT
