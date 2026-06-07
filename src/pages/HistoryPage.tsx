import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { History, Play, X, Trash2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import MainLayout from '@/components/layouts/MainLayout';
import { useHistoryStore } from '@/stores/historyStore';
import { formatRelativeDate, formatTime } from '@/lib/videoUtils';

export default function HistoryPage() {
  const navigate = useNavigate();
  const { history, removeEntry, clearHistory } = useHistoryStore();
  const [search, setSearch] = useState('');

  const filtered = search.trim()
    ? history.filter(
        (e) =>
          e.title.toLowerCase().includes(search.toLowerCase()) ||
          e.url.toLowerCase().includes(search.toLowerCase())
      )
    : history;

  return (
    <MainLayout>
      <div className="mx-auto max-w-3xl px-4 py-8">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-bold text-foreground">Watch History</h1>
            {history.length > 0 && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                {history.length}
              </span>
            )}
          </div>
          {history.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear All
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-sm border-border bg-card">
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear all history?</AlertDialogTitle>
                  <AlertDialogDescription className="text-pretty">
                    This will permanently delete all {history.length} items from your watch history. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="border-border">Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={clearHistory}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Clear All
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>

        {/* Search */}
        {history.length > 4 && (
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search history..."
              className="pl-9 bg-input"
            />
          </div>
        )}

        {/* Empty state */}
        {history.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <History className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground">No watch history yet</p>
              <p className="mt-1 text-sm text-muted-foreground text-pretty">
                Videos you watch will appear here.
              </p>
            </div>
            <Button onClick={() => navigate('/')} className="gap-2">
              <Play className="h-4 w-4 fill-current" />
              Watch Something
            </Button>
          </div>
        )}

        {/* No search results */}
        {history.length > 0 && filtered.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">No results for "{search}"</p>
          </div>
        )}

        {/* History list */}
        {filtered.length > 0 && (
          <div className="space-y-2">
            {filtered.map((entry) => (
              <div
                key={entry.id}
                className="group flex items-center gap-3 rounded border border-border bg-card p-3 transition-all hover:border-border/80"
              >
                {/* Thumbnail / progress */}
                <div
                  className="relative flex h-14 w-24 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded bg-muted"
                  onClick={() => navigate(`/watch?url=${encodeURIComponent(entry.url)}`)}
                >
                  <Play className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  {/* Progress bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-border">
                    <div
                      className="h-full bg-primary transition-all"
                      style={{ width: `${Math.min(entry.progress, 100)}%` }}
                    />
                  </div>
                  {/* Format badge */}
                  {entry.format && (
                    <span className="absolute top-1 right-1 rounded bg-black/70 px-1 py-0.5 font-mono text-[9px] text-white/80">
                      {entry.format}
                    </span>
                  )}
                </div>

                {/* Details */}
                <div
                  className="min-w-0 flex-1 cursor-pointer"
                  onClick={() => navigate(`/watch?url=${encodeURIComponent(entry.url)}`)}
                >
                  <p className="truncate text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                    {entry.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{entry.url}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                    <span>{formatRelativeDate(entry.watchedAt)}</span>
                    {entry.lastPosition > 0 && (
                      <>
                        <span>·</span>
                        <span>
                          {formatTime(entry.lastPosition)}
                          {entry.duration > 0 && ` / ${formatTime(entry.duration)}`}
                        </span>
                      </>
                    )}
                    {entry.progress > 0 && (
                      <>
                        <span>·</span>
                        <span>{Math.round(entry.progress)}% watched</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => navigate(`/watch?url=${encodeURIComponent(entry.url)}`)}
                    className="flex h-8 w-8 items-center justify-center rounded text-muted-foreground opacity-0 transition-all group-hover:opacity-100 hover:text-primary"
                    aria-label="Play video"
                  >
                    <Play className="h-4 w-4 fill-current" />
                  </button>
                  <button
                    onClick={() => removeEntry(entry.id)}
                    className="flex h-8 w-8 items-center justify-center rounded text-muted-foreground opacity-0 transition-all group-hover:opacity-100 hover:text-destructive"
                    aria-label="Remove from history"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
