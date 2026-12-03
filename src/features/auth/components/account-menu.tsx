"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";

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

  useEffect(() => {
    if (!open) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        containerRef.current?.querySelector<HTMLButtonElement>(".avatar")?.focus();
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
        className="auth-button"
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
    <div className="account-menu" ref={containerRef}>
      <button
        className="avatar avatar--signed-in"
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
        <div className="account-menu-panel" id="account-menu-panel" role="menu">
          <div className="account-menu-identity">
            <strong>{displayName}</strong>
            {session.user.email && <span>{session.user.email}</span>}
          </div>
          <div className="account-menu-divider" />
          {session.isAdmin && (
            <a className="account-menu-action" role="menuitem" href="/admin/lessons">
              Manage lessons
            </a>
          )}
          <button
            className="account-menu-action"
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
