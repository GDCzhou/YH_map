import { useState, useEffect, useCallback } from 'react'
import type { LandmarkDetailResponse, CommentListResponse } from '@/api/landmarks'
import { getLocalIconPath, fetchLandmarkComments, fetchBilibiliCover } from '@/api/landmarks'
import { CommentModal } from './CommentModal'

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

export function LandmarkPopup({ detail, landmarkId, onLocate }: LandmarkPopupProps) {
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState<CommentListResponse | null>(null)
  const [loadingComments, setLoadingComments] = useState(false)
  const [commentsError, setCommentsError] = useState<string | null>(null)
  const [videoCover, setVideoCover] = useState<string | null>(null)

  // Fetch video cover when video URL exists but cover is not available
  useEffect(() => {
    if (detail.landmarkMetaVideoUrl && !detail.landmarkMetaVideoCoverImageUrl) {
      fetchBilibiliCover(detail.landmarkMetaVideoUrl).then(setVideoCover)
    }
  }, [detail.landmarkMetaVideoUrl, detail.landmarkMetaVideoCoverImageUrl])

  const loadComments = useCallback(async () => {
    setLoadingComments(true)
    setCommentsError(null)
    try {
      const data = await fetchLandmarkComments(landmarkId)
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

  // 获取视频封面URL，通过代理解决403问题
  const getVideoCoverUrl = () => {
    const url = detail.landmarkMetaVideoCoverImageUrl || videoCover || ''
    if (!url) return ''
    // 统一替换 hdslb 域名为代理路径
    return url.replace(/https?:\/\/i\d+\.hdslb\.com/, '/bilibili-img')
  }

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

        {/* Location video */}
        {detail.landmarkMetaVideoUrl && detail.landmarkMetaVideoCoverImageUrl && (
          <div className="mt-2 rounded overflow-hidden">
            <a
              href={detail.landmarkMetaVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block relative"
            >
              <img
                src={getVideoCoverUrl()}
                alt="视频封面"
                className="w-full h-[120px] object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            </a>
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

      {/* Comment Modal */}
      <CommentModal
        isOpen={showComments}
        onClose={() => setShowComments(false)}
        comments={comments}
        loading={loadingComments}
        error={commentsError}
        landmarkName={detail.name}
      />
    </div>
  )
}
