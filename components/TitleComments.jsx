"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "./Icon";
import ProfileAvatar from "./ProfileAvatar";
import { upgradeAvatarUrl } from "../lib/avatar";
import {
  MAX_COMMENT_LENGTH,
  buildCommentTree,
  buildTitleCommentKey,
  canDeleteComment,
  countSubtreeReplies,
  deleteTitleComment,
  fetchTitleComments,
  formatCommentTime,
  postTitleComment,
  toggleCommentLike,
} from "../lib/comments";
import { getSupabaseClient } from "../lib/useVelora";

const SORT_OPTIONS = [
  { id: "best", label: "Best" },
  { id: "newest", label: "Newest" },
  { id: "oldest", label: "Oldest" },
];

function CommentNode({
  node,
  depth = 0,
  user,
  likedIds,
  collapsedIds,
  replyToId,
  replyDraft,
  posting,
  deletingId,
  onToggleCollapse,
  onToggleLike,
  onStartReply,
  onCancelReply,
  onChangeReplyDraft,
  onSubmitReply,
  onDelete,
  onSignIn,
}) {
  const isCollapsed = collapsedIds.has(node.id);
  const isLiked = likedIds.has(node.id);
  const avatarSrc = upgradeAvatarUrl(node.author_avatar);
  const initial = (node.author_name || "M")[0].toUpperCase();
  const removable = canDeleteComment(node, user);
  const hiddenCount = countSubtreeReplies(node);
  const hasReplies = node.replies && node.replies.length > 0;
  const isReplyingHere = replyToId === node.id;

  return (
    <li
      className={`td-thread-item${depth > 0 ? " is-reply" : ""}${isCollapsed ? " is-collapsed" : ""}`}
    >
      <div className="td-thread-row">
        <div className="td-thread-rail">
          <span className="td-thread-avatar">
            {avatarSrc ? <img src={avatarSrc} alt="" /> : <span>{initial}</span>}
          </span>
          {!isCollapsed && (hasReplies || isReplyingHere) && (
            <button
              type="button"
              className="td-thread-line"
              aria-label="Collapse thread"
              onClick={() => onToggleCollapse(node.id)}
            />
          )}
        </div>

        <div className="td-thread-main">
          <div className="td-thread-meta">
            <button
              type="button"
              className="td-thread-collapse"
              aria-expanded={!isCollapsed}
              aria-label={isCollapsed ? "Expand comment" : "Collapse comment"}
              onClick={() => onToggleCollapse(node.id)}
            >
              {isCollapsed ? "[+]" : "[–]"}
            </button>
            <strong className="td-thread-author">{node.author_name}</strong>
            {node.author_premium && (
              <span
                className="td-thread-badge-gold"
                title="Premium member"
                aria-label="Premium member"
              >
                <Icon name="crownFill" size={12} />
              </span>
            )}
            {node.rating != null && Number(node.rating) > 0 && (
              <span className="td-thread-badge-rating">
                <Icon name="starFill" size={10} />
                <span>{Number(node.rating).toFixed(1)}</span>
              </span>
            )}
            <span className="td-thread-dot" aria-hidden="true">
              ·
            </span>
            <span className="td-thread-time">
              {formatCommentTime(node.created_at)}
            </span>
            {isCollapsed && hiddenCount > 0 && (
              <span className="td-thread-hidden-count">
                ({hiddenCount} {hiddenCount === 1 ? "reply" : "replies"})
              </span>
            )}
          </div>

          {!isCollapsed && (
            <>
              <p className="td-thread-body">{node.body}</p>
              <div className="td-thread-actions">
                <button
                  type="button"
                  className={`td-thread-like${isLiked ? " is-liked" : ""}`}
                  aria-pressed={isLiked}
                  onClick={() => {
                    if (!user) onSignIn?.();
                    else onToggleLike(node);
                  }}
                >
                  <Icon name="heart" size={14} />
                  <span>{node.likes_count || 0}</span>
                </button>
                <button
                  type="button"
                  className="td-thread-action-btn"
                  onClick={() => {
                    if (!user) onSignIn?.();
                    else if (isReplyingHere) onCancelReply();
                    else onStartReply(node.id);
                  }}
                >
                  Reply
                </button>
                {removable && (
                  <button
                    type="button"
                    className="td-thread-action-btn is-danger"
                    disabled={deletingId === node.id}
                    onClick={() => onDelete(node)}
                  >
                    Delete
                  </button>
                )}
              </div>

              {isReplyingHere && user && (
                <form
                  className="td-reply-box"
                  onSubmit={(e) => {
                    e.preventDefault();
                    onSubmitReply(node.id);
                  }}
                >
                  <textarea
                    className="td-thread-textarea"
                    rows={2}
                    autoFocus
                    maxLength={MAX_COMMENT_LENGTH}
                    placeholder={`Reply to ${node.author_name}...`}
                    value={replyDraft}
                    onChange={(e) => onChangeReplyDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                        e.preventDefault();
                        onSubmitReply(node.id);
                      } else if (e.key === "Escape") {
                        onCancelReply();
                      }
                    }}
                    disabled={posting}
                  />
                  <div className="td-reply-foot">
                    <button
                      type="button"
                      className="td-reply-cancel"
                      onClick={onCancelReply}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="td-reply-submit"
                      disabled={posting || !replyDraft.trim()}
                    >
                      {posting ? "Posting..." : "Reply"}
                    </button>
                  </div>
                </form>
              )}

              {hasReplies && (
                <ul className="td-thread-children">
                  {node.replies.map((child) => (
                    <CommentNode
                      key={child.id}
                      node={child}
                      depth={depth + 1}
                      user={user}
                      likedIds={likedIds}
                      collapsedIds={collapsedIds}
                      replyToId={replyToId}
                      replyDraft={replyDraft}
                      posting={posting}
                      deletingId={deletingId}
                      onToggleCollapse={onToggleCollapse}
                      onToggleLike={onToggleLike}
                      onStartReply={onStartReply}
                      onCancelReply={onCancelReply}
                      onChangeReplyDraft={onChangeReplyDraft}
                      onSubmitReply={onSubmitReply}
                      onDelete={onDelete}
                      onSignIn={onSignIn}
                    />
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </li>
  );
}

export default function TitleComments({
  item,
  user,
  isPremium = false,
  personalRating = null,
  onSignIn,
}) {
  const titleKey = buildTitleCommentKey(item);
  const [comments, setComments] = useState([]);
  const [likedIds, setLikedIds] = useState(() => new Set());
  const [collapsedIds, setCollapsedIds] = useState(() => new Set());
  const [sortMode, setSortMode] = useState("best");
  const [loading, setLoading] = useState(true);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [replyToId, setReplyToId] = useState(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [posting, setPosting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setReplyToId(null);
    setReplyDraft("");
    const client = getSupabaseClient();
    fetchTitleComments(client, titleKey, user?.id || null)
      .then((res) => {
        if (!active) return;
        setComments(res.comments || []);
        setLikedIds(res.likedIds || new Set());
      })
      .catch(() => {
        if (!active) return;
        setComments([]);
        setLikedIds(new Set());
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [titleKey, user?.id]);

  const tree = useMemo(
    () => buildCommentTree(comments, sortMode),
    [comments, sortMode],
  );

  async function handleTopSubmit(e) {
    e?.preventDefault?.();
    if (!draft.trim() || posting) return;
    setPosting(true);
    setError("");
    try {
      const client = getSupabaseClient();
      const { comment } = await postTitleComment(client, {
        titleKey,
        user,
        body: draft,
        rating: personalRating,
        isPremium,
      });
      setComments((prev) => [comment, ...prev]);
      setDraft("");
      setComposerOpen(false);
    } catch (err) {
      setError(err?.message || "Could not post comment.");
    } finally {
      setPosting(false);
    }
  }

  async function handleReplySubmit(parentId) {
    if (!replyDraft.trim() || posting) return;
    setPosting(true);
    setError("");
    try {
      const client = getSupabaseClient();
      const { comment } = await postTitleComment(client, {
        titleKey,
        parentId,
        user,
        body: replyDraft,
        isPremium,
      });
      setComments((prev) => [...prev, comment]);
      setReplyDraft("");
      setReplyToId(null);
    } catch (err) {
      setError(err?.message || "Could not post reply.");
    } finally {
      setPosting(false);
    }
  }

  async function handleToggleLike(comment) {
    if (!user?.id) return;
    const currentlyLiked = likedIds.has(comment.id);
    const delta = currentlyLiked ? -1 : 1;
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (currentlyLiked) next.delete(comment.id);
      else next.add(comment.id);
      return next;
    });
    setComments((prev) =>
      prev.map((c) =>
        c.id === comment.id
          ? { ...c, likes_count: Math.max(0, (Number(c.likes_count) || 0) + delta) }
          : c,
      ),
    );
    try {
      const client = getSupabaseClient();
      await toggleCommentLike(client, {
        commentId: comment.id,
        titleKey,
        userId: user.id,
        currentlyLiked,
      });
    } catch {
      // Revert optimistic toggle if network fails
      setLikedIds((prev) => {
        const next = new Set(prev);
        if (currentlyLiked) next.add(comment.id);
        else next.delete(comment.id);
        return next;
      });
      setComments((prev) =>
        prev.map((c) =>
          c.id === comment.id
            ? { ...c, likes_count: Math.max(0, (Number(c.likes_count) || 0) - delta) }
            : c,
        ),
      );
    }
  }

  async function handleDelete(comment) {
    if (!comment?.id || deletingId) return;
    setDeletingId(comment.id);
    setError("");
    try {
      const client = getSupabaseClient();
      await deleteTitleComment(client, { id: comment.id, titleKey });
      setComments((prev) => {
        const removeIds = new Set([comment.id]);
        let changed = true;
        while (changed) {
          changed = false;
          for (const c of prev) {
            if (c.parent_id && removeIds.has(c.parent_id) && !removeIds.has(c.id)) {
              removeIds.add(c.id);
              changed = true;
            }
          }
        }
        return prev.filter((c) => !removeIds.has(c.id));
      });
    } catch (err) {
      setError(err?.message || "Could not delete comment.");
    } finally {
      setDeletingId(null);
    }
  }

  function handleToggleCollapse(id) {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <section className="td-comments td-thread-section" aria-label="Comments">
      <div className="td-thread-topbar">
        <h3 className="td-thread-heading">
          {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
        </h3>
        <div
          className="td-thread-sort"
          role="tablist"
          aria-label="Sort comments"
        >
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={sortMode === opt.id}
              className={sortMode === opt.id ? "is-active" : ""}
              onClick={() => setSortMode(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {user ? (
        composerOpen ? (
          <form className="td-thread-composer" onSubmit={handleTopSubmit}>
            <span className="td-thread-avatar">
              <ProfileAvatar user={user} fallback={(user.email || "U")[0]} />
            </span>
            <div className="td-thread-composer-col">
              <textarea
                className="td-thread-textarea"
                rows={3}
                autoFocus
                maxLength={MAX_COMMENT_LENGTH}
                placeholder={`Write a comment about ${item?.title || "this title"}...`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    void handleTopSubmit();
                  }
                }}
                disabled={posting}
              />
              <div className="td-reply-foot">
                <span className="td-thread-char">
                  {draft.length} / {MAX_COMMENT_LENGTH}
                </span>
                <div className="td-reply-btns">
                  <button
                    type="button"
                    className="td-reply-cancel"
                    onClick={() => {
                      setComposerOpen(false);
                      setDraft("");
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="td-reply-submit"
                    disabled={posting || !draft.trim()}
                  >
                    {posting ? "Posting..." : "Post comment"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <button
            type="button"
            className="td-thread-bar-cta"
            onClick={() => setComposerOpen(true)}
          >
            Write a comment about {item?.title || "this title"}…
          </button>
        )
      ) : (
        <button
          type="button"
          className="td-thread-bar-cta"
          onClick={onSignIn}
        >
          Log in or sign up to leave a comment
        </button>
      )}

      {error && (
        <div className="td-comment-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="td-thread-empty">Loading comments…</p>
      ) : tree.length === 0 ? (
        <p className="td-thread-empty">
          No comments yet. Be the first to start the discussion.
        </p>
      ) : (
        <ul className="td-thread-list">
          {tree.map((node) => (
            <CommentNode
              key={node.id}
              node={node}
              depth={0}
              user={user}
              likedIds={likedIds}
              collapsedIds={collapsedIds}
              replyToId={replyToId}
              replyDraft={replyDraft}
              posting={posting}
              deletingId={deletingId}
              onToggleCollapse={handleToggleCollapse}
              onToggleLike={handleToggleLike}
              onStartReply={(id) => {
                setReplyToId(id);
                setReplyDraft("");
              }}
              onCancelReply={() => {
                setReplyToId(null);
                setReplyDraft("");
              }}
              onChangeReplyDraft={setReplyDraft}
              onSubmitReply={handleReplySubmit}
              onDelete={handleDelete}
              onSignIn={onSignIn}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
