import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronLeft, Settings } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AppImage } from "@/components/AppImage";
import background from "@/assets/notifications-background.webp.asset.json";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { deleteAllNotifications, markAllRead } from "@/lib/notification-actions";

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: [
    { title: "Notifications — GoldVault Exchange" },
    { name: "description", content: "Your latest announcements, promotions and account notices." },
    { property: "og:title", content: "Notifications" },
    { property: "og:description", content: "Your latest announcements, promotions and account notices." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

interface Notice { title: string; text: string; second?: string; time: string; icon: string; kind: string; unread: boolean }
// Intentionally empty until real notification delivery is requested.
const notices: Notice[] = [];

function Index() {
  const navigate = useNavigate();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<(typeof notices)[number] | null>(null);
  const [items, setItems] = useState(notices);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [status, setStatus] = useState("");
  useEffect(() => setReady(true), []);
  return (
    <AppShell bare><main className="notification-page">
      <div className="notification-screen">
        <AppImage className="page-art" src={background.url} alt="" width={1024} height={1536} fetchPriority="high" />
        <div className="screen-content">
          <header className="screen-header">
            <button className="round-control" aria-label="Go back" onClick={() => { if (router.history.canGoBack()) router.history.back(); else void navigate({ to: "/" }); }}><ChevronLeft /></button>
            <h1>Notifications</h1>
            <Dialog open={settingsOpen} onOpenChange={(open) => { setSettingsOpen(open); if (!open) setConfirmDelete(false); }}>
              <DialogTrigger asChild><button className="round-control" aria-label="Notification settings" disabled={!ready}><Settings fill="currentColor" /></button></DialogTrigger>
              <DialogContent className="notice-dialog settings-dialog">
                <DialogTitle>{confirmDelete ? "Delete all notifications?" : "Notification settings"}</DialogTitle>
                <DialogDescription>{confirmDelete ? "All notifications will be removed from this list. This cannot be undone during this visit." : "Manage all your notifications."}</DialogDescription>
                {confirmDelete ? <>
                  <Button variant="destructive" onClick={() => { setItems(deleteAllNotifications); setSelected(null); setSettingsOpen(false); setConfirmDelete(false); setStatus("All notifications deleted"); }}>Delete all</Button>
                  <Button variant="outline" onClick={() => setConfirmDelete(false)}>Cancel</Button>
                </> : <>
                  <Button disabled={!items.some((item) => item.unread)} onClick={() => { setItems(markAllRead); setSettingsOpen(false); setStatus("All notifications marked as read"); }}>Mark all as read</Button>
                  <Button variant="destructive" disabled={items.length === 0} onClick={() => setConfirmDelete(true)}>Delete all</Button>
                  <Button variant="outline" onClick={() => setSettingsOpen(false)}>Done</Button>
                </>}
              </DialogContent>
            </Dialog>
          </header>
          <section className="notification-list" aria-label="Notifications">
            {items.map((notice) => (
              <button className={`notification-card ${notice.second ? "two-line" : "one-line"}`} key={notice.title} onClick={() => setSelected(notice)} aria-label={`View ${notice.title}`}>
                <span className={`notice-icon ${notice.kind}`} aria-hidden="true">{notice.icon}{notice.kind === "security" && <span className="shield-check">✓</span>}</span>
                <span className="gold-rule" aria-hidden="true" />
                <span className="notice-copy"><span className="notice-title">{notice.title}</span><span className="notice-description">{notice.text}{notice.second && <><br />{notice.second}</>}</span></span>
                <span className="notice-time">{notice.time}</span>
                {notice.unread && <span className="unread-dot" aria-label="Unread" />}
              </button>
            ))}
          </section>
          <footer className="list-footer"><div className="end-ornament" aria-hidden="true"><span /><i /><span /></div><p>No more notifications</p></footer>
          <p role="status" className="text-center text-sm text-muted-foreground mt-4">{status}</p>
        </div>
      </div>
      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="notice-dialog"><DialogTitle>{selected?.title}</DialogTitle><DialogDescription>{selected?.text} {selected?.second}</DialogDescription><p className="text-sm text-muted-foreground">{selected?.time}</p><Button variant="outline" onClick={() => setSelected(null)}>Done</Button></DialogContent>
      </Dialog>
    </main></AppShell>
  );
}
