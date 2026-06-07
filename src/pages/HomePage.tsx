import { useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play } from 'lucide-react';
import MainLayout from '@/components/layouts/MainLayout';
import UrlInput from '@/components/home/UrlInput';
import QuickSections from '@/components/home/QuickSections';

export default function HomePage() {
  const navigate = useNavigate();
  const urlInputRef = useRef<{ setUrl: (url: string) => void } | null>(null);

  const handlePlay = useCallback((url: string) => {
    navigate(`/watch?url=${encodeURIComponent(url)}`);
  }, [navigate]);

  const handleExampleSelect = useCallback((url: string) => {
    navigate(`/watch?url=${encodeURIComponent(url)}`);
  }, [navigate]);

  return (
    <MainLayout>
      <div className="mx-auto max-w-3xl px-4 py-12 md:py-20">
        {/* Hero section */}
        <div className="mb-12 flex flex-col items-center text-center">
          {/* Logo */}
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary shadow-[0_0_24px_hsl(var(--primary)/0.4)]">
              <Play className="h-6 w-6 fill-primary-foreground text-primary-foreground ml-0.5" />
            </div>
            <span className="gradient-text text-4xl font-bold tracking-tight md:text-5xl">
              PlayThis
            </span>
          </div>

          <p className="max-w-md text-balance text-base text-muted-foreground md:text-lg">
            Paste Any Video URL and Watch Instantly
          </p>

          <p className="mt-2 text-sm text-muted-foreground/60 text-balance">
            MP4 · WebM · MOV · OGG · HLS · Direct streams
          </p>
        </div>

        {/* URL Input */}
        <div className="mb-12">
          <UrlInput onPlay={handlePlay} />
        </div>

        {/* Keyboard shortcut hint */}
        <div className="mb-12 flex flex-wrap justify-center gap-3 text-xs text-muted-foreground/60">
          {[
            { key: 'Space', label: 'Play/Pause' },
            { key: '←→', label: 'Skip 10s' },
            { key: 'M', label: 'Mute' },
            { key: 'F', label: 'Fullscreen' },
          ].map(({ key, label }) => (
            <div key={key} className="flex items-center gap-1.5">
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                {key}
              </kbd>
              <span>{label}</span>
            </div>
          ))}
        </div>

        {/* Quick sections */}
        <QuickSections onUrlSelect={handleExampleSelect} />
      </div>
    </MainLayout>
  );
}
