import React, { useState } from 'react';
import { Award, CheckCircle2, MessageSquare, Send, ThumbsUp } from 'lucide-react';
import { CommunityPost, UserRole } from '../types/agrirent';

interface CommunityForumProps {
  posts: CommunityPost[];
  role: UserRole;
  onCreatePost: (title: string, body: string, tags: string[]) => void;
  onAddComment: (postId: string, body: string) => void;
  onUpvote: (postId: string) => void;
  onToggleResolve: (postId: string) => void;
}

export const CommunityForum: React.FC<CommunityForumProps> = ({
  posts,
  role,
  onCreatePost,
  onAddComment,
  onUpvote,
  onToggleResolve,
}) => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tagInput, setTagInput] = useState('Wheat, Advisory');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [activeTag, setActiveTag] = useState<string>('ALL');

  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags)));
  const filteredPosts =
    activeTag === 'ALL' ? posts : posts.filter((p) => p.tags.includes(activeTag));

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const tags = tagInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onCreatePost(title.trim(), body.trim(), tags.length ? tags : ['General']);
    setTitle('');
    setBody('');
  };

  const handleReply = (postId: string) => {
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;
    onAddComment(postId, text);
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-slate-800">Real-Time Farmer Community</h1>
          <p className="text-xs text-slate-500">
            Ask crop & equipment questions, upvote solutions, and get verified answers from Agri-Experts.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setActiveTag('ALL')}
            className={`text-xs px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
              activeTag === 'ALL'
                ? 'bg-[#8CC63F] text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className={`text-xs px-2.5 py-1 rounded-full font-semibold cursor-pointer ${
                activeTag === tag
                  ? 'bg-[#8CC63F] text-white'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* New Post */}
        <form
          onSubmit={handleSubmitPost}
          className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs space-y-3 h-fit"
        >
          <h2 className="text-sm font-bold text-slate-800">Ask the Community</h2>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Question title (e.g., Best time for drone spray?)"
            className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#8CC63F]"
          />
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Describe your crop, plot acreage, or machinery question..."
            className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#8CC63F]"
          />
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            placeholder="Tags (comma-separated)"
            className="w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-[#8CC63F]"
          />
          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-[#8CC63F] hover:bg-[#7ab332] text-white text-xs font-bold cursor-pointer"
          >
            Post Question
          </button>
        </form>

        {/* Feed */}
        <div className="lg:col-span-8 space-y-3">
          {filteredPosts.map((post) => (
            <div key={post.id} className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-bold text-slate-700">{post.authorName}</span>
                    {post.authorRole === 'EXPERT' && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold">
                        <Award className="w-3 h-3" /> Verified Agri-Expert
                      </span>
                    )}
                    <span>• {post.createdAt}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 mt-1">{post.title}</h3>
                </div>
                {post.resolved && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">{post.body}</p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {post.tags.map((t) => (
                    <span key={t} className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      #{t}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onUpvote(post.id)}
                    className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border cursor-pointer ${
                      post.upvotedByMe
                        ? 'bg-[#8CC63F]/15 border-[#8CC63F] text-[#5A8F1B] font-bold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" /> {post.upvotes}
                  </button>
                  <button
                    onClick={() => onToggleResolve(post.id)}
                    className="text-xs px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    {post.resolved ? 'Reopen' : 'Mark Resolved'}
                  </button>
                </div>
              </div>

              {/* Comments */}
              <div className="border-t border-slate-100 pt-3 space-y-2">
                {post.comments.map((c) => (
                  <div
                    key={c.id}
                    className={`p-2.5 rounded-lg text-xs ${
                      c.authorRole === 'EXPERT'
                        ? 'bg-emerald-50/80 border border-emerald-200/80'
                        : 'bg-slate-50 border border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-slate-800">{c.authorName}</span>
                      {c.authorRole === 'EXPERT' && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                          <Award className="w-3 h-3" /> Agri-Expert
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400">{c.createdAt}</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed">{c.body}</p>
                  </div>
                ))}

                <div className="flex items-center gap-2 pt-1">
                  <MessageSquare className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={replyDrafts[post.id] || ''}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                    placeholder={
                      role === 'EXPERT'
                        ? 'Reply with Verified Agri-Expert badge...'
                        : 'Write a reply...'
                    }
                    className="flex-1 text-xs border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-[#8CC63F]"
                  />
                  <button
                    onClick={() => handleReply(post.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#84AEB5] hover:bg-[#719ba3] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Reply
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
