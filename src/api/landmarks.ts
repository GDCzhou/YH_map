import landmarkData from '@/data/getLandmarkList.json'

export interface Landmark {
  id: number
  name: string
  landmarkCatalogId: number
  landmarkCatalogName: string
  x: number
  y: number
  z: number
  iconUrl: string
  iconSelectedUrl: string
  fullName: string
  regionType: number
  isPositionChanged: boolean | null
  isUserLabeledYiWanCheng: boolean
}

// 获取指定分类的地标数据
export function getLandmarkList(categories: string[]): Landmark[] {
  const landmarks = landmarkData.landmarks as Landmark[]
  if (categories.length === 0) {
    return []
  }
  return landmarks.filter(l => categories.includes(l.landmarkCatalogName))
}

// 分类分组
export const CATEGORY_GROUPS = {
  '地点': ['电话亭', '维特海默塔', '打卡点'],
  '收集品': ['谕石', '21的赠礼', "避役的包裹"],
  '任务': ['异象委托', '支线任务'],
  '其他': ['官方留言', '留言提醒', '杂项'],
}

// 获取所有分类
export function getAllCategories(): string[] {
  const landmarks = landmarkData.landmarks as Landmark[]
  const categories = new Set(landmarks.map(l => l.landmarkCatalogName))
  return Array.from(categories).sort()
}

// 获取分组后的分类
export function getGroupedCategories(): { groupName: string; categories: string[] }[] {
  return Object.entries(CATEGORY_GROUPS).map(([groupName, categories]) => ({
    groupName,
    categories: categories.filter(c => getAllCategories().includes(c)),
  }))
}

// 获取分类下的地标数量
export function getCategoryCount(category: string): number {
  const landmarks = landmarkData.landmarks as Landmark[]
  return landmarks.filter(l => l.landmarkCatalogName === category).length
}

// 分类图标 - 使用本地下载的图标
export const CATEGORY_ICONS: { [key: string]: string } = {
  '电话亭': '/icons/电话亭.png',
  '维特海默塔': '/icons/维特海默塔.png',
  '打卡点': '/icons/打卡点.png',
  '谕石': '/icons/谕石.png',
  '21的赠礼': '/icons/21的赠礼.png',
  '避役的包裹': '/icons/避役的包裹.png',
  '异象委托': '/icons/异象委托.png',
  '支线任务': '/icons/支线任务.png',
  '杂项': '/icons/杂项.png',
  '官方留言': '/icons/杂项.png',
  '留言提醒': '/icons/杂项.png',
}

// 根据分类名称获取本地图标路径
export function getLocalIconPath(landmarkCatalogName: string): string {
  return CATEGORY_ICONS[landmarkCatalogName] || '/icons/杂项.png'
}

// 获取地标详情的API响应类型 - 基于实际API返回
export interface LandmarkDetailResponse {
  id: number
  name: string
  landmarkCatalogId: number
  landmarkCatalogName: string
  landmarkCatalogGroupName: string
  landmarkCatalogIconUrl: string
  fullName: string
  gameMapRegionName: string
  regionType: number
  x: number
  y: number
  z: number
  description: string
  defaultIntro: string
  reward: string
  isDone: boolean
  isUserLabeledYiWanCheng: boolean
  finishCondition: string
  relatedQuests: Array<{ id: number; name: string; isDone: boolean }>
  landmarkMetas?: Array<{
    id: number
    imageUrl: string
    type: number
    orderIndex: number
  }>
  landmarkMetaVideoUrl?: string
  landmarkMetaVideoCoverImageUrl?: string
}

// 从 Bilibili URL 提取 bvid
function extractBvid(url: string): string | null {
  const match = url.match(/bvid=([^&]+)/)
  return match ? match[1] : null
}

// 获取 Bilibili 视频封面
export async function fetchBilibiliCover(videoUrl: string): Promise<string | null> {
  const bvid = extractBvid(videoUrl)
  if (!bvid) return null

  try {
    const response = await fetch(`/bilibili-api/x/web-interface/view?bvid=${bvid}`)
    const data = await response.json()
    return data.data?.pic || null
  } catch {
    return null
  }
}

// API返回的原始响应类型
interface LandmarkApiResponse {
  error: unknown
  landmark: LandmarkDetailResponse
}

// 获取地标详情
export async function fetchLandmarkDetail(landmarkId: number): Promise<LandmarkDetailResponse> {
  const response = await fetch('https://mapapi.gamersky.com/landmark/getLandmark', {
    method: 'POST',
    headers: {
      'Accept': 'application/json, text/plain, */*',
      'Content-Type': 'application/json',
      'Origin': 'https://www.gamersky.com',
      'Referer': 'https://www.gamersky.com/',
    },
    body: JSON.stringify({ landmarkId: String(landmarkId), userId: 0 }),
    credentials: 'include',
  })
  const data: LandmarkApiResponse = await response.json()
  return data.landmark
}

// 评论信息
export interface CommentInfo {
  id: number
  authorName: string
  authorHeadImageUrl: string
  contentInHtml: string
  publishTimeCaption: string
  praisesCount: number
  ipLocation: string
  deviceName: string
  userItems: Array<{ itemName: string; description: string }>
}

// 获取评论列表响应
export interface CommentListResponse {
  code: number
  totalCommentCount: number
  listElements: Array<{
    id: number
    authorUserId: number
    authorName: string
    authorHeadImageUrl: string
    commentInfo: CommentInfo
  }>
}

// 获取地标评论列表
export async function fetchLandmarkComments(landmarkId: number, pageIndex = 0, pageSize = 20): Promise<CommentListResponse> {
  const response = await fetch('/api/comment/list/6.0.0/0/PC', {
    method: 'POST',
    headers: {
      'Accept': 'application/json, text/javascript, */*; q=0.01',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      pageIndex,
      pageSize,
      commentContentType: 'gameMap',
      commentContentSubType: '1787997',
      contentId: String(landmarkId),
      order: 'tuiJian',
      listName: '评论列表',
      projectId: 0,
      turn: 0,
      exposeTimes: 0,
    }),
  })
  return response.json()
}
