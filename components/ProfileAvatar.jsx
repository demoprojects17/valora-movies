"use client";
import { useState } from "react";
import { upgradeAvatarUrl } from "../lib/avatar";
export default function ProfileAvatar({ user, fallback }) {
  const rawUrl = user?.user_metadata?.avatar_url;
  const url = upgradeAvatarUrl(rawUrl, 384);
  const [failed, setFailed] = useState("");
  return typeof url === "string" && url && failed !== url ? (
    <img src={url} alt="" onError={() => setFailed(url)} />
  ) : (
    fallback
  );
}
