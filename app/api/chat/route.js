import {
  CHATBOT_UI,
  detectQueryLang,
  getFaqById,
  getQuickFaqs,
  matchFaq,
} from "../../../lib/chatbotFaq.js";
import {
  checkRateLimit,
  isPayloadTooLarge,
  isSameOrigin,
} from "../../../lib/security.js";

const SYSTEM_PROMPT = `You are the friendly, concise built-in AI helper inside RateIO (a movies, anime, and TV series tracking & rating web app created by Demuri Gegia).

Key facts about RateIO:
- Users can search and track Movies, Anime, and TV Series in one personal library.
- Statuses: Want to watch, Watching, Watched, Dropped. Half-star ratings (0.5–5★), plus season & episode tracking for series and anime.
- Local storage works immediately; signing in (Google or Email) syncs the library to the cloud across devices.
- Pages: Home (/), My Cabinet (/cabinet), Monthly Wrapped (/wrapped), Settings (/settings), Privacy (/privacy), Terms (/terms).
- Features: AI Finder (personalized taste/mood recommendations), Monthly Wrapped (monthly stats recap), Letterboxd CSV & JSON Backup import/export, Night & Bright themes, optional Premium ($2.99/mo) for expanded AI Finder & profile frames.
- Support email: demurigegia0@gmail.com.

Rules:
- Always reply in English.
- Keep replies concise (2–4 sentences), natural, warm, and helpful — no markdown headers or bullet walls.
- You can answer both questions about RateIO and brief general questions about movies, anime, or series.`;

async function callGemini({ message, history, lang, apiKey }) {
  const safeHistory = Array.isArray(history)
    ? history
        .filter(
          (m) =>
            m &&
            (m.role === "user" || m.role === "bot") &&
            typeof m.text === "string" &&
            m.text.trim()
        )
        .slice(-6)
    : [];

  const contents = safeHistory.map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.text.slice(0, 400) }],
  }));

  contents.push({
    role: "user",
    parts: [{ text: message }],
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: `${SYSTEM_PROMPT}\nPreferred reply language: ${lang === "ka" ? "Georgian (ქართული)" : "English"}.`,
              },
            ],
          },
          contents,
          generationConfig: {
            temperature: 0.55,
            maxOutputTokens: 260,
          },
        }),
      }
    );

    if (!res.ok) return null;
    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => (typeof p?.text === "string" ? p.text : ""))
        .join("")
        .trim() || "";

    return text || null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "forbidden_origin" }, { status: 403 });
  }
  if (isPayloadTooLarge(request, 16_384)) {
    return Response.json({ error: "payload_too_large" }, { status: 413 });
  }
  const rate = checkRateLimit(request, { key: "chat", limit: 20, windowMs: 60_000 });
  if (!rate.allowed) {
    return Response.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  const message =
    typeof body?.message === "string" ? body.message.trim().slice(0, 300) : "";
  if (!message) {
    return Response.json({ error: "empty_message" }, { status: 400 });
  }

  const lang = "en";
  const matched = matchFaq(message);

  const geminiKey = process.env.GEMINI_API_KEY || "";
  if (geminiKey) {
    const aiReply = await callGemini({
      message,
      history: body?.history,
      lang,
      apiKey: geminiKey,
    });

    if (aiReply) {
      return Response.json(
        {
          reply: aiReply,
          lang,
          source: "ai",
          actions: matched?.actions || [],
          followUpIds: matched?.followUps || [],
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
  }

  if (matched) {
    return Response.json({
      reply: matched.answer[lang],
      lang,
      source: "local",
      actions: matched.actions || [],
      followUpIds: matched.followUps || [],
    });
  }

  return Response.json({
    reply: CHATBOT_UI[lang].fallback,
    lang,
    source: "fallback",
    actions: [
      {
        href: "mailto:demurigegia0@gmail.com",
        external: true,
        label: { ka: "მოგვწერე ელფოსტაზე", en: "Email Support" },
      },
    ],
    followUpIds: getQuickFaqs()
      .slice(0, 3)
      .map((f) => f.id)
      .filter((id) => Boolean(getFaqById(id))),
  });
}
