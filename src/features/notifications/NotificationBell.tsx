import { useState } from "react";
import { useNotifications } from "../../features/notifications/useNotifications";

export function NotificationBell({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const { notifications, unread, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);

  function openTask(taskId?: string, projectId?: string) {
    setOpen(false);
    if (taskId && projectId && onNavigate) {
      onNavigate(`/projects/${projectId}`);
    } else if (projectId && onNavigate) {
      onNavigate(`/projects/${projectId}`);
    } else if (onNavigate) {
      onNavigate("/projects");
    }
  }

  return (
    <details className="ds-menu tt-bell tt-menu-left" open={open} onToggle={(event) => setOpen((event.currentTarget as HTMLDetailsElement).open)}>
      <summary className="ds-btn ds-btn-ghost ds-btn-icon" aria-label="Notifications">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" width="18" height="18">
          <path d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 2 6H4c.5-.5 2-2 2-6Z" />
          <path d="M10 20a2 2 0 0 0 4 0" />
        </svg>
        {" "}
        {unread > 0 ? <span className="tt-bell-count">{unread}</span> : null}
      </summary>
      <div className="ds-menu-list tt-bell-list" style={{ padding: "0" }}>
        <div style={{ padding: "calc(10px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1))", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <b style={{ fontSize: "13px" }}>Notifications</b>
          {" "}
          <span className="ds-muted" style={{ fontSize: "12px" }}>{unread} unread</span>
        </div>
        {notifications.length === 0 ? (
          <div style={{ padding: "calc(16px * var(--space-scale, 1)) calc(12px * var(--space-scale, 1))" }}>
            <span className="ds-muted" style={{ fontSize: "13px" }}>No notifications yet.</span>
          </div>
        ) : (
          notifications.map((item) => (
            <a
              key={item.itemId}
              href={item.projectId ? `/projects/${item.projectId}` : "/projects"}
              className={"tt-bell-item" + (item.isUnread ? " is-unread" : "")}
              onClick={(event) => {
                event.preventDefault();
                if (item.isUnread) markRead(item.itemId);
                openTask(item.taskId, item.projectId);
              }}
            >
              {" "}
              <span className="ds-avatar ds-avatar-sm">{item.initials}</span>
              {" "}
              <span><b>{item.actorName}</b> {item.text.replace(new RegExp(`^${escapeRegExp(item.actorName)}\\s*`), "")}<span className="tt-bell-time">{item.time}</span></span>
              {" "}
            </a>
          ))
        )}
        <div className="tt-bell-foot">
          <button className="ds-btn ds-btn-ghost ds-btn-sm" type="button" onClick={() => void markAllRead()} disabled={unread === 0}>Mark all as read</button>
        </div>
      </div>
    </details>
  );
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
