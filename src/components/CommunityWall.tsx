import React, { useRef, useState } from 'react';
import { Heart, ImagePlus, MessageCircle, Send, X } from 'lucide-react';
import type { CommunityPost } from '../types';
import { formatRelativeTime, resizeImageFileToDataUrl } from '../utils/storage';
import { SceneArtwork } from './WatercolorArtwork';

interface CommunityWallProps {
  posts: CommunityPost[];
  onToggleLike: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onCreatePost: (caption: string, imageDataUrl?: string) => void;
}

export const CommunityWall: React.FC<CommunityWallProps> = ({
  posts,
  onToggleLike,
  onAddComment,
  onCreatePost,
}) => {
  const [visibleCount, setVisibleCount] = useState(3);
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>('post-1');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [newCaption, setNewCaption] = useState('');
  const [newPostImage, setNewPostImage] = useState<string | undefined>(undefined);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const displayedPosts = posts.slice(0, visibleCount);
  const hasMore = visibleCount < posts.length;

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await resizeImageFileToDataUrl(file);
    setNewPostImage(url);
  };

  const handlePublishPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaption.trim()) return;
    onCreatePost(newCaption.trim(), newPostImage);
    setNewCaption('');
    setNewPostImage(undefined);
  };

  const handleCommentSubmit = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const text = (commentDrafts[postId] ?? '').trim();
    if (!text) return;
    onAddComment(postId, text);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header + Composer */}
      <div className="rounded-3xl border border-white/80 bg-white/60 p-6 shadow-sm backdrop-blur-md sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#8F6522]">
          Shared Gratitude Stream
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-[#23334B] sm:text-3xl">
          Community Wall of Sunshine
        </h1>
        <p className="mt-1 text-sm text-[#47586B]">
          Celebrate ordinary joys together with thoughtful snapshots and warm encouragement.
        </p>

        <form onSubmit={handlePublishPost} className="mt-5 space-y-3">
          <textarea
            rows={2}
            value={newCaption}
            onChange={(e) => setNewCaption(e.target.value)}
            placeholder="Share something bright from your day..."
            className="w-full rounded-2xl border border-white/90 bg-white/92 px-4 py-3 text-sm text-[#23334B] placeholder:text-slate-400 focus:border-[#DFAD58] focus:outline-none"
          />

          {newPostImage && (
            <div className="relative inline-block">
              <img
                src={newPostImage}
                alt="Attachment preview"
                className="h-28 w-40 rounded-2xl object-cover shadow-sm"
              />
              <button
                type="button"
                onClick={() => setNewPostImage(undefined)}
                className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#23334B] text-white shadow cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/90 bg-white/90 px-4 text-xs font-semibold text-[#23334B] shadow-sm hover:bg-white cursor-pointer"
              >
                <ImagePlus className="h-4 w-4 text-[#7D9D82]" />
                Add Photo
              </button>
            </div>

            <button
              type="submit"
              disabled={!newCaption.trim()}
              className="btn-piece-primary inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-sm font-semibold cursor-pointer"
            >
              <Send className="h-4 w-4 text-white" />
              Share Sunshine
            </button>
          </div>
        </form>
      </div>

      {/* Posts Feed */}
      <div className="space-y-5">
        {displayedPosts.map((post) => {
          const isCommentsOpen = openCommentsPostId === post.id;
          return (
            <article
              key={post.id}
              className="overflow-hidden rounded-3xl border border-white/90 bg-white/92 p-5 shadow-[0_8px_24px_rgba(39,58,84,0.08)] backdrop-blur-md sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: post.avatarColor }}
                  >
                    {post.initials}
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-[#23334B]">{post.author}</h2>
                    <p className="text-xs text-[#64748B]">{formatRelativeTime(post.createdAt)}</p>
                  </div>
                </div>
              </div>

              <p className="mt-3 text-base leading-relaxed text-[#23334B]">{post.caption}</p>

              {(post.imageDataUrl || post.sceneId) && (
                <div className="mt-4 aspect-[16/9] w-full overflow-hidden rounded-2xl bg-slate-100">
                  {post.imageDataUrl ? (
                    <img
                      src={post.imageDataUrl}
                      alt={post.caption}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    post.sceneId && <SceneArtwork sceneId={post.sceneId} />
                  )}
                </div>
              )}

              {/* Actions Row */}
              <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => onToggleLike(post.id)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-sm font-medium text-[#23334B] hover:bg-slate-100 cursor-pointer"
                >
                  <Heart
                    className={`h-4 w-4 ${
                      post.likedByMe ? 'fill-[#D95B5B] text-[#D95B5B]' : 'text-slate-500'
                    }`}
                  />
                  <span className="tabular-nums">{post.likes} Likes</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setOpenCommentsPostId(isCommentsOpen ? null : post.id)
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3 text-sm font-medium text-[#56677B] hover:bg-slate-100 cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span className="tabular-nums">
                    {post.comments.length} Comment{post.comments.length === 1 ? '' : 's'}
                  </span>
                </button>
              </div>

              {/* Comments Drawer */}
              {isCommentsOpen && (
                <div className="mt-3 space-y-3 rounded-2xl bg-slate-50/90 p-4">
                  {post.comments.map((comment) => (
                    <div key={comment.id} className="text-sm">
                      <span className="font-semibold text-[#23334B]">{comment.author} </span>
                      <span className="text-[#56677B]">{comment.text}</span>
                    </div>
                  ))}

                  <form
                    onSubmit={(e) => handleCommentSubmit(e, post.id)}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={commentDrafts[post.id] ?? ''}
                      onChange={(e) =>
                        setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                      }
                      placeholder="Write a warm note..."
                      className="min-h-[40px] flex-1 rounded-full border border-slate-200 bg-white px-3.5 text-sm text-[#23334B] focus:border-[#DFAD56] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="min-h-[40px] rounded-full bg-[#23334B] px-4 text-xs font-semibold text-white hover:bg-[#1A2639] cursor-pointer"
                    >
                      Reply
                    </button>
                  </form>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 4)}
            className="btn-piece-primary min-h-[44px] rounded-full px-8 text-sm font-semibold cursor-pointer"
          >
            View More
          </button>
        </div>
      )}
    </div>
  );
};
