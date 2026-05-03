import { createPortal } from 'react-dom'
import type { CommentListResponse } from '@/api/landmarks'

interface CommentModalProps {
  isOpen: boolean
  onClose: () => void
  comments: CommentListResponse | null
  loading: boolean
  error: string | null
  landmarkName: string
}

export function CommentModal({
  isOpen,
  onClose,
  comments,
  loading,
  error,
  landmarkName,
}: CommentModalProps) {
  if (!isOpen) return null

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-lg mx-4 bg-[#1e1428] rounded-xl shadow-2xl border border-white/10 max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h2 className="text-lg font-bold text-gray-200">
            评论 - {landmarkName}
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-200 transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading && (
            <div className="text-center text-gray-400 py-8">加载中...</div>
          )}

          {error && (
            <div className="text-center text-red-500 py-8">{error}</div>
          )}

          {comments && comments.listElements.length === 0 && (
            <div className="text-center text-gray-400 py-8">暂无评论</div>
          )}

          {comments && comments.listElements.length > 0 && (
            <div className="space-y-3">
              {comments.listElements.map((comment) => (
                <div
                  key={comment.id}
                  className="p-3 bg-white/5 rounded-lg"
                >
                  <div className="flex items-start gap-3">
                    <img
                      src={comment.authorHeadImageUrl}
                      alt=""
                      className="w-10 h-10 rounded-full flex-shrink-0"
                      onError={(e) => {
                        e.currentTarget.src =
                          "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle fill='%23666' cx='12' cy='12' r='12'/></svg>"
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-gray-200">
                          {comment.authorName}
                        </span>
                        <span className="text-xs text-[#6b6375]">
                          {comment.commentInfo.ipLocation}
                        </span>
                      </div>
                      <div
                        className="text-sm text-gray-300 leading-relaxed"
                        dangerouslySetInnerHTML={{
                          __html: comment.commentInfo.contentInHtml,
                        }}
                      />
                      <div className="flex items-center gap-3 mt-2 text-xs text-[#6b6375]">
                        <span>{comment.commentInfo.publishTimeCaption}</span>
                        <span className="flex items-center gap-1">
                          👍 {comment.commentInfo.praisesCount}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-white/10 text-center text-xs text-[#6b6375]">
          共 {comments?.totalCommentCount || 0} 条评论
        </div>
      </div>
    </div>,
    document.body
  )
}
