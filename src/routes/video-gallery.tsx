import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ExternalLink, Film, Play } from "lucide-react";
import { ContentPage } from "@/components/shared/ContentPage";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { defaultVideos } from "@/data/schoolData";
import type { VideoItem } from "@/data/types";
import { useCollection } from "@/lib/admin-store";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/video-gallery")({
  head: () => ({ meta: [{ title: "ভিডিও গ্যালারি | আলোকদিয়া উচ্চ বিদ্যালয়" }] }),
  component: VideoGalleryPage,
});

function toSafeEmbedUrl(rawUrl: string): { kind: "youtube" | "video" | "none"; url: string } {
  if (!rawUrl) return { kind: "none", url: "" };
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== "https:" && u.protocol !== "http:") return { kind: "none", url: "" };
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return { kind: "youtube", url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v)}` };
    }
    if (u.hostname === "youtu.be") {
      const id = u.pathname.replace(/^\//, "");
      if (id) return { kind: "youtube", url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` };
    }
    if (/\.(mp4|webm|ogg)$/i.test(u.pathname)) {
      return { kind: "video", url: u.toString() };
    }
    return { kind: "none", url: u.toString() };
  } catch {
    return { kind: "none", url: "" };
  }
}

function VideoGalleryPage() {
  const { localized } = useLanguage();
  const videos = useCollection<VideoItem>("videos", defaultVideos);
  const [category, setCategory] = useState("সব");
  const [active, setActive] = useState<VideoItem | null>(null);

  const categories = useMemo(
    () => ["সব", ...Array.from(new Set(videos.map((v) => v.category).filter(Boolean)))],
    [videos],
  );

  const filtered = useMemo(
    () => videos.filter((v) => category === "সব" || v.category === category),
    [videos, category],
  );

  const embed = active ? toSafeEmbedUrl(active.videoUrl) : null;

  return (
    <ContentPage
      title="ভিডিও গ্যালারি"
      titleEn="Video Gallery"
      intro="বিদ্যালয়ের অনুষ্ঠান, ক্রীড়া প্রতিযোগিতা, বৃক্ষরোপণ ও শ্রেণি কার্যক্রমের ভিডিও।"
      introEn="Videos of school programs, sports, tree planting, and classroom activities."
    >
      <section className="dashboard-surface px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                  category === cat ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"
                }`}
              >
                {cat === "সব" ? localized("সব", "All") : cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="dashboard-panel p-10 text-center text-muted-foreground">
              <Film className="mx-auto h-10 w-10 text-primary/40" />
              <p className="mt-3">{localized("এখনো কোনো ভিডিও যুক্ত করা হয়নি।", "No videos added yet.")}</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((video) => (
                <article key={video.id} className="dashboard-panel overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setActive(video)}
                    className="group relative block w-full text-left"
                  >
                    <img
                      src={video.thumbnail}
                      alt={localized(video.title, video.titleEn)}
                      className="aspect-video w-full object-cover"
                      loading="lazy"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/35 transition group-hover:bg-black/50">
                      <span className="grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-foreground shadow-lg transition group-hover:scale-110">
                        <Play className="ml-0.5 h-6 w-6 fill-current" />
                      </span>
                    </span>
                    <span className="absolute right-3 top-3 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                      {localized(video.category, video.categoryEn)}
                    </span>
                  </button>
                  <div className="p-5">
                    <h2 className="text-lg font-bold text-foreground">
                      {localized(video.title, video.titleEn)}
                    </h2>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      {localized(video.description, video.descriptionEn)}
                    </p>
                    {video.date && (
                      <p className="mt-3 text-xs font-semibold text-primary">{video.date}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <Dialog open={active !== null} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-4xl">
          {active && (
            <>
              <DialogTitle>{localized(active.title, active.titleEn)}</DialogTitle>
              <DialogDescription>{localized(active.description, active.descriptionEn)}</DialogDescription>
              <div className="mt-3 overflow-hidden rounded-xl bg-black">
                {embed?.kind === "youtube" ? (
                  <iframe
                    src={embed.url}
                    title={active.title}
                    className="aspect-video w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : embed?.kind === "video" ? (
                  <video src={embed.url} controls className="aspect-video w-full" />
                ) : (
                  <div className="relative">
                    <img
                      src={active.thumbnail}
                      alt={active.title}
                      className="aspect-video w-full object-cover opacity-60"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center text-white">
                      <Film className="h-10 w-10 text-accent" />
                      <p className="max-w-md text-sm font-medium">
                        {localized(
                          "এই ভিডিওটির সরাসরি YouTube/MP4 লিংক এডমিন প্যানেল (Video Gallery) থেকে যুক্ত করলে এখানে প্লে হবে।",
                          "Once a YouTube or MP4 link is added in Admin Panel -> Video Gallery, the video will play right here.",
                        )}
                      </p>
                      {embed?.url && (
                        <a
                          href={embed.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-bold text-accent-foreground"
                        >
                          <ExternalLink className="h-4 w-4" />
                          {localized("বাইরের লিংকে দেখুন", "Open External Video")}
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </ContentPage>
  );
}
