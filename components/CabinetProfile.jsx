"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import SettingsOverview from "./SettingsOverview";
import MonthlyWrappedBanner from "./MonthlyWrapped";
import ProfileAvatar from "./ProfileAvatar";
import AvatarCropper from "./AvatarCropper";
import { normalizeAvatar, upgradeAvatarUrl } from "../lib/avatar";
import {
  AVATAR_FRAMES,
  PREMIUM_ART_FRAMES,
  getAvatarFrameMeta,
  readStoredAvatarFrame,
  writeLocalAvatarFrame,
} from "../lib/avatarFrames";
import { upgradeTmdbImage } from "../lib/media";
import { isAdminUser } from "../lib/admin";

export default function CabinetProfile({
  showSettings = false,
  onUpdate,
  user,
  isPremium = false,
  onOpenPremium,
  onOpenAiFinder,
  items,
  lang,
  syncState,
  syncLabel,
  sync,
  updateProfile,
  updateAvatarFrame,
  uploadAvatar,
  uploadCover,
  onLogout,
  exportBackup,
  onImport,
  onLetterboxd,
  onLanguage,
  onSignIn,
  onReset,
}) {
  const w = (en, ka) => (lang === "ka" ? ka : en);
  const isAdmin = isAdminUser(user);
  const name =
    user?.user_metadata?.display_name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split("@")[0] ||
    w("Local collection", "ადგილობრივი კოლექცია");
  const [edit, setEdit] = useState(false),
    [draft, setDraft] = useState(""),
    [draftEmail, setDraftEmail] = useState(""),
    [draftPassword, setDraftPassword] = useState(""),
    [draftConfirm, setDraftConfirm] = useState(""),
    [showPass, setShowPass] = useState(false),
    [showConfirm, setShowConfirm] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const openEditProfile = () => {
    if (!user) return onSignIn();
    setDraft(name);
    setDraftEmail(user?.email || "");
    setDraftPassword("");
    setDraftConfirm("");
    setShowPass(false);
    setShowConfirm(false);
    setError("");
    setNotice("");
    setEdit(true);
  };
  const editDialog = useRef(null);
  const customDialog = useRef(null);
  const photoPreviewDialog = useRef(null);
  const photoInput = useRef(null);
  const coverInput = useRef(null);
  const [coverBusy, setCoverBusy] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [cropFile, setCropFile] = useState(null);
  const [coverCrop, setCoverCrop] = useState(null);
  const [photoPreviewOpen, setPhotoPreviewOpen] = useState(false);
  const [avatarFrame, setAvatarFrame] = useState("none");
  const [profileSheet, setProfileSheet] = useState(null);
  const [draftFrame, setDraftFrame] = useState("none");
  const [frameBusy, setFrameBusy] = useState(false);
  useEffect(() => {
    setAvatarFrame(readStoredAvatarFrame(user, isPremium));
  }, [user?.id, user?.user_metadata?.avatar_frame, isPremium]);
  const activeFrameMeta = getAvatarFrameMeta(avatarFrame);
  const draftFrameMeta = getAvatarFrameMeta(draftFrame);
  const draftLocked = Boolean(draftFrameMeta?.premium && !isPremium);
  useEffect(() => setCoverCrop(null), [user?.id]);
  useEffect(() => setCropFile(null), [user?.id]);
  useEffect(() => {
    if (edit && editDialog.current) {
      editDialog.current.showModal();
      editDialog.current.querySelector("input")?.focus();
    }
  }, [edit]);
  useEffect(() => {
    const dlg = customDialog.current;
    if (profileSheet && dlg && !dlg.open) {
      dlg.showModal();
      dlg.querySelector(".p-custom-card")?.focus({ preventScroll: true });
    } else if (!profileSheet && dlg?.open) {
      dlg.close();
    }
  }, [profileSheet]);
  useEffect(() => {
    const dlg = photoPreviewDialog.current;
    if (photoPreviewOpen && dlg && !dlg.open) {
      dlg.showModal();
      dlg.querySelector(".p-lightbox-card")?.focus({ preventScroll: true });
    } else if (!photoPreviewOpen && dlg?.open) {
      dlg.close();
    }
  }, [photoPreviewOpen]);
  const rated = items.filter((i) => i.rating);
  const average = rated.length
    ? (rated.reduce((n, i) => n + Number(i.rating), 0) / rated.length).toFixed(
        1,
      )
    : "–";
  const stats = [
    [items.length, w("Saved titles", "შენახული სათაური"), "bookmark"],
    [
      items.filter((i) => i.status === "seen").length,
      w("Watched", "ნანახი"),
      "film",
    ],
    [
      items.filter((i) => i.status === "watching").length,
      w("Watching", "ვუყურებ"),
      "tv",
    ],
    [average, w("Average rating", "საშუალო შეფასება"), "spark"],
  ];
  const actions = (
    <>
      <button className="link" onClick={onImport}>
        {w("Import backup", "სარეზერვო იმპორტი")}
      </button>
      <button className="link" onClick={onLetterboxd}>
        {w("Import", "იმპორტი")} <Icon name="plus" size={13} />
      </button>
    </>
  );
  return (
    <section
      id="profileDlg"
      className={showSettings ? "settings-profile" : undefined}
      aria-label={w("Personal cabinet", "პირადი კაბინეტი")}
    >
      {!showSettings && <div className="p-cover">
        {user?.user_metadata?.cover_url ? <img className="profile-cover-image" src={user.user_metadata.cover_url} alt=""/> : <div className="profile-art" />}
        <span className="p-cover-caption">
          {w("Your personal story space", "შენი ამბების პირადი სივრცე")}
        </span>
      </div>}
      <div className={showSettings ? "c-hero" : undefined}><div className={showSettings ? "c-hero-copy" : undefined}>
      {showSettings && <span className="c-eyebrow">{w("Your personal movie journal", "შენი პირადი კინოჟურნალი")}</span>}
      <div className="p-identity">
        <div
          className={`profile-photo-control${isPremium ? " is-premium" : ""}${activeFrameMeta?.image ? " has-art-frame" : ""}`}
        >
          {isPremium && !activeFrameMeta?.image && (
            <span className="p-avatar-crown" aria-hidden="true">
              <Icon name="crownFill" size={22} />
            </span>
          )}
          <button
            type="button"
            className={`p-avatar${activeFrameMeta?.image ? " is-art-frame" : avatarFrame !== "none" ? ` avatar-frame-${avatarFrame}` : ""}`}
            disabled={photoBusy}
            aria-label={w("View profile photo", "პროფილის ფოტოს ნახვა")}
            onClick={() => setPhotoPreviewOpen(true)}
          >
            <span className="p-avatar-inner">
              <ProfileAvatar
                user={user}
                fallback={user ? name.charAt(0).toUpperCase() : "R"}
              />
            </span>
            {activeFrameMeta?.image && (
              <img
                className="avatar-art-frame"
                src={activeFrameMeta.image}
                alt=""
                aria-hidden="true"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            )}
          </button>
          <input
            ref={photoInput}
            id="avatarFile"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif,image/heic,image/heif,.heic,.heif"
            hidden
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              setPhotoError("");
              try {
                setPhotoBusy(true);
                setCropFile(await normalizeAvatar(file));
              } catch (error) {
                setPhotoError(error.message);
              } finally {
                setPhotoBusy(false);
              }
            }}
          />
        </div>
        <div className="p-name">
          <div className="p-name-row">
            <h2>{name}</h2>
            {isPremium && (
              <span className="p-premium-badge">
                <Icon name="crownFill" size={12} />
                <span>Premium</span>
              </span>
            )}
          </div>
          <p id="profEmail">
            {user?.email ||
              w("Stored on this device", "შენახულია ამ მოწყობილობაზე")}
            {user?.created_at &&
              ` · ${w("Member since", "წევრი")} ${new Date(user.created_at).getFullYear()}`}
          </p>
        </div>
        <button
          type="button"
          className="p-badge p-profile-edit-btn"
          onClick={() => {
            setDraftFrame(avatarFrame);
            setProfileSheet("menu");
          }}
        >
          <Icon name="pencil" size={13} />
          {w("Edit profile", "პროფილის შეცვლა")}
        </button>
      </div>
      {showSettings && <><p className="c-hero-intro">{w("Good stories stay with you. Keep them all in one place.", "კარგი ისტორიები გრჩება. შეინახე ყველა მათგანი ერთ სივრცეში.")}</p><button className="c-edit" onClick={openEditProfile}><Icon name="settings" size={15}/>{w("Edit profile", "პროფილის რედაქტირება")}</button><span className="c-member-since">RATEIO · {user?.created_at ? new Date(user.created_at).getFullYear() : w("LOCAL COLLECTION", "ადგილობრივი კოლექცია")}</span></>}
      </div>{showSettings && <div className="c-hero-art" aria-hidden="true">{["/assets/releases/resident-evil.jpg", "https://image.tmdb.org/t/p/original/iISM36voS1E8gX9BM0DVK0kgi3E.jpg", "https://image.tmdb.org/t/p/original/kVp4PsyB8V839mGQjkn6kevBwKV.jpg"].map((poster, index) => <div key={poster} className={`c-poster c-poster-${["one","two","three"][index]}`}><img src={poster} alt=""/></div>)}</div>}</div>
      <input ref={coverInput} type="file" hidden accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif,image/heic,image/heif,.heic,.heif" aria-label={w("Cover photo", "ბანერის ფოტო")} onChange={async (event) => { const file = event.target.files?.[0]; event.target.value = ""; if (!file) return; setPhotoError(""); setCoverBusy(true); try { const banner = document.querySelector("#profileDlg .p-cover"); setCoverCrop({ file: await normalizeAvatar(file), aspect: banner ? banner.clientWidth / banner.clientHeight : 6 }); } catch (error) { setPhotoError(error.message); } finally { setCoverBusy(false); } }}/>
      {photoError && (
        <p className="avatar-error" role="alert">
          {photoError}
        </p>
      )}
      <div className="stats profile-stats">
        {stats.map(([count, label, icon]) => (
          <div className="stat" key={icon}>
            <div className="profile-stat-icon">
              <Icon name={icon} size={18} />
            </div>
            <div>
              <b>{count}</b>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>
      {showSettings && (
        <>
          <MonthlyWrappedBanner
            items={items}
            lang={lang}
            userName={name}
            user={user}
            activeFrameMeta={activeFrameMeta}
            avatarFrame={avatarFrame}
          />
          <SettingsOverview items={items} lang={lang} onUpdate={onUpdate}/>
          <div className="c-settings-heading" id="cabinet-settings"><span className="c-eyebrow">{w("Everything under your control", "ყველაფერი შენს კონტროლშია")}</span><h2>{w("Account and settings", "ანგარიში და პარამეტრები")}</h2></div>
          <div className="p-columns">
            <div>
              <section className="p-panel">
                <div className="p-panel-head">
                  <h2>
                    <Icon name="settings" size={17} />
                    {w("Personal information", "პირადი ინფორმაცია")}
                  </h2>
                  <button
                    className="link"
                    disabled={!user}
                    onClick={openEditProfile}
                  >
                    {w("Edit", "რედაქტირება")} <Icon name="arrow" size={13} />
                  </button>
                </div>
                <div className="p-row">
                  <span>{w("Name", "სახელი")}</span>
                  <strong>{name}</strong>
                </div>
                <div className="p-row">
                  <span>{w("Email", "ელფოსტა")}</span>
                  <strong>{user?.email || "–"}</strong>
                </div>
                <div className="p-row">
                  <span>{w("Password", "პაროლი")}</span>
                  <button className="link" disabled={!user} onClick={onReset}>
                    {w("Reset password", "პაროლის აღდგენა")}{" "}
                    <Icon name="arrow" size={13} />
                  </button>
                </div>
                <div className="p-row">
                  <span>{w("Membership", "გამოწერა")}</span>
                  {isPremium ? (
                    <button
                      type="button"
                      className="link"
                      onClick={onOpenAiFinder}
                    >
                      <Icon name="crownFill" size={13} />
                      {w("Premium · AI Finder", "Premium · AI მრჩეველი")}{" "}
                      <Icon name="arrow" size={13} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="link"
                      onClick={onOpenPremium}
                    >
                      {w("Upgrade to Premium", "გახდი Premium")}{" "}
                      <Icon name="arrow" size={13} />
                    </button>
                  )}
                </div>
                {!user && (
                  <button className="primary" onClick={onSignIn}>
                    {w(
                      "Sign in to sync your library",
                      "შედი ანგარიშში ბიბლიოთეკის სინქრონიზაციისთვის",
                    )}
                  </button>
                )}
              </section>
              {isAdmin && (
                <section className="p-panel">
                  <div className="p-panel-head">
                    <h2>
                      <Icon name="grid" size={17} />
                      {w("Settings", "პარამეტრები")}
                    </h2>
                    <span className="p-admin-badge">
                      {w("Admin", "ადმინი")}
                    </span>
                  </div>
                  <div className="p-row">
                    <div>
                      {w("Interface language", "ინტერფეისის ენა")}
                      <p>
                        {w(
                          "Choose your preferred language",
                          "აირჩიე შენთვის მოსახერხებელი ენა",
                        )}
                      </p>
                    </div>
                    <div
                      className="p-language"
                      role="group"
                      aria-label={w("Interface language", "ინტერფეისის ენა")}
                    >
                      {["ka", "en"].map((l) => (
                        <button
                          key={l}
                          aria-pressed={lang === l}
                          className={lang === l ? "active" : ""}
                          onClick={() => onLanguage(l)}
                        >
                          {l === "ka" ? "ქარ" : "EN"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-row">
                    <div>
                      {w("Backup", "სარეზერვო ასლი")}
                      <p>
                        {w(
                          "Download your collection as JSON",
                          "ჩამოტვირთე შენი კოლექცია JSON ფორმატში",
                        )}
                      </p>
                    </div>
                    <button className="profile-button" onClick={exportBackup}>
                      {w("Export", "ექსპორტი")}
                      <Icon name="arrow" size={13} />
                    </button>
                  </div>
                  <div className="p-row">
                    <span>{w("Import collections", "კოლექციის იმპორტი")}</span>
                    <div className="profile-imports">{actions}</div>
                  </div>
                </section>
              )}
            </div>
            <div>
              {isAdmin && (
                <section className="p-panel">
                  <div className="p-panel-head">
                    <h2>
                      <Icon name="check" size={17} />
                      {w("Synchronization", "სინქრონიზაცია")}
                    </h2>
                    <div className="p-sync-meta">
                      <span className="p-admin-badge">
                        {w("Admin", "ადმინი")}
                      </span>
                      <span
                        id="profStatus"
                        className={`p-sync-status ${syncState === "err" ? "error" : ""}`}
                      >
                        {syncLabel}
                      </span>
                    </div>
                  </div>
                  <p className="p-sync-text">
                    {w(
                      "Your movies, ratings and episode progress stay with you across devices.",
                      "შენი ბიბლიოთეკა შენთანაა — ფილმები, შეფასებები და სერიების პროგრესი ყველა მოწყობილობაზე.",
                    )}
                  </p>
                  <div className="p-row">
                    <span>{w("Saved titles", "შენახული სათაურები")}</span>
                    <strong id="profCount">{items.length}</strong>
                  </div>
                  <div className="p-device">
                    <strong>
                      {w(
                        "Continue on another device",
                        "გააგრძელე სხვა მოწყობილობაზე",
                      )}
                    </strong>
                    <p>
                      {w(
                        "Open RateIO on your phone or another browser and sign in with the same email.",
                        "გახსენი RateIO ტელეფონზე ან სხვა ბრაუზერში და შედი იმავე ელფოსტით. შენი კოლექცია ავტომატურად გამოჩნდება.",
                      )}
                    </p>
                  </div>
                  <button
                    id="profSyncBtn"
                    className="profile-button"
                    style={{ width: "100%" }}
                    disabled={!user || syncState === "saving"}
                    onClick={sync}
                  >
                    <Icon name="check" size={14} />
                    {w("Sync again", "ხელახლა სინქრონიზაცია")}
                  </button>
                </section>
              )}
              <section className="p-panel">
                <div className="p-panel-head">
                  <h2>
                    <Icon name="clock" size={17} />
                    {w("Recently added", "ბოლოს დამატებული")}
                  </h2>
                </div>
                {items
                  .slice(-3)
                  .reverse()
                  .map((i) => (
                    <div className="p-activity" key={i.id}>
                      <div className="p-thumb">
                        {i.poster ? (
                          <img
                            src={upgradeTmdbImage(i.poster, "w780")}
                            alt=""
                            loading="lazy"
                          />
                        ) : (
                          <Icon name="film" />
                        )}
                      </div>
                      <div className="p-activity-title">
                        {i.title}
                        <p>
                          {i.kind === "Film"
                            ? w("Movie", "ფილმი")
                            : w("Season", "სეზონი") +
                              " " +
                              (i.season || 1) +
                              " · " +
                              w("Episode", "სერია") +
                              " " +
                              (i.episode ?? 1)}
                          {i.rating ? ` · ★ ${i.rating}/10` : ""}
                        </p>
                      </div>
                    </div>
                  ))}
                {!items.length && (
                  <p className="p-sync-text">
                    {w(
                      "Your collection is empty.",
                      "შენი კოლექცია ჯერ ცარიელია.",
                    )}
                  </p>
                )}
              </section>
            </div>
          </div>
          <div className="p-account-footer">
            <p>
              {w("Your collection is personal.", "შენი კოლექცია პერსონალურია.")}
            </p>
            <button
              id="profLogoutBtn"
              disabled={!user}
              className="profile-button p-logout"
              onClick={onLogout}
            >
              {w("Log out", "ანგარიშიდან გამოსვლა")}
              <Icon name="arrow" size={14} />
            </button>
          </div>
        </>
      )}
      {coverCrop && <AvatarCropper file={coverCrop.file} coverAspect={coverCrop.aspect} lang={lang} onClose={() => setCoverCrop(null)} onSave={async (file, crop) => { setCoverBusy(true); try { return await uploadCover(file, crop); } finally { setCoverBusy(false); } }}/>}
      {cropFile && (
        <AvatarCropper
          file={cropFile}
          lang={lang}
          onClose={() => setCropFile(null)}
          onSave={async (file, crop) => {
            setPhotoBusy(true);
            try {
              return await uploadAvatar(file, crop);
            } finally {
              setPhotoBusy(false);
            }
          }}
        />
      )}
      {edit && (
        <dialog
          ref={editDialog}
          onCancel={(e) => {
            if (busy) e.preventDefault();
            else setEdit(false);
          }}
          onClick={(e) => {
            if (busy || e.target !== e.currentTarget) return;
            const r = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom
            )
              setEdit(false);
          }}
          className="profile-edit"
          aria-label={w("Edit profile", "პროფილის რედაქტირება")}
        >
          <div className="pe-head">
            <div>
              <h2>{w("Edit profile", "პროფილის რედაქტირება")}</h2>
              <p className="pe-sub">
                {w(
                  "Update your name, email address, or password.",
                  "განაახლე შენი სახელი, ელფოსტა ან პაროლი.",
                )}
              </p>
            </div>
            <button
              type="button"
              className="pe-close"
              disabled={busy}
              aria-label={w("Close", "დახურვა")}
              onClick={() => setEdit(false)}
            >
              <Icon name="close" size={16} />
            </button>
          </div>
          <form
            className="pe-form"
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              setNotice("");
              if (draftPassword && draftPassword.length < 8) {
                setError(
                  w(
                    "New password must be at least 8 characters.",
                    "ახალი პაროლი მინიმუმ 8 სიმბოლო უნდა იყოს.",
                  ),
                );
                return;
              }
              if (draftPassword && draftPassword !== draftConfirm) {
                setError(
                  w("Passwords do not match.", "პაროლები არ ემთხვევა."),
                );
                return;
              }
              setBusy(true);
              try {
                const result = await updateProfile({
                  name: draft,
                  email: draftEmail,
                  password: draftPassword,
                });
                if (result) {
                  if (result.emailChanged) {
                    setDraftPassword("");
                    setDraftConfirm("");
                    setNotice(
                      w(
                        "Saved! Check your email to confirm the new address.",
                        "შენახულია! ახალი ელფოსტის დასადასტურებლად შეამოწმე ფოსტა.",
                      ),
                    );
                  } else {
                    setEdit(false);
                  }
                }
              } catch (err) {
                setError(err.message);
              } finally {
                setBusy(false);
              }
            }}
          >
            <label className="pe-field">
              <span>{w("Full name", "სახელი და გვარი")}</span>
              <input
                autoFocus
                required
                maxLength={60}
                value={draft}
                onChange={(e) => {
                  setError("");
                  setDraft(e.target.value);
                }}
              />
            </label>
            <label className="pe-field">
              <span>{w("Email", "ელფოსტა")}</span>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={draftEmail}
                onChange={(e) => {
                  setError("");
                  setDraftEmail(e.target.value);
                }}
              />
            </label>
            <div className="pe-divider" />
            <div className="pe-field">
              <div className="pe-label-row">
                <label htmlFor="peNewPassword">
                  {w("New password", "ახალი პაროლი")}
                </label>
                {onReset && (
                  <button
                    type="button"
                    className="pe-reset-link"
                    disabled={busy}
                    onClick={() => {
                      setEdit(false);
                      onReset();
                    }}
                  >
                    {w("Reset password", "პაროლის აღდგენა")}{" "}
                    <Icon name="arrow" size={12} />
                  </button>
                )}
              </div>
              <div className="pe-pass-wrap">
                <input
                  id="peNewPassword"
                  type={showPass ? "text" : "password"}
                  minLength={draftPassword ? 8 : undefined}
                  autoComplete="new-password"
                  placeholder={w(
                    "Leave blank to keep current",
                    "დატოვე ცარიელი, თუ არ ცვლი",
                  )}
                  value={draftPassword}
                  onChange={(e) => {
                    setError("");
                    setDraftPassword(e.target.value);
                  }}
                />
                <button
                  type="button"
                  className="pe-eye"
                  aria-label={
                    showPass
                      ? w("Hide password", "პაროლის დამალვა")
                      : w("Show password", "პაროლის ჩვენება")
                  }
                  onClick={() => setShowPass((v) => !v)}
                >
                  <Icon name={showPass ? "eyeOff" : "eye"} size={17} />
                </button>
              </div>
            </div>
            <div className="pe-field">
              <label htmlFor="peConfirmPassword">
                {w("Confirm new password", "გაიმეორე ახალი პაროლი")}
              </label>
              <div className="pe-pass-wrap">
                <input
                  id="peConfirmPassword"
                  type={showConfirm ? "text" : "password"}
                  required={Boolean(draftPassword)}
                  minLength={draftPassword ? 8 : undefined}
                  autoComplete="new-password"
                  placeholder={w(
                    "Repeat new password",
                    "გაიმეორე ახალი პაროლი",
                  )}
                  value={draftConfirm}
                  onChange={(e) => {
                    setError("");
                    setDraftConfirm(e.target.value);
                  }}
                />
                <button
                  type="button"
                  className="pe-eye"
                  aria-label={
                    showConfirm
                      ? w("Hide password", "პაროლის დამალვა")
                      : w("Show password", "პაროლის ჩვენება")
                  }
                  onClick={() => setShowConfirm((v) => !v)}
                >
                  <Icon name={showConfirm ? "eyeOff" : "eye"} size={17} />
                </button>
              </div>
            </div>
            {error && (
              <p className="pe-alert error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="pe-alert success" role="status">
                {notice}
              </p>
            )}
            <div className="pe-actions">
              <button
                type="button"
                className="pe-cancel"
                disabled={busy}
                onClick={() => setEdit(false)}
              >
                {w("Cancel", "გაუქმება")}
              </button>
              <button type="submit" className="pe-save" disabled={busy}>
                {busy
                  ? w("Saving…", "ინახება…")
                  : w("Save changes", "ცვლილებების შენახვა")}
              </button>
            </div>
          </form>
        </dialog>
      )}
      {profileSheet && (
        <dialog
          ref={customDialog}
          className="p-custom-dlg"
          aria-labelledby="pCustomTitle"
          onCancel={(e) => {
            e.preventDefault();
            setProfileSheet(null);
          }}
          onClick={(e) => {
            if (e.target === customDialog.current) setProfileSheet(null);
          }}
        >
          <div className="p-custom-card" tabIndex={-1}>
            <div className="p-custom-head">
              <div className="p-custom-title-row">
                {profileSheet === "frames" && (
                  <button
                    type="button"
                    className="p-custom-icon-btn"
                    aria-label={w("Back", "უკან")}
                    onClick={() => setProfileSheet("menu")}
                  >
                    <Icon name="chevronLeft" size={16} />
                  </button>
                )}
                <div>
                  <h3 id="pCustomTitle">
                    {profileSheet === "frames"
                      ? w("Choose avatar frame", "ჩარჩოს დაყენება")
                      : w("Edit profile", "პროფილის შეცვლა")}
                  </h3>
                  <p>
                    {profileSheet === "frames"
                      ? w(
                          "Pick a frame that highlights your avatar",
                          "აირჩიე ჩარჩო, რომელიც შენს ავატარს გამოარჩევს",
                        )
                      : w(
                          "Customize your photo, cover banner or avatar frame",
                          "შეცვალე ფოტო, ბანერი ან დააყენე გამორჩეული ჩარჩო",
                        )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="p-custom-icon-btn"
                aria-label={w("Close", "დახურვა")}
                onClick={() => setProfileSheet(null)}
              >
                <Icon name="close" size={16} />
              </button>
            </div>

            {profileSheet === "menu" ? (
              <div className="p-custom-options">
                <button
                  type="button"
                  className="p-custom-option"
                  disabled={photoBusy}
                  onClick={() => {
                    setProfileSheet(null);
                    if (!user) {
                      onSignIn();
                      return;
                    }
                    setTimeout(() => photoInput.current?.click(), 0);
                  }}
                >
                  <span className="p-custom-art" aria-hidden="true">
                    <svg
                      width="92"
                      height="92"
                      viewBox="0 0 84 84"
                      fill="none"
                    >
                      <circle
                        cx="40"
                        cy="40"
                        r="31"
                        fill="currentColor"
                        fillOpacity="0.06"
                        stroke="currentColor"
                        strokeOpacity="0.42"
                        strokeWidth="1.6"
                      />
                      <circle
                        cx="40"
                        cy="32"
                        r="7.5"
                        stroke="currentColor"
                        strokeOpacity="0.82"
                        strokeWidth="2.1"
                      />
                      <path
                        d="M27.5 52.5c1.8-6.4 6.6-9.5 12.5-9.5s10.7 3.1 12.5 9.5"
                        stroke="currentColor"
                        strokeOpacity="0.82"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="61"
                        cy="60"
                        r="12"
                        className="p-art-badge-bg"
                        stroke="currentColor"
                        strokeOpacity="0.34"
                        strokeWidth="1.3"
                      />
                      <rect
                        x="54.5"
                        y="55.5"
                        width="13"
                        height="9.5"
                        rx="2.2"
                        stroke="currentColor"
                        strokeOpacity="0.86"
                        strokeWidth="1.5"
                      />
                      <path
                        d="M58 55.5l1.2-2h3.6l1.2 2"
                        stroke="currentColor"
                        strokeOpacity="0.86"
                        strokeWidth="1.4"
                        strokeLinejoin="round"
                      />
                      <circle
                        cx="61"
                        cy="60.3"
                        r="2.2"
                        stroke="currentColor"
                        strokeOpacity="0.86"
                        strokeWidth="1.4"
                      />
                    </svg>
                  </span>
                  <strong>{w("Change photo", "ფოტოს შეცვლა")}</strong>
                  <span className="p-custom-opt-sub">
                    {w("Profile avatar", "პროფილის ავატარი")}
                  </span>
                </button>
                <button
                  type="button"
                  className="p-custom-option"
                  disabled={coverBusy}
                  onClick={() => {
                    setProfileSheet(null);
                    if (!user) {
                      onSignIn();
                      return;
                    }
                    setTimeout(() => coverInput.current?.click(), 0);
                  }}
                >
                  <span className="p-custom-art p-custom-art-cover" aria-hidden="true">
                    <svg
                      width="148"
                      height="92"
                      viewBox="0 0 134 84"
                      fill="none"
                    >
                      <defs>
                        <clipPath id="pCoverClip">
                          <rect x="4" y="9" width="126" height="66" rx="10" />
                        </clipPath>
                      </defs>
                      <g clipPath="url(#pCoverClip)">
                        <rect
                          x="4"
                          y="9"
                          width="126"
                          height="66"
                          rx="10"
                          fill="currentColor"
                          fillOpacity="0.06"
                        />
                        <path
                          d="M4 22h126M4 33h126M4 44h126M4 55h126M22 9v48M40 9v48M58 9v48M76 9v48M94 9v48M112 9v48"
                          stroke="currentColor"
                          strokeOpacity="0.1"
                          strokeWidth="1"
                        />
                        <path
                          d="M4 46c22-18 46-12 68-4s42-6 58-18v33H4V46Z"
                          fill="currentColor"
                          fillOpacity="0.07"
                        />
                        <rect
                          x="4"
                          y="56"
                          width="126"
                          height="19"
                          fill="currentColor"
                          fillOpacity="0.1"
                        />
                        <circle
                          cx="25"
                          cy="55"
                          r="13.5"
                          className="p-art-badge-bg"
                          stroke="currentColor"
                          strokeOpacity="0.28"
                          strokeWidth="1.4"
                        />
                      </g>
                      <rect
                        x="4"
                        y="9"
                        width="126"
                        height="66"
                        rx="10"
                        stroke="currentColor"
                        strokeOpacity="0.4"
                        strokeWidth="1.5"
                      />
                      <rect
                        x="58.5"
                        y="33.5"
                        width="17"
                        height="17"
                        rx="3.5"
                        stroke="currentColor"
                        strokeOpacity="0.88"
                        strokeWidth="1.8"
                      />
                      <path
                        d="M64.5 44.5l7.2-7.2 2.4 2.4-7.2 7.2-3.2.8.8-3.2Z"
                        fill="currentColor"
                        fillOpacity="0.16"
                        stroke="currentColor"
                        strokeOpacity="0.92"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <strong>
                    {coverBusy
                      ? w("Uploading…", "იტვირთება…")
                      : w("Change cover", "ბანერის შეცვლა")}
                  </strong>
                  <span className="p-custom-opt-sub">
                    {w("Cabinet banner", "კაბინეტის ბანერი")}
                  </span>
                </button>
                <button
                  type="button"
                  className="p-custom-option"
                  onClick={() => {
                    setDraftFrame(avatarFrame);
                    setProfileSheet("frames");
                  }}
                >
                  <span className="p-custom-art" aria-hidden="true">
                    <svg
                      width="92"
                      height="92"
                      viewBox="0 0 84 84"
                      fill="none"
                    >
                      <circle
                        cx="42"
                        cy="42"
                        r="31"
                        fill="currentColor"
                        fillOpacity="0.05"
                        stroke="currentColor"
                        strokeOpacity="0.62"
                        strokeWidth="1.8"
                      />
                      <circle
                        cx="42"
                        cy="42"
                        r="25"
                        stroke="currentColor"
                        strokeOpacity="0.42"
                        strokeWidth="1.4"
                      />
                      <path
                        d="M42 11l3 5.5-3 2-3-2 3-5.5ZM42 73l3-5.5-3-2-3 2 3 5.5ZM11 42l5.5-3 2 3-2 3L11 42ZM73 42l-5.5-3-2 3 2 3L73 42Z"
                        fill="currentColor"
                        fillOpacity="0.22"
                        stroke="currentColor"
                        strokeOpacity="0.6"
                        strokeWidth="1.1"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M20.5 20.5l4.2 1.8M63.5 20.5l-4.2 1.8M20.5 63.5l4.2-1.8M63.5 63.5l-4.2-1.8"
                        stroke="currentColor"
                        strokeOpacity="0.48"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <path
                        d="M44 29l2.4 7.6L54 39l-7.6 2.4L44 49l-2.4-7.6L34 39l7.6-2.4L44 29Z"
                        stroke="currentColor"
                        strokeOpacity="0.88"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M32 45l1.3 3.7 3.7 1.3-3.7 1.3L32 55l-1.3-3.7L27 50l3.7-1.3L32 45Z"
                        stroke="currentColor"
                        strokeOpacity="0.72"
                        strokeWidth="1.5"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <strong>{w("Set frame", "ჩარჩოს დაყენება")}</strong>
                  <span className="p-custom-opt-sub">
                    {w("Avatar frames", "ავატარის ჩარჩოები")}
                  </span>
                </button>
              </div>
            ) : (
              <div className="p-frame-picker">
                <div className="p-frame-preview-box">
                  <div
                    className={`p-frame-preview-wrap${isPremium ? " is-premium" : ""}${draftFrameMeta?.image ? " has-art-frame" : ""}`}
                  >
                    {isPremium && !draftFrameMeta?.image && (
                      <span className="p-avatar-crown" aria-hidden="true">
                        <Icon name="crownFill" size={22} />
                      </span>
                    )}
                    <div
                      className={`p-avatar p-frame-preview-avatar${draftFrameMeta?.image ? " is-art-frame" : draftFrame !== "none" ? ` avatar-frame-${draftFrame}` : ""}`}
                    >
                      <span className="p-avatar-inner">
                        <ProfileAvatar
                          user={user}
                          fallback={user ? name.charAt(0).toUpperCase() : "R"}
                        />
                      </span>
                      {draftFrameMeta?.image && (
                        <img
                          className="avatar-art-frame"
                          src={draftFrameMeta.image}
                          alt=""
                          aria-hidden="true"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      )}
                    </div>
                  </div>
                  <div className="p-frame-preview-meta">
                    <span className="p-frame-preview-label">
                      {w(draftFrameMeta.en, draftFrameMeta.ka)}
                    </span>
                    {draftFrameMeta?.premium && (
                      <span className="p-frame-prem-tag">
                        <Icon name="crownFill" size={11} />
                        Premium
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-frame-sections">
                  <div className="p-frame-sec-head">
                    <span>{w("Color frames", "ფერადი ჩარჩოები")}</span>
                  </div>
                  <div
                    className="p-frame-grid"
                    role="radiogroup"
                    aria-label={w("Color avatar frames", "ფერადი ჩარჩოები")}
                  >
                    {AVATAR_FRAMES.map((frame) => {
                      const active = draftFrame === frame.id;
                      return (
                        <button
                          key={frame.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`p-frame-item${active ? " active" : ""}`}
                          onClick={() => setDraftFrame(frame.id)}
                        >
                          <span
                            className={`p-frame-swatch${frame.id !== "none" ? ` avatar-frame-${frame.id}` : ""}`}
                          >
                            {user ? name.charAt(0).toUpperCase() : "R"}
                          </span>
                          <span className="p-frame-name">
                            {w(frame.en, frame.ka)}
                          </span>
                          {active && (
                            <span className="p-frame-check" aria-hidden="true">
                              <Icon name="check" size={12} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-frame-sec-head is-premium">
                    <Icon name="crownFill" size={13} />
                    <span>
                      {w("Premium frames", "Premium ჩარჩოები")}
                    </span>
                    {!isPremium && (
                      <span className="p-frame-lock-hint">
                        {w("Premium only", "მხოლოდ Premium")}
                      </span>
                    )}
                  </div>
                  <div
                    className="p-frame-grid p-frame-grid-art"
                    role="radiogroup"
                    aria-label={w("Premium avatar frames", "Premium ჩარჩოები")}
                  >
                    {PREMIUM_ART_FRAMES.map((frame) => {
                      const active = draftFrame === frame.id;
                      return (
                        <button
                          key={frame.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`p-frame-item p-frame-item-art${active ? " active" : ""}${!isPremium ? " is-locked" : ""}`}
                          onClick={() => setDraftFrame(frame.id)}
                        >
                          <span className="p-frame-art-swatch">
                            <span className="p-frame-art-core">
                              {user ? name.charAt(0).toUpperCase() : "R"}
                            </span>
                            <img
                              className="avatar-art-frame"
                              src={frame.image}
                              alt=""
                              aria-hidden="true"
                            />
                          </span>
                          <span className="p-frame-name">
                            {w(frame.en, frame.ka)}
                          </span>
                          {!isPremium ? (
                            <span className="p-frame-lock" aria-hidden="true">
                              <Icon name="lock" size={10} />
                            </span>
                          ) : active ? (
                            <span className="p-frame-check" aria-hidden="true">
                              <Icon name="check" size={12} />
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-custom-actions">
                  <button
                    type="button"
                    className="pe-cancel"
                    disabled={frameBusy}
                    onClick={() => setProfileSheet(null)}
                  >
                    {w("Cancel", "გაუქმება")}
                  </button>
                  {draftLocked ? (
                    <button
                      type="button"
                      className="pe-save"
                      onClick={() => {
                        setProfileSheet(null);
                        onOpenPremium?.();
                      }}
                    >
                      <Icon name="crownFill" size={14} />
                      <span>
                        {w("Unlock with Premium", "გახსენი Premium-ით")}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="pe-save"
                      disabled={frameBusy}
                      onClick={async () => {
                        setFrameBusy(true);
                        try {
                          const saved = updateAvatarFrame
                            ? await updateAvatarFrame(draftFrame)
                            : writeLocalAvatarFrame(draftFrame);
                          setAvatarFrame(saved);
                          setProfileSheet(null);
                        } catch {
                          const saved = writeLocalAvatarFrame(draftFrame);
                          setAvatarFrame(saved);
                          setProfileSheet(null);
                        } finally {
                          setFrameBusy(false);
                        }
                      }}
                    >
                      {frameBusy
                        ? w("Saving…", "ინახება…")
                        : w("Save frame", "ჩარჩოს შენახვა")}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </dialog>
      )}
      {photoPreviewOpen && (
        <dialog
          ref={photoPreviewDialog}
          className="p-photo-lightbox"
          aria-label={w("Profile photo", "პროფილის ფოტო")}
          onCancel={(e) => {
            e.preventDefault();
            setPhotoPreviewOpen(false);
          }}
          onClick={(e) => {
            if (e.target === photoPreviewDialog.current) {
              setPhotoPreviewOpen(false);
            }
          }}
        >
          <div className="p-lightbox-card" tabIndex={-1}>
            <button
              type="button"
              className="p-custom-icon-btn p-lightbox-close"
              aria-label={w("Close", "დახურვა")}
              onClick={() => setPhotoPreviewOpen(false)}
            >
              <Icon name="close" size={16} />
            </button>
            <div className="p-lightbox-stage">
              {user?.user_metadata?.avatar_url ? (
                <img
                  src={upgradeAvatarUrl(user.user_metadata.avatar_url, 1024)}
                  alt={name}
                  className="p-lightbox-img"
                  onError={(e) => {
                    const fallbackUrl = user.user_metadata.avatar_url;
                    if (e.currentTarget.src !== fallbackUrl) {
                      e.currentTarget.src = fallbackUrl;
                    }
                  }}
                />
              ) : (
                <div className="p-lightbox-empty">
                  <span>{user ? name.charAt(0).toUpperCase() : "R"}</span>
                  <p>
                    {w(
                      "No profile photo uploaded yet",
                      "პროფილის ფოტო ჯერ არ არის დაყენებული",
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}
