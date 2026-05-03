# 待实现功能计划

## 当前状态
项目已完成基础功能：地图展示、地标分类菜单、地标详情弹窗、评论加载。
以下功能待实现。

---

## 1. 定位功能 (onLocate)

**功能描述**：点击定位按钮，地图自动平移聚焦到对应地标位置。

**实现方案**：
```typescript
// LandmarkPopup.tsx
function handleLocate() {
  if (onLocate) {
    onLocate()
  }
}

// mapInstance.tsx - 在 showLandmarkPopup 中传递
popup.on('close', () => { ... })

// 需要在 MapInstance 中添加 flyTo 方法
flyTo(coordinates: [number, number], zoom?: number) {
  this.map?.flyTo({
    center: coordinates,
    zoom: zoom || 10,
    duration: 1000
  })
}
```

**文件**：`src/map/mapInstance.tsx`, `src/components/LandmarkPopup.tsx`

---

## 2. 点赞功能

**功能描述**：点击点赞按钮，增加点赞数。

**实现方案**：
- 调用 `POST /api/like` 或类似 API
- 需登录态（可能需要 cookie）
- 乐观更新 UI

**文件**：`src/api/landmarks.ts`, `src/components/LandmarkPopup.tsx`

---

## 3. 分享功能

**功能描述**：点击分享按钮，复制链接或打开分享面板。

**实现方案**：
```typescript
function handleShare() {
  const url = `${window.location.origin}?landmark=${landmarkId}`
  navigator.clipboard.writeText(url)
  // 或使用 Web Share API
  if (navigator.share) {
    navigator.share({ title: detail.name, url })
  }
}
```

**文件**：`src/components/LandmarkPopup.tsx`

---

## 4. 评论分页

**功能描述**：评论列表支持加载更多。

**实现方案**：
```typescript
const [page, setPage] = useState(0)

async function loadMore() {
  const nextPage = await fetchLandmarkComments(landmarkId, page + 1)
  setComments(prev => ({
    ...nextPage,
    listElements: [...prev.listElements, ...nextPage.listElements]
  }))
  setPage(p => p + 1)
}
```

**UI**：在评论列表底部添加"加载更多"按钮

**文件**：`src/api/landmarks.ts`, `src/components/CommentModal.tsx`

---

## 5. 图片预览

**功能描述**：点击图片可查看大图。

**实现方案**：
- 使用现有的 `createPortal` 模式
- 创建 `ImagePreviewModal` 组件
- 支持左右滑动切换

```typescript
function ImagePreviewModal({ images, currentIndex, onClose }) {
  return createPortal(
    <div className="fixed inset-0 z-[10000] bg-black/90">
      <img src={images[currentIndex]} />
      {/* 左右箭头、关闭按钮 */}
    </div>,
    document.body
  )
}
```

**文件**：`src/components/ImagePreviewModal.tsx`

---

## 6. 视频内嵌播放

**功能描述**：在 popup 中直接播放视频，而非跳转到外部。

**实现方案**：
- 使用 `<video>` 标签配合 `hls.js`
- 或使用 Bilibili iframe 嵌入
- 注意：CORS 和 403 问题需通过代理解决

**文件**：`src/components/LandmarkPopup.tsx`, `vite.config.ts`

---

## 7. 地标搜索

**功能描述**：搜索栏输入地标名称，快速定位。

**实现方案**：
```typescript
// 新增 SearchBar 组件
function SearchBar() {
  const [query, setQuery] = useState('')

  function handleSearch() {
    const results = landmarks.filter(l =>
      l.name.includes(query) || l.fullName.includes(query)
    )
    // 显示搜索结果列表或自动聚焦第一个
  }
}
```

**UI**：在地图右上角或菜单顶部添加搜索框

**文件**：`src/components/SearchBar.tsx`, `src/App.tsx`

---

## 实现优先级

| 优先级 | 功能 |
|--------|------|
| P0 | 定位功能、图片预览 |
| P1 | 分享功能、评论分页 |
| P2 | 点赞功能、视频内嵌播放 |
| P3 | 地标搜索 |