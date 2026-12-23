"use client";
/** NotificationBell.jsx - Shows unread count badge; clicking opens the dropdown. */
import { useState, useEffect, useRef, useCallback } from "react";
import { Bell, X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useDispatch, useSelector } from "react-redux";
import { loadNotifications, markNotificationRead, markAllNotificationsRead, deleteNotification } from "@/store/thunks";
import { selectUnreadNotificationCount } from "@/store/selectors";
import Button from "@/components/ui/Button";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const dispatch = useDispatch();
  const unread = useSelector(selectUnreadNotificationCount);
  const { user } = useAuth();
  const ref = useRef(null);

  const refresh = useCallback(async () => {
    if (!user?.id) return;
    const r = await dispatch(loadNotifications());
    if (r?.payload) setItems(r.payload);
  }, [user?.id, dispatch]);

  useEffect(() => { if (user?.id) refresh(); }, [user?.id, refresh]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handleRead = async (id) => {
    await dispatch(markNotificationRead({ id }));
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAll = async () => {
    await dispatch(markAllNotificationsRead());
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    await dispatch(deleteNotification({ id }));
    setItems((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => { setOpen((o) => !o); if (!open) refresh(); }}
        aria-label="Notifications"
        className="relative rounded-item p-2 text-ink-muted hover:bg-card-border/60"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-status-red px-1 text-[11px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-96 max-h-[70vh] overflow-hidden rounded-section border border-card-border bg-card shadow-card-hover">
          <div className="flex items-center justify-between border-b border-card-border px-4 py-3">
            <p className="text-[15px] font-semibold">Notifications</p>
            {unread > 0 && (
              <button onClick={handleMarkAll} className="text-[13px] font-medium text-accent hover:underline">Mark all read</button>
            )}
          </div>
          <div className="max-h-[50vh] overflow-y-auto">
            {items.length === 0 ? (
              <p className="py-8 text-center text-[15px] text-ink-muted">No notifications yet.</p>
            ) : (
              items.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleRead(n.id)}
                  className={`flex gap-3 border-b border-card-border/50 px-4 py-3 cursor-pointer transition hover:bg-page/60 ${!n.read ? "bg-chip-amber-bg/30" : ""}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-medium text-ink">{n.title}</p>
                    <p className="mt-0.5 text-[13px] text-ink-muted line-clamp-2">{n.message}</p>
                    <p className="mt-1 text-[12px] text-ink-muted">
                      {new Date(n.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                    </p>
                  </div>
                  <button onClick={(e) => handleDelete(n.id, e)} className="shrink-0 p-1 text-ink-muted hover:text-status-red">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
