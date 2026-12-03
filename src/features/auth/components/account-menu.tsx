"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import styles from "./account-menu.module.css";

export function AccountMenu({
  authEnabled,
  onUnavailable,
}: {
  authEnabled: boolean;
  onUnavailable: () => void;
}) {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        avatarRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  if (!session?.user) {
    return (
      <button
        className={styles["auth-button"]}
        type="button"
        disabled={status === "loading"}
        onClick={() => {
          if (authEnabled) void signIn("github");
          else onUnavailable();
        }}
        aria-label="Sign in with GitHub"
      >
        Sign in
      </button>
    );
  }

  const displayName = session.user.name ?? "Curious Mind";

  return (
    <div className={styles["account-menu"]} ref={containerRef}>
      <button
        ref={avatarRef}
        className={styles.avatar}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Open account menu for ${displayName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="account-menu-panel"
      >
        {session.user.image ? (
          // The authenticated provider controls this remote image URL.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={session.user.image} alt="" referrerPolicy="no-referrer" />
        ) : (
          displayName.slice(0, 2).toUpperCase()
        )}
      </button>

      {open && (
        <div className={styles["account-menu-panel"]} id="account-menu-panel" role="menu">
          <div className={styles["account-menu-identity"]}>
            <strong>{displayName}</strong>
            {session.user.email && <span>{session.user.email}</span>}
          </div>
          <div className={styles["account-menu-divider"]} />
          {session.isAdmin && (
            <a className={styles["account-menu-action"]} role="menuitem" href="/admin/lessons">
              Manage lessons
            </a>
          )}
          <button
            className={styles["account-menu-action"]}
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              void signOut({ redirect: false });
            }}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
