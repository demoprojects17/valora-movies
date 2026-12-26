"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";

export default function NeonSelect({
  value,
  onChange,
  options,
  ariaLabel,
  variant = "status",
  className = "",
  leadingIcon = null,
  placeholder = "",
  id,
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const instanceRef = useRef(Symbol("neon-select"));

  useEffect(() => {
    const onOtherOpen = (e) => {
      if (e.detail !== instanceRef.current) setOpen(false);
    };
    window.addEventListener("neon-select-open", onOtherOpen);
    return () => window.removeEventListener("neon-select-open", onOtherOpen);
  }, []);

  const selected =
    options.find((opt) => String(opt.value) === String(value ?? "")) || null;
  const displayLabel = selected ? selected.label : placeholder;

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const isRating = variant === "rating";
    const menuWidth = isRating
      ? Math.max(rect.width, 212)
      : Math.max(rect.width, 178);
    const estHeight = isRating
      ? 238
      : Math.min(options.length * 40 + 18, 360);
    const spaceBelow = window.innerHeight - rect.bottom - 10;
    const spaceAbove = rect.top - 10;
    const openUp = spaceBelow < estHeight && spaceAbove > spaceBelow;
    const maxHeight = Math.max(
      140,
      Math.min(360, (openUp ? spaceAbove : spaceBelow) - 8),
    );
    let left = isRating ? rect.right - menuWidth : rect.left;
    left = Math.max(10, Math.min(left, window.innerWidth - menuWidth - 10));
    const top = openUp
      ? Math.max(10, rect.top - Math.min(estHeight, maxHeight) - 6)
      : rect.bottom + 6;
    setCoords({ left, top, width: menuWidth, maxHeight, openUp });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const idx = options.findIndex(
          (opt) => String(opt.value) === String(value ?? ""),
        );
        const dir = e.key === "ArrowDown" ? 1 : -1;
        const next =
          options[(idx + dir + options.length) % options.length] || options[0];
        if (next) onChange(next.value);
      }
    };
    const onScrollOrResize = (e) => {
      if (menuRef.current && menuRef.current.contains(e.target)) return;
      updatePosition();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize, true);
    };
  }, [open, options, value]);

  const portalHost =
    typeof document !== "undefined"
      ? triggerRef.current?.closest("dialog") || document.body
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`neon-trigger ${variant}${open ? " open" : ""}${className ? ` ${className}` : ""}`}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => {
            const next = !v;
            if (next) {
              window.dispatchEvent(
                new CustomEvent("neon-select-open", {
                  detail: instanceRef.current,
                }),
              );
            }
            return next;
          });
        }}
      >
        {leadingIcon && (
          <span className="neon-trigger-lead" aria-hidden="true">
            <Icon name={leadingIcon} size={variant === "rating" ? 13 : 13} />
          </span>
        )}
        <span className="neon-trigger-label">{displayLabel}</span>
        <span className="neon-trigger-chev" aria-hidden="true">
          <Icon name="chevronDown" size={14} />
        </span>
      </button>
      {open &&
        coords &&
        portalHost &&
        createPortal(
          <div
            ref={menuRef}
            className={`neon-menu ${variant}${coords.openUp ? " up" : ""}`}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              left: `${coords.left}px`,
              top: `${coords.top}px`,
              width: `${coords.width}px`,
              maxHeight: `${coords.maxHeight}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {options.map((opt) => {
              const isSelected = String(opt.value) === String(value ?? "");
              return (
                <button
                  key={String(opt.value)}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`neon-option${isSelected ? " selected" : ""}${opt.clear ? " clear" : ""}`}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                >
                  {opt.icon && (
                    <span className="neon-option-icon" aria-hidden="true">
                      <Icon name={opt.icon} size={variant === "rating" ? 14 : 15} />
                    </span>
                  )}
                  <span className="neon-option-label">{opt.label}</span>
                </button>
              );
            })}
          </div>,
          portalHost,
        )}
    </>
  );
}
