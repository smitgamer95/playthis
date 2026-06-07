import { useNavigate } from 'react-router-dom';
import { Play, X, Clock } from 'lucide-react';
import { useHistoryStore } from '@/stores/historyStore';
import { formatRelativeDate, formatTime } from '@/lib/videoUtils';

const EXAMPLE_URLS = [
  {
    label: 'Big Buck Bunny (MP4)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
  },
  {
    label: 'Elephant Dream (MP4)',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
  },
  {
    label: 'HLS Stream (M3U8)',
    url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  },
  {
    label: 'WebM Sample',
    url: 'https://www.w3schools.com/html/mov_bbb.webm',
  },
];

interface QuickSectionsProps {
  onUrlSelect: (url: string) => void;
}

export default function QuickSections({ onUrlSelect }: QuickSectionsProps) {
  const navigate = useNavigate();
  const { history, removeEntry } = useHistoryStore();
  const recentVideos = history.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Example URLs */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Example URLs
        </h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {EXAMPLE_URLS.map(({ label, url }) => (
            <button
              key={url}
              onClick={() => onUrlSelect(url)}
              className="group flex items-center gap-3 rounded border border-border bg-card px-4 py-3 text-left transition-all hover:border-primary/50 hover:bg-card/80"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-primary/10">
                <Play className="h-4 w-4 text-primary fill-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  {label}
                </p>
                <p className="truncate text-xs text-muted-foreground">{url}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Videos */}
      {recentVideos.length > 0 && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Recently Played
            </h2>
            <button
              onClick={() => navigate('/history')}
              className="text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              View all →
            </button>
          </div>
          <div className="space-y-2">
            {recentVideos.map((entry) => (
              <div
                key={entry.id}
                className="group flex items-center gap-3 rounded border border-border bg-card px-4 py-3 transition-all hover:border-border/80"
              >
                {/* Thumbnail placeholder with progress indicator */}
                <div
                  className="relative flex h-12 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded bg-muted"
                  onClick={() => navigate(`/watch?url=${encodeURIComponent(entry.url)}`)}
                >
                  <Play className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  {/* Progress bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-border">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${Math.min(entry.progress, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Info */}
                <div
                  className="min-w-0 flex-1 cursor-pointer"
                  onClick={() => navigate(`/watch?url=${encodeURIComponent(entry.url)}`)}
                >
                  <p className="truncate text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                    {entry.title}
                  </p>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 shrink-0" />
                    <span>{formatRelativeDate(entry.watchedAt)}</span>
                    {entry.lastPosition > 0 && (
                      <>
                        <span>·</span>
                        <span>{formatTime(entry.lastPosition)}</span>
                      </>
                    )}
                    {entry.format && (
                      <>
                        <span>·</span>
                        <span className="rounded bg-muted px-1 py-0.5 font-mono text-[10px]">
                          {entry.format}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Delete */}
                <button
                  onClick={(e) => { e.stopPropagation(); removeEntry(entry.id); }}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-muted-foreground opacity-0 transition-all group-hover:opacity-100 hover:text-destructive"
                  aria-label="Remove from history"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
