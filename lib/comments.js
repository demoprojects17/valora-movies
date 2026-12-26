import { normalizeTitleKey } from "./premium.js";
import { isAdminUser } from "./admin.js";

export const MAX_COMMENT_LENGTH = 1000;
const LOCAL_COMMENTS_KEY = "rateio.comments.v1";
const LOCAL_LIKES_KEY = "rateio.commentLikes.v1";

export function buildTitleCommentKey(item) {
  if (!item || typeof item !== "object") return "";
  const tmdbId = Number(item.tmdbId);
  if (Number.isFinite(tmdbId) && tmdbId > 0) {
    const rawMedia = String(item.media || "").toLowerCase();
    const isTv =
      rawMedia === "tv" ||
      (!rawMedia &&
        (item.kind === "Series" ||
          item.kind === "Anime" ||
          item.category === "series" ||
          item.category === "anime"));
    return `tmdb:${isTv ? "tv" : "movie"}:${tmdbId}`;
  }
  const slug = normalizeTitleKey(item.title || "");
  if (!slug) return "";
  const year =
    String(item.year || item.date || "").match(/\b(19|20)\d{2}\b/)?.[0] || "";
  return year ? `title:${slug}:${year}` : `title:${slug}`;
}

export function sanitizeCommentBody(raw) {
  const cleaned = String(raw || "")
    .replace(/\r\n?/g, "\n")
    .trim();
  if (!cleaned) return "";
  return cleaned.slice(0, MAX_COMMENT_LENGTH);
}

export function getCommentAuthorName(user) {
  if (!user || typeof user !== "object") return "Member";
  const meta = user.user_metadata || {};
  const candidate =
    meta.display_name ||
    meta.nickname ||
    meta.full_name ||
    meta.name ||
    (typeof user.email === "string" ? user.email.split("@")[0] : "");
  const clean = String(candidate || "").trim();
  return clean ? clean.slice(0, 48) : "Member";
}

export function getCommentAuthorAvatar(user) {
  if (!user || typeof user !== "object") return null;
  const meta = user.user_metadata || {};
  const url = meta.avatar_url || meta.picture || null;
  return typeof url === "string" && url.trim() ? url.trim() : null;
}

export function canDeleteComment(comment, user) {
  if (!comment || !user) return false;
  if (isAdminUser(user)) return true;
  return Boolean(comment.user_id && user.id && comment.user_id === user.id);
}

export function formatCommentTime(iso, nowMs = Date.now()) {
  const ts = Date.parse(iso || "");
  if (!Number.isFinite(ts)) return "";
  const diffSec = Math.max(0, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 45) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d`;
  const diffMo = Math.floor(diffDay / 30);
  if (diffMo < 12) return `${diffMo}mo`;
  const diffYr = Math.floor(diffDay / 365);
  return `${diffYr}y`;
}

export function buildCommentTree(flatComments = [], sortMode = "best") {
  const safe = Array.isArray(flatComments) ? flatComments : [];
  const byId = new Map();
  const roots = [];

  for (const c of safe) {
    if (!c || !c.id) continue;
    byId.set(c.id, {
      ...c,
      likes_count: Number(c.likes_count) || 0,
      replies: [],
    });
  }

  for (const node of byId.values()) {
    if (node.parent_id && byId.has(node.parent_id)) {
      byId.get(node.parent_id).replies.push(node);
    } else {
      roots.push(node);
    }
  }

  const timeOf = (n) => Date.parse(n.created_at || "") || 0;
  const sortRoots = (a, b) => {
    if (sortMode === "oldest") return timeOf(a) - timeOf(b);
    if (sortMode === "newest") return timeOf(b) - timeOf(a);
    const likeDiff = (b.likes_count || 0) - (a.likes_count || 0);
    if (likeDiff !== 0) return likeDiff;
    return timeOf(b) - timeOf(a);
  };
  const sortReplies = (a, b) => {
    if (sortMode === "best") {
      const likeDiff = (b.likes_count || 0) - (a.likes_count || 0);
      if (likeDiff !== 0) return likeDiff;
    }
    return timeOf(a) - timeOf(b);
  };

  const sortRecursive = (list, cmp) => {
    list.sort(cmp);
    for (const item of list) {
      if (item.replies.length) sortRecursive(item.replies, sortReplies);
    }
  };

  sortRecursive(roots, sortRoots);
  return roots;
}

export function countSubtreeReplies(node) {
  if (!node?.replies?.length) return 0;
  return node.replies.reduce(
    (sum, child) => sum + 1 + countSubtreeReplies(child),
    0,
  );
}

function isMissingTableError(error) {
  if (!error) return false;
  const code = String(error.code || "");
  const msg = String(error.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    code === "42703" ||
    ((msg.includes("title_comments") || msg.includes("title_comment_likes")) &&
      (msg.includes("does not exist") ||
        msg.includes("schema cache") ||
        msg.includes("could not find")))
  );
}

function readLocalJson(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : fallback;
    return parsed && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

export async function fetchTitleComments(client, titleKey, userId = null) {
  if (!titleKey) return { comments: [], likedIds: new Set(), source: "none" };
  if (client) {
    try {
      const { data, error } = await client
        .from("title_comments")
        .select(
          "id, title_key, parent_id, user_id, author_name, author_avatar, author_premium, rating, likes_count, body, created_at",
        )
        .eq("title_key", titleKey)
        .order("created_at", { ascending: false })
        .limit(200);
      if (!error) {
        const list = Array.isArray(data) ? data : [];
        let likedIds = new Set();
        if (userId && list.length) {
          const { data: likeRows, error: likeErr } = await client
            .from("title_comment_likes")
            .select("comment_id")
            .eq("user_id", userId)
            .in(
              "comment_id",
              list.map((c) => c.id),
            );
          if (!likeErr && Array.isArray(likeRows)) {
            likedIds = new Set(likeRows.map((r) => r.comment_id));
          }
        }
        return { comments: list, likedIds, source: "cloud" };
      }
      if (!isMissingTableError(error)) {
        throw error;
      }
    } catch (error) {
      if (!isMissingTableError(error)) {
        const local = readLocalJson(LOCAL_COMMENTS_KEY, {})[titleKey] || [];
        const localLikes = readLocalJson(LOCAL_LIKES_KEY, {});
        return {
          comments: Array.isArray(local) ? local : [],
          likedIds: new Set(Object.keys(localLikes).filter((k) => localLikes[k])),
          source: "local",
          error: error?.message || "Failed to load comments",
        };
      }
    }
  }
  const local = readLocalJson(LOCAL_COMMENTS_KEY, {})[titleKey];
  const localLikes = readLocalJson(LOCAL_LIKES_KEY, {});
  return {
    comments: Array.isArray(local) ? local : [],
    likedIds: new Set(Object.keys(localLikes).filter((k) => localLikes[k])),
    source: "local",
    needsSetup: true,
  };
}

export async function postTitleComment(
  client,
  { titleKey, parentId = null, user, body, rating = null, isPremium = false },
) {
  const cleanBody = sanitizeCommentBody(body);
  if (!titleKey || !cleanBody) {
    throw new Error("Please write a comment first.");
  }
  if (!user || !user.id) {
    throw new Error("Please sign in to post a comment.");
  }
  const numericRating =
    !parentId &&
    rating !== null &&
    rating !== undefined &&
    Number(rating) > 0
      ? Number(Number(rating).toFixed(1))
      : null;

  const payload = {
    title_key: titleKey,
    parent_id: parentId || null,
    user_id: user.id,
    author_name: getCommentAuthorName(user),
    author_avatar: getCommentAuthorAvatar(user),
    author_premium: Boolean(isPremium),
    rating: numericRating,
    body: cleanBody,
  };

  if (client && (!parentId || !String(parentId).startsWith("local-"))) {
    const { data, error } = await client
      .from("title_comments")
      .insert(payload)
      .select(
        "id, title_key, parent_id, user_id, author_name, author_avatar, author_premium, rating, likes_count, body, created_at",
      )
      .single();
    if (!error && data) {
      return { comment: data, source: "cloud" };
    }
    if (error && !isMissingTableError(error)) {
      throw new Error(error.message || "Could not post comment.");
    }
  }

  const localComment = {
    ...payload,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    likes_count: 0,
    created_at: new Date().toISOString(),
  };
  const store = readLocalJson(LOCAL_COMMENTS_KEY, {});
  const prev = Array.isArray(store[titleKey]) ? store[titleKey] : [];
  store[titleKey] = [localComment, ...prev].slice(0, 200);
  writeLocalJson(LOCAL_COMMENTS_KEY, store);
  return { comment: localComment, source: "local", needsSetup: true };
}

export async function toggleCommentLike(
  client,
  { commentId, titleKey, userId, currentlyLiked },
) {
  if (!commentId || !userId) {
    throw new Error("Please sign in to like comments.");
  }
  const nextLiked = !currentlyLiked;
  if (client && !String(commentId).startsWith("local-")) {
    const op = nextLiked
      ? client
          .from("title_comment_likes")
          .insert({ comment_id: commentId, user_id: userId })
      : client
          .from("title_comment_likes")
          .delete()
          .eq("comment_id", commentId)
          .eq("user_id", userId);
    const { error } = await op;
    if (!error) return { liked: nextLiked, source: "cloud" };
    if (!isMissingTableError(error)) {
      throw new Error(error.message || "Could not update like.");
    }
  }

  const likesMap = readLocalJson(LOCAL_LIKES_KEY, {});
  if (nextLiked) likesMap[commentId] = true;
  else delete likesMap[commentId];
  writeLocalJson(LOCAL_LIKES_KEY, likesMap);

  if (titleKey) {
    const store = readLocalJson(LOCAL_COMMENTS_KEY, {});
    const list = Array.isArray(store[titleKey]) ? store[titleKey] : [];
    store[titleKey] = list.map((c) =>
      c.id === commentId
        ? {
            ...c,
            likes_count: Math.max(
              0,
              (Number(c.likes_count) || 0) + (nextLiked ? 1 : -1),
            ),
          }
        : c,
    );
    writeLocalJson(LOCAL_COMMENTS_KEY, store);
  }
  return { liked: nextLiked, source: "local" };
}

export async function deleteTitleComment(client, { id, titleKey }) {
  if (!id) return;
  if (client && !String(id).startsWith("local-")) {
    const { error } = await client.from("title_comments").delete().eq("id", id);
    if (!error) return { source: "cloud" };
    if (!isMissingTableError(error)) {
      throw new Error(error.message || "Could not delete comment.");
    }
  }
  if (titleKey) {
    const store = readLocalJson(LOCAL_COMMENTS_KEY, {});
    const prev = Array.isArray(store[titleKey]) ? store[titleKey] : [];
    const removeIds = new Set([id]);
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
    store[titleKey] = prev.filter((c) => !removeIds.has(c.id));
    writeLocalJson(LOCAL_COMMENTS_KEY, store);
  }
  return { source: "local" };
}
