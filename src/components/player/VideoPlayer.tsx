import {
  useRef, useEffect, useState, useCallback
} from 'react';
import {
  Play, Pause, Volume2, VolumeX, Volume1,
  Maximize, Minimize, PictureInPicture2, Settings,
  ChevronLeft, ChevronRight, Loader2
} from 'lucide-react';
import { useVideoPlayer } from '@/hooks/useVideoPlayer';
import { useControlsVisibility } from '@/hooks/useControlsVisibility';
import { formatTime, clamp } from '@/lib/videoUtils';
import { cn } from '@/lib/utils';
import type { PlaybackSpeed, SubtitleTrack, SubtitleStyle } from '@/types/video';

const SPEEDS: PlaybackSpeed[] = [0.5, 0.75, 1, 1.25, 1.5, 2];

interface VideoPlayerProps {
  url: string;
  initialPosition?: number;
  defaultVolume?: number;
  defaultSpeed?: number;
  forceProxy?: boolean;
  reqHeaders?: Record<string, string>;
  subtitles?: SubtitleTrack[];
  subtitleStyle?: SubtitleStyle;
  activeSubtitleId?: string | null;
  onTimeUpdate?: (time: number, duration: number) => void;
  onMetadataLoaded?: (width: number, height: number, duration: number) => void;
  onError?: (msg: string) => void;
}

export default function VideoPlayer({
  url,
  initialPosition = 0,
  defaultVolume = 1,
  defaultSpeed = 1,
  forceProxy = false,
  reqHeaders,
  subtitles = [],
  subtitleStyle,
  activeSubtitleId = null,
  onTimeUpdate,
  onMetadataLoaded,
  onError,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [state, controls] = useVideoPlayer(videoRef, containerRef, {
    url,
    initialPosition,
    defaultVolume,
    defaultSpeed,
    forceProxy,
    reqHeaders,
    onTimeUpdate,
    onMetadataLoaded,
    onError,
  });

  const { showControls, containerRef: visRef } = useControlsVisibility({ hideDelay: 3000 });

  // Merge refs
  const setContainerRef = useCallback((el: HTMLDivElement | null) => {
    (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
    (visRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
  }, [visRef]);

  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [tapEffect, setTapEffect] = useState<{ side: 'left' | 'right'; key: number } | null>(null);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          controls.togglePlay();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          controls.skip(-10);
          break;
        case 'ArrowRight':
          e.preventDefault();
          controls.skip(10);
          break;
        case 'ArrowUp':
          e.preventDefault();
          controls.setVolume(clamp(state.volume + 0.1, 0, 1));
          break;
        case 'ArrowDown':
          e.preventDefault();
          controls.setVolume(clamp(state.volume - 0.1, 0, 1));
          break;
        case 'm':
          controls.toggleMute();
          break;
        case 'f':
          controls.toggleFullscreen();
          break;
        case 'p':
          controls.togglePip();
          break;
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [controls, state.volume]);

  // Mobile tap gesture state
  const lastTapRef = useRef<{ side: 'left' | 'right'; time: number } | null>(null);

  const handleVideoClick = useCallback(() => {
    controls.togglePlay();
    showControls();
  }, [controls, showControls]);

  const handleVideoTouch = useCallback((e: React.TouchEvent) => {
    const touch = e.changedTouches[0];
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const side = touch.clientX < rect.width / 2 ? 'left' : 'right';
    const now = Date.now();
    const last = lastTapRef.current;

    if (last && last.side === side && now - last.time < 350) {
      // Double tap
      if (side === 'left') {
        controls.skip(-10);
      } else {
        controls.skip(10);
      }
      setTapEffect({ side, key: now });
      lastTapRef.current = null;
    } else {
      lastTapRef.current = { side, time: now };
    }
    showControls();
  }, [controls, showControls]);

  // Volume icon
  const VolumeIcon = state.muted || state.volume === 0 ? VolumeX
    : state.volume < 0.5 ? Volume1
    : Volume2;

  // Seek bar progress
  const seekPercent = state.duration > 0 ? (state.currentTime / state.duration) * 100 : 0;

  return (
    <div
      ref={setContainerRef}
      className="group relative w-full overflow-hidden bg-black select-none"
      style={{ aspectRatio: '16/9' }}
      onMouseMove={showControls}
      onMouseLeave={() => state.playing && showControls()}
      onTouchStart={showControls}
    >
      {/* Video element */}
      <video
        ref={videoRef}
        className="h-full w-full object-contain"
        playsInline
        onClick={handleVideoClick}
        onTouchEnd={handleVideoTouch}
      >
        {subtitles.map((track) => (
          <track
            key={track.id}
            kind="subtitles"
            src={track.src}
            srcLang={track.srcLang}
            label={track.label}
            default={track.id === activeSubtitleId}
          />
        ))}
      </video>

      {/* Subtitle overlay — custom render if subtitleStyle is set */}
      {subtitleStyle && activeSubtitleId && (
        <div
          className="pointer-events-none absolute bottom-16 left-0 right-0 flex justify-center px-4"
          style={{ zIndex: 20 }}
        >
          {/* Subtitles rendered natively via <track>; this div is a style anchor */}
        </div>
      )}

      {/* Tap ripple effect */}
      {tapEffect && (
        <div
          key={tapEffect.key}
          className={cn(
            'pointer-events-none absolute top-1/2 flex h-16 w-16 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 tap-ripple',
            tapEffect.side === 'left' ? 'left-8' : 'right-8'
          )}
        >
          {tapEffect.side === 'left' ? (
            <ChevronLeft className="h-8 w-8 text-white" />
          ) : (
            <ChevronRight className="h-8 w-8 text-white" />
          )}
        </div>
      )}

      {/* Buffering spinner */}
      {state.waiting && !state.error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Loader2 className="buffering-spinner h-12 w-12 text-primary opacity-90" />
        </div>
      )}

      {/* Error overlay */}
      {state.error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/80 px-6 text-center">
          <div className="text-destructive text-4xl">⚠</div>
          <p className="text-sm text-muted-foreground text-balance max-w-sm">{state.error}</p>
        </div>
      )}

      {/* Center play/pause indicator on toggle */}
      {!state.waiting && !state.error && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {/* This is purely decorative — hidden by CSS */}
        </div>
      )}

      {/* Controls overlay */}
      <div className="controls-wrapper absolute inset-0 flex flex-col justify-end transition-opacity duration-300 group-[.controls-hidden]:opacity-0">
        {/* Top gradient */}
        <div className="player-top-gradient pointer-events-none absolute top-0 left-0 right-0 h-16" />

        {/* Bottom gradient + controls */}
        <div className="player-controls-gradient px-3 pb-3 pt-8 md:px-4 md:pb-4">
          {/* Seek bar */}
          <div className="mb-2 flex items-center gap-2">
            <span className="shrink-0 text-xs tabular-nums text-white/80">
              {formatTime(state.currentTime)}
            </span>
            <div className="relative flex-1 h-4 flex items-center">
              {/* Buffered track */}
              <div className="absolute left-0 right-0 h-1 rounded overflow-hidden bg-white/20">
                <div
                  className="h-full bg-white/35 transition-all duration-200"
                  style={{ width: `${state.buffered}%` }}
                />
                <div
                  className="absolute top-0 left-0 h-full bg-primary transition-all duration-100"
                  style={{ width: `${seekPercent}%` }}
                />
              </div>
              <input
                type="range"
                className="seek-bar absolute left-0 right-0 w-full h-1 cursor-pointer appearance-none bg-transparent"
                min={0}
                max={state.duration || 100}
                step={0.5}
                value={state.currentTime}
                onChange={(e) => controls.seek(Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, hsl(var(--primary)) ${seekPercent}%, transparent ${seekPercent}%)`,
                }}
              />
            </div>
            <span className="shrink-0 text-xs tabular-nums text-white/80">
              {formatTime(state.duration)}
            </span>
          </div>

          {/* Controls row */}
          <div className="flex items-center gap-1 md:gap-2">
            {/* Play/Pause */}
            <button
              onClick={controls.togglePlay}
              className="flex h-9 w-9 items-center justify-center rounded text-white hover:text-primary transition-colors"
              aria-label={state.playing ? 'Pause' : 'Play'}
            >
              {state.playing ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current" />
              )}
            </button>

            {/* Skip back */}
            <button
              onClick={() => controls.skip(-10)}
              className="hidden md:flex h-9 w-9 items-center justify-center rounded text-white/80 hover:text-white transition-colors text-xs font-medium"
              aria-label="Rewind 10s"
            >
              -10
            </button>

            {/* Skip forward */}
            <button
              onClick={() => controls.skip(10)}
              className="hidden md:flex h-9 w-9 items-center justify-center rounded text-white/80 hover:text-white transition-colors text-xs font-medium"
              aria-label="Forward 10s"
            >
              +10
            </button>

            {/* Volume */}
            <div className="flex items-center gap-1">
              <button
                onClick={controls.toggleMute}
                className="flex h-9 w-9 items-center justify-center rounded text-white/80 hover:text-white transition-colors"
                aria-label={state.muted ? 'Unmute' : 'Mute'}
              >
                <VolumeIcon className="h-4 w-4" />
              </button>
              <input
                type="range"
                className="volume-bar hidden md:block w-16 cursor-pointer appearance-none h-1 rounded"
                min={0}
                max={1}
                step={0.05}
                value={state.muted ? 0 : state.volume}
                onChange={(e) => controls.setVolume(Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, white ${(state.muted ? 0 : state.volume) * 100}%, rgba(255,255,255,0.2) ${(state.muted ? 0 : state.volume) * 100}%)`,
                }}
              />
            </div>

            {/* Spacer */}
            <div className="flex-1" />

            {/* Quality & Speed */}
            <div className="flex items-center gap-2 relative">
              {state.qualities.length > 0 && (
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowQualityMenu((v) => !v);
                      setShowSpeedMenu(false);
                    }}
                    className="flex h-9 items-center justify-center rounded px-2 text-xs font-medium text-white/80 hover:text-white transition-colors"
                  >
                    {state.currentQuality === -1 ? 'Auto' : state.qualities.find(q => q.id === state.currentQuality)?.name || 'Auto'}
                  </button>
                  {showQualityMenu && (
                    <div className="absolute bottom-10 right-0 z-50 rounded border border-border bg-card py-1 shadow-lg min-w-[5rem]">
                      <button
                        onClick={() => { controls.setQuality(-1); setShowQualityMenu(false); }}
                        className={cn(
                          'flex w-full items-center justify-center px-4 py-1.5 text-sm transition-colors',
                          state.currentQuality === -1 ? 'text-primary font-semibold' : 'text-foreground hover:bg-muted'
                        )}
                      >
                        Auto
                      </button>
                      {state.qualities.map((q) => (
                        <button
                          key={q.id}
                          onClick={() => { controls.setQuality(q.id); setShowQualityMenu(false); }}
                          className={cn(
                            'flex w-full items-center justify-center px-4 py-1.5 text-sm transition-colors',
                            q.id === state.currentQuality ? 'text-primary font-semibold' : 'text-foreground hover:bg-muted'
                          )}
                        >
                          {q.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="relative">
                <button
                  onClick={() => {
                    setShowSpeedMenu((v) => !v);
                    setShowQualityMenu(false);
                  }}
                  className="flex h-9 items-center justify-center rounded px-2 text-xs font-medium text-white/80 hover:text-white transition-colors"
                  aria-label="Playback speed"
                >
                  <Settings className="mr-1 h-3.5 w-3.5" />
                  {state.speed}x
                </button>
                {showSpeedMenu && (
                  <div className="absolute bottom-10 right-0 z-50 rounded border border-border bg-card py-1 shadow-lg min-w-[5rem]">
                    {SPEEDS.map((s) => (
                      <button
                        key={s}
                        onClick={() => { controls.setSpeed(s); setShowSpeedMenu(false); }}
                        className={cn(
                          'flex w-full items-center justify-center px-4 py-1.5 text-sm transition-colors',
                          s === state.speed
                            ? 'text-primary font-semibold'
                            : 'text-foreground hover:bg-muted'
                        )}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* PiP */}
            {document.pictureInPictureEnabled && (
              <button
                onClick={controls.togglePip}
                className="hidden md:flex h-9 w-9 items-center justify-center rounded text-white/80 hover:text-white transition-colors"
                aria-label="Picture in picture"
              >
                <PictureInPicture2 className="h-4 w-4" />
              </button>
            )}

            {/* Fullscreen */}
            <button
              onClick={controls.toggleFullscreen}
              className="flex h-9 w-9 items-center justify-center rounded text-white/80 hover:text-white transition-colors"
              aria-label={state.fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {state.fullscreen ? (
                <Minimize className="h-4 w-4" />
              ) : (
                <Maximize className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Keyboard shortcut hint overlay (shown on pause/load) */}
      {!state.playing && !state.waiting && !state.error && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          onClick={handleVideoClick}
          style={{ pointerEvents: 'all', cursor: 'pointer' }}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/60 backdrop-blur-sm">
            <Play className="h-8 w-8 fill-white text-white ml-1" />
          </div>
        </div>
      )}
    </div>
  );
}
