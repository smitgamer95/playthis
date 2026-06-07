import { Settings, Volume2, Zap, RefreshCw, Trash2, Bug } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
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
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import MainLayout from '@/components/layouts/MainLayout';
import { useHistoryStore } from '@/stores/historyStore';
import type { PlaybackSpeed } from '@/types/video';

const SPEED_OPTIONS: { value: PlaybackSpeed; label: string }[] = [
  { value: 0.5, label: '0.5×' },
  { value: 0.75, label: '0.75×' },
  { value: 1, label: '1× (Normal)' },
  { value: 1.25, label: '1.25×' },
  { value: 1.5, label: '1.5×' },
  { value: 2, label: '2×' },
];

export default function SettingsPage() {
  const { settings, updateSettings, clearHistory, history } = useHistoryStore();

  return (
    <MainLayout>
      <div className="mx-auto max-w-2xl px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-bold text-foreground">Settings</h1>
        </div>

        <div className="space-y-6">
          {/* Playback section */}
          <section className="rounded border border-border bg-card p-5 space-y-5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Zap className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Playback</h2>
            </div>

            {/* Auto Resume */}
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <Label className="text-sm font-medium text-foreground">Auto-Resume</Label>
                <p className="mt-0.5 text-xs text-muted-foreground text-pretty">
                  Ask to resume from where you left off when reopening a video.
                </p>
              </div>
              <Switch
                checked={settings.autoResume}
                onCheckedChange={(v) => updateSettings({ autoResume: v })}
                aria-label="Auto-resume toggle"
              />
            </div>

            {/* Default Speed */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <Label className="text-sm font-medium text-foreground">Default Speed</Label>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Starting playback speed for new videos.
                  </p>
                </div>
              </div>
              <Select
                value={String(settings.defaultSpeed)}
                onValueChange={(v) => updateSettings({ defaultSpeed: Number(v) as PlaybackSpeed })}
              >
                <SelectTrigger className="w-40 bg-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {SPEED_OPTIONS.map(({ value, label }) => (
                    <SelectItem key={value} value={String(value)}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </section>

          {/* Developer section */}
          <section className="rounded border border-border bg-card p-5 space-y-5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Bug className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Developer</h2>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <Label className="text-sm font-medium text-foreground">Debug Mode</Label>
                <p className="mt-0.5 text-xs text-muted-foreground text-pretty">
                  Show detailed URL analysis, redirect chains, and network logs in the player.
                </p>
              </div>
              <Switch
                checked={settings.debugMode}
                onCheckedChange={(v) => updateSettings({ debugMode: v })}
                aria-label="Debug mode toggle"
              />
            </div>
          </section>

          {/* Volume section */}
          <section className="rounded border border-border bg-card p-5 space-y-5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Volume2 className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">Audio</h2>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-foreground">Default Volume</Label>
                <span className="text-sm font-medium text-primary tabular-nums">
                  {Math.round(settings.defaultVolume * 100)}%
                </span>
              </div>
              <Slider
                min={0}
                max={1}
                step={0.05}
                value={[settings.defaultVolume]}
                onValueChange={([v]) => updateSettings({ defaultVolume: v })}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Starting volume level for new videos.
              </p>
            </div>
          </section>

          {/* History section */}
          <section className="rounded border border-border bg-card p-5 space-y-5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <RefreshCw className="h-4 w-4 text-primary" />
              <h2 className="text-sm font-semibold text-foreground">History</h2>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">Watch History</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {history.length === 0
                    ? 'No videos in history.'
                    : `${history.length} video${history.length === 1 ? '' : 's'} stored locally.`}
                </p>
              </div>
              {history.length > 0 && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="gap-1.5 shrink-0 text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Clear History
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
          </section>

          {/* About */}
          <section className="rounded border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">PlayThis</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Paste any video URL and watch instantly. Supports MP4, WebM, MOV, OGG, HLS streams.
                </p>
              </div>
              <span className="text-xs text-muted-foreground font-mono">v1.0.0</span>
            </div>
          </section>
        </div>
      </div>
    </MainLayout>
  );
}
