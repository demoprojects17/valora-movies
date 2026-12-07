"use client";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";

export default function RemoveConfirmDialog({
  title,
  lang,
  icon = "trash",
  heading,
  message,
  cancelLabel,
  confirmLabel,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const w = (en, ka) => (lang === "ka" ? ka : en);
  const resolvedHeading =
    heading || w("Remove from your collection?", "წავშალოთ კოლექციიდან?");
  const resolvedMessage =
    message ||
    w(
      `Are you sure you want to remove "${title}" from your collection?`,
      `დარწმუნებული ხარ, რომ გინდა „${title}“ წაშალო შენი კოლექციიდან?`,
    );
  const resolvedCancel = cancelLabel || w("Cancel", "გაუქმება");
  const resolvedConfirm = confirmLabel || w("OK", "წაშლა");

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (!el.open) el.showModal();
    return () => {
      if (el.open) el.close();
    };
  }, []);

  if (typeof document === "undefined") return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      className="rm-dialog"
      aria-labelledby="rm-dialog-title"
      aria-describedby="rm-dialog-desc"
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          ) {
            onCancel();
          }
        }
      }}
    >
      <div className="rm-card">
        <div className="rm-wave rm-wave-tl" aria-hidden="true" />
        <div className="rm-wave rm-wave-br" aria-hidden="true" />
        <button
          type="button"
          className="rm-close"
          aria-label={w("Close", "დახურვა")}
          onClick={onCancel}
        >
          <Icon name="close" size={16} />
        </button>
        <div className="rm-badge" aria-hidden="true">
          <Icon name={icon} size={30} />
        </div>
        <h2 id="rm-dialog-title" className="rm-title">
          {resolvedHeading}
        </h2>
        <p id="rm-dialog-desc" className="rm-desc">
          {resolvedMessage}
        </p>
        <div className="rm-actions">
          <button type="button" className="rm-btn-cancel" onClick={onCancel}>
            {resolvedCancel}
          </button>
          <button
            type="button"
            className="rm-btn-ok"
            onClick={onConfirm}
            autoFocus
          >
            <Icon name={icon} size={17} />
            <span>{resolvedConfirm}</span>
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
