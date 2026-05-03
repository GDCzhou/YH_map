import { useState, useEffect, useCallback } from 'react'
import type { LandmarkDetailResponse, CommentListResponse } from '@/api/landmarks'
import { getLocalIconPath } from '@/api/landmarks'

interface LandmarkPopupProps {
  detail: LandmarkDetailResponse
  landmarkId: number
  onLocate?: () => void
}

// Footer action button component - defined outside to avoid recreating on each render
function ActionButton({
  icon,
  label,
  count,
  onClick,
  active,
}: {
  icon: string
  label: string
  count?: number
  onClick?: () => void
  active?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 px-2 py-1 rounded text-xs cursor-pointer transition-colors ${active
        ? 'bg-purple-500/20 text-purple-400'
        : 'bg-transparent text-gray-400 hover:text-gray-200'
        }`}
    >
      <span>{icon}</span>
      {count !== undefined && <span>{count}</span>}
      <span>{label}</span>
    </button>
  )
}

// Mock comments data for testing
const MOCK_COMMENTS: CommentListResponse = {
  code: 0,
  totalCommentCount: 3,
  listElements: [
    {
      id: 1,
      authorUserId: 1001,
      authorName: '冒险者小明',
      authorHeadImageUrl: 'https://img.res.qq.com/avatar/U%24h%3Amiddle_105.jpg?icr=1',
      commentInfo: {
        id: 1,
        authorName: '冒险者小明',
        authorHeadImageUrl: 'https://img.res.qq.com/avatar/U%24h%3Amiddle_105.jpg?icr=1',
        contentInHtml: '这个地方找了很久，终于找到了！风景很美，强烈推荐大家来看看。',
        publishTimeCaption: '3天前',
        praisesCount: 42,
        ipLocation: '广东',
        deviceName: 'iPhone 15 Pro',
        userItems: [],
      },
    },
    {
      id: 2,
      authorUserId: 1002,
      authorName: '收藏家老王',
      authorHeadImageUrl: 'https://img.res.qq.com/avatar/avatar_middle_88.jpg?icr=1',
      commentInfo: {
        id: 2,
        authorName: '收藏家老王',
        authorHeadImageUrl: 'https://img.res.qq.com/avatar/avatar_middle_88.jpg?icr=1',
        contentInHtml: '收集癖患者福音！这个物品非常稀有，建议早点来拿。',
        publishTimeCaption: '1周前',
        praisesCount: 28,
        ipLocation: '北京',
        deviceName: '小米13',
        userItems: [],
      },
    },
    {
      id: 3,
      authorUserId: 1003,
      authorName: '新手玩家A',
      authorHeadImageUrl: 'https://img.res.qq.com/avatar/avatar_middle_99.jpg?icr=1',
      commentInfo: {
        id: 3,
        authorName: '新手玩家A',
        authorHeadImageUrl: 'https://img.res.qq.com/avatar/avatar_middle_99.jpg?icr=1',
        contentInHtml: '第一次来，不知道怎么走，有没有老哥带带？',
        publishTimeCaption: '2周前',
        praisesCount: 5,
        ipLocation: '上海',
        deviceName: '华为Mate60',
        userItems: [],
      },
    },
  ],
}

export function LandmarkPopup({ detail, landmarkId, onLocate }: LandmarkPopupProps) {
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState<CommentListResponse | null>(null)
  const [loadingComments, setLoadingComments] = useState(false)
  const [commentsError, setCommentsError] = useState<string | null>(null)

  const loadComments = useCallback(async () => {
    setLoadingComments(true)
    setCommentsError(null)
    try {
      // Use mock data for testing
      const data = MOCK_COMMENTS
      setComments(data)
    } catch {
      setCommentsError('加载评论失败')
    } finally {
      setLoadingComments(false)
    }
  }, [landmarkId])

  useEffect(() => {
    if (showComments && !comments && !loadingComments) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadComments()
    }
  }, [showComments, comments, loadingComments, loadComments])

  function handleLocate() {
    if (onLocate) {
      onLocate()
    }
  }

  // Get all location images (type 2)
  const imageMetas = detail.landmarkMetas?.filter((m) => m.type === 2) || []
  const imageUrls = imageMetas.map((m) => ({
    id: m.id,
    url: `/img-proxy/${m.imageUrl.replace(/^\/+/, '')}`,
  }))

  return (
    <div className="min-w-[280px] max-w-[360px] rounded-lg overflow-hidden bg-gradient-to-b from-[#1e1428] to-[#140f1e]">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <img
            src={getLocalIconPath(detail.landmarkCatalogName)}
            alt=""
            className="w-8 h-8 rounded-md"
          />
          <div>
            <h3 className="m-0 text-sm font-bold text-gray-200">
              {detail.name}
            </h3>
            <div className="text-[11px] text-[#6b6375]">
              {detail.landmarkCatalogName}
            </div>
          </div>
        </div>
        <button
          onClick={handleLocate}
          className="flex flex-col items-center gap-0.5 px-2.5 py-1.5 bg-purple-500/10 border border-purple-500/30 rounded-md cursor-pointer"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#c084fc"
            strokeWidth="2"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
          </svg>
          <span className="text-[9px] text-purple-400">定位</span>
        </button>
      </div>

      {/* Coordinates bar */}
      {/* <div className="flex items-center justify-center gap-2 px-3 py-2 bg-black/20 text-[11px] text-[#6b6375] font-mono">
        <span>X: {detail.x.toFixed(4)}</span>
        <span>Y: {detail.y.toFixed(4)}</span>
        <span>Z: {detail.z}</span>
      </div> */}



      {/* Body */}
      <div className="p-3 mb-10">
        {/* Region info */}
        {detail.gameMapRegionName && (
          <div className="flex items-center gap-1 mb-2 text-xs text-gray-400">
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {detail.gameMapRegionName}
          </div>
        )}

        {/* Default intro */}
        {/* {detail.defaultIntro && (
          <div
            className="mb-2 p-2.5 text-[13px] text-gray-300 leading-relaxed bg-white/5 rounded-md border-l-2 border-purple-400"
            dangerouslySetInnerHTML={{ __html: detail.defaultIntro }}
          />
        )} */}


        {/* Description */}
        {detail.description && (
          <div
            className="text-[13px] text-gray-300"
            dangerouslySetInnerHTML={{ __html: detail.description }}
          />
        )}

        {/* Location images */}
        {imageUrls.length > 0 && (
          <div className="flex flex-row flex-nowrap overflow-x-auto gap-1 py-1 px-0.5 scrollbar-purple">
            {imageUrls.map((img, index) => (
              <img
                key={img.id || index}
                src={img.url}
                alt={`位置图片 ${index + 1}`}
                className="h-[70px] w-auto flex-shrink-0 rounded object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            ))}
          </div>
        )}

        {/* Finish condition */}
        {detail.finishCondition && (
          <div className="mb-1.5 text-xs text-gray-400">
            <strong className="text-amber-400">完成条件:</strong> {detail.finishCondition}
          </div>
        )}

        {/* Reward */}
        {detail.reward && (
          <div className="mb-1.5 text-xs text-gray-400">
            <strong className="text-emerald-400">奖励:</strong> {detail.reward}
          </div>
        )}

        {/* Related quests */}
        {detail.relatedQuests && detail.relatedQuests.length > 0 && (
          <div className="mt-2 text-xs text-gray-400">
            <strong>相关任务:</strong>
            <ul className="mt-1 mb-0 pl-4">
              {detail.relatedQuests.map((q) => (
                <li
                  key={q.id}
                  className={q.isDone ? 'text-emerald-400' : 'text-gray-200'}
                >
                  {q.name} {q.isDone && '✓'}
                </li>
              ))}
            </ul>
          </div>
        )}


      </div>

      {/* Footer */}
      <div className="flex items-center justify-around p-[10px] border-t border-white/10 bg-black/20">
        <ActionButton
          icon="💬"
          label="评论"
          count={comments?.totalCommentCount}
          onClick={() => setShowComments(!showComments)}
          active={showComments}
        />
        <ActionButton icon="👍" label="点赞" />
        <ActionButton icon="📤" label="分享" />
      </div>

      {/* Comments panel */}
      {showComments && (
        <div className="max-h-[300px] overflow-auto border-t border-white/10">
          {loadingComments && (
            <div className="text-center text-gray-400 py-5">加载中...</div>
          )}
          {commentsError && (
            <div className="text-center text-red-500 py-5">{commentsError}</div>
          )}
          {comments && comments.listElements.length === 0 && (
            <div className="text-center text-gray-400 py-5">暂无评论</div>
          )}
          {comments && comments.listElements.length > 0 && (
            <div>
              {comments.listElements.map((comment) => (
                <div
                  key={comment.id}
                  className="p-3 border-b border-white/5"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <img
                      src={comment.authorHeadImageUrl}
                      alt=""
                      className="w-7 h-7 rounded-full"
                      onError={(e) => {
                        e.currentTarget.src =
                          "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle fill='%23666' cx='12' cy='12' r='12'/></svg>"
                      }}
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium text-gray-200">
                          {comment.authorName}
                        </span>
                        <span className="text-[10px] text-[#6b6375]">
                          {comment.commentInfo.ipLocation}
                        </span>
                      </div>
                      <div className="text-[10px] text-[#6b6375]">
                        {comment.commentInfo.publishTimeCaption}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-[#6b6375] text-xs">
                      <span>👍</span>
                      <span>{comment.commentInfo.praisesCount}</span>
                    </div>
                  </div>
                  <div
                    className="text-[13px] text-gray-300 leading-relaxed"
                    dangerouslySetInnerHTML={{
                      __html: comment.commentInfo.contentInHtml,
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
