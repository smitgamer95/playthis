import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/layouts/MainLayout';
import VideoPlayer from '@/components/player/VideoPlayer';
import VideoInfoPanel from '@/components/player/VideoInfoPanel';
import SubtitlePanel from '@/components/player/SubtitlePanel';
import ResumeDialog from '@/components/player/ResumeDialog';
import UrlInspectorPanel from '@/components/player/UrlInspectorPanel';
import DebugModePanel from '@/components/player/DebugModePanel';
import { useHistoryStore } from '@/stores/historyStore';
import { extractTitle, detectFormat } from '@/lib/videoUtils';
import { supabase } from '@/db/supabase';
import type { VideoMetadata, SubtitleTrack, SubtitleStyle, AnalyzerResult } from '@/types/video';

const DEFAULT_SUBTITLE_STYLE: SubtitleStyle = {
  fontSize: 18,
  color: '#ffffff',
  backgroundColor: '#000000',
  opacity: 0.75,
};

export default function WatchPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const originalUrl = searchParams.get('url') ?? '';

  const { getEntryByUrl, addOrUpdateEntry, updateProgress, settings } = useHistoryStore();

  const [analyzing, setAnalyzing] = useState(false);
  const [analyzerResult, setAnalyzerResult] = useState<AnalyzerResult | null>(null);
  
  const [metadata, setMetadata] = useState<VideoMetadata>({
    fileName: '',
    url: '',
    format: '',
    resolution: undefined,
    duration: undefined,
    fileSize: undefined,
  });

  const [subtitles, setSubtitles] = useState<SubtitleTrack[]>([]);
  const [activeSubtitleId, setActiveSubtitleId] = useState<string | null>(null);
  const [subtitleStyle, setSubtitleStyle] = useState<SubtitleStyle>(DEFAULT_SUBTITLE_STYLE);

  const [showResumeDialog, setShowResumeDialog] = useState(false);
  const [initialPosition, setInitialPosition] = useState(0);
  const [resolvedPosition, setResolvedPosition] = useState(0);
  const [playerError, setPlayerError] = useState<string | null>(null);

  const savedProgressRef = useRef(0);

  const [iframeFallback, setIframeFallback] = useState(false);

  // 1. Analyze the URL
  const analyzeUrl = useCallback(async (urlToAnalyze: string) => {
    setAnalyzing(true);
    setPlayerError(null);
    setAnalyzerResult(null);
    setIframeFallback(false);

    try {
      const { data, error } = await supabase.functions.invoke<AnalyzerResult>('url-analyzer', {
        body: { url: urlToAnalyze },
      });

      if (error) {
        throw new Error(await error.context?.text() || error.message);
      }
      if (data?.error) {
        throw new Error(data.error);
      }

      const result = data as AnalyzerResult;
      setAnalyzerResult(result);

      if (result.videoFound && result.extractedVideoUrl) {
        // We have a playable URL
        const playbackUrl = result.extractedVideoUrl;
        const title = extractTitle(playbackUrl);
        let format: string = 'MP4';
        
        if (result.detectedType === 'YouTube') {
          format = 'YOUTUBE';
        } else {
          format = detectFormat(playbackUrl);
        }

        setMetadata({
          fileName: title,
          url: playbackUrl,
          format,
          resolution: undefined,
          duration: undefined,
          fileSize: undefined,
          isDownload: result.isDownload,
          reqHeaders: result.headers,
        });

        // Add to history
        addOrUpdateEntry({
          url: originalUrl,
          finalUrl: playbackUrl,
          title,
          format,
          duration: 0,
          lastPosition: 0,
          progress: 0,
          detectedType: result.detectedType,
        });

        // Check resume
        const existing = getEntryByUrl(originalUrl);
        if (
          settings.autoResume &&
          existing &&
          existing.lastPosition > 10 &&
          existing.progress < 95
        ) {
          setInitialPosition(existing.lastPosition);
          setShowResumeDialog(true);
        }
      } else {
        // If no video found, auto-fallback to Web View
        setIframeFallback(true);
      }
    } catch (err) {
      setPlayerError((err as Error).message || 'Failed to analyze URL');
      setIframeFallback(true);
    } finally {
      setAnalyzing(false);
    }
  }, [originalUrl, addOrUpdateEntry, getEntryByUrl, settings.autoResume]);

  useEffect(() => {
    if (originalUrl) {
      analyzeUrl(originalUrl);
    }
  }, [originalUrl, analyzeUrl]);

  const handleMetadataLoaded = useCallback(
    (width: number, height: number, duration: number) => {
      const resolution = width && height ? `${width}×${height}` : undefined;
      setMetadata((prev) => ({ ...prev, resolution, duration }));
      if (metadata.url) {
        addOrUpdateEntry({
          url: originalUrl, // Store against original URL
          finalUrl: metadata.url,
          title: extractTitle(metadata.url),
          format: detectFormat(metadata.url),
          duration,
          lastPosition: savedProgressRef.current,
          progress: duration > 0 ? (savedProgressRef.current / duration) * 100 : 0,
          detectedType: analyzerResult?.detectedType,
        });
      }
    },
    [originalUrl, metadata.url, analyzerResult, addOrUpdateEntry]
  );

  const handleTimeUpdate = useCallback(
    (time: number, duration: number) => {
      savedProgressRef.current = time;
      updateProgress(originalUrl, time, duration);
    },
    [originalUrl, updateProgress]
  );

  const handleError = useCallback((msg: string) => {
    setPlayerError(msg);
    setIframeFallback(true);
  }, []);

  // Resume dialog handlers
  const handleResume = () => {
    setResolvedPosition(initialPosition);
    setShowResumeDialog(false);
  };

  const handleStartOver = () => {
    setResolvedPosition(0);
    setShowResumeDialog(false);
  };

  // Subtitle handlers
  const handleAddSubtitle = (track: SubtitleTrack) => {
    setSubtitles((prev) => [...prev, track]);
    setActiveSubtitleId(track.id);
  };

  const handleRemoveSubtitle = (id: string) => {
    setSubtitles((prev) => prev.filter((t) => t.id !== id));
  };

  const handleToggleSubtitle = (id: string | null) => {
    setActiveSubtitleId(id);
  };

  const handleStyleChange = (partial: Partial<SubtitleStyle>) => {
    setSubtitleStyle((prev) => ({ ...prev, ...partial }));
  };

  if (!originalUrl) {
    return (
      <MainLayout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4">
          <AlertCircle className="h-12 w-12 text-destructive" />
          <p className="text-muted-foreground text-balance text-center">
            No video URL provided. Please go back and enter a URL to watch.
          </p>
          <Button onClick={() => navigate('/')} variant="secondary" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Go Home
          </Button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-0 md:px-4 md:py-6">
        {/* Back button */}
        <div className="px-4 pb-3 md:px-0 md:pb-4 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </div>

        {/* Loading State */}
        {analyzing && (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-4 bg-black md:rounded md:border md:border-border">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground animate-pulse">Analyzing URL and extracting media streams...</p>
          </div>
        )}

        {/* Player Error / Fallback State */}
        {!analyzing && (!analyzerResult?.videoFound || playerError) && !iframeFallback && (
          <div className="flex aspect-video w-full flex-col items-center justify-center gap-4 bg-black/50 px-6 text-center md:rounded md:border md:border-border">
            <AlertCircle className="h-12 w-12 text-destructive" />
            <h2 className="text-lg font-semibold text-foreground">
              {playerError ? 'Playback Failed' : 'No playable video stream detected'}
            </h2>
            <p className="max-w-md text-sm text-muted-foreground text-balance">
              {playerError || 'We could not find a supported video stream at this URL. The content might be protected, require login, or use an unsupported player.'}
            </p>
            <div className="flex items-center gap-3 mt-2">
              <Button onClick={() => analyzeUrl(originalUrl)} variant="secondary">
                Try Again
              </Button>
              <Button onClick={() => setIframeFallback(true)} variant="default">
                Open in Web View
              </Button>
            </div>
          </div>
        )}

        {/* Iframe Fallback */}
        {!analyzing && iframeFallback && (
          <div className="w-full aspect-video overflow-hidden md:rounded md:border md:border-border bg-black relative">
            <div className="absolute top-0 left-0 right-0 p-2 bg-gradient-to-b from-black/80 to-transparent z-10 flex justify-between items-center pointer-events-none">
              <span className="text-xs font-medium text-white px-2 py-1 bg-black/50 rounded pointer-events-auto">Web View Mode</span>
              <Button size="sm" variant="ghost" className="h-7 text-white hover:bg-white/20 pointer-events-auto" onClick={() => setIframeFallback(false)}>Close</Button>
            </div>
            <iframe 
              src={originalUrl} 
              className="w-full h-full border-0" 
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              sandbox="allow-forms allow-scripts allow-same-origin allow-presentation allow-popups"
            />
          </div>
        )}

        {/* Player */}
        {!analyzing && analyzerResult?.videoFound && analyzerResult.detectedType === 'YouTube' && analyzerResult.extractedVideoUrl && !iframeFallback && (
          <div className="w-full aspect-video overflow-hidden md:rounded md:border md:border-border bg-black">
            <iframe
              src={analyzerResult.extractedVideoUrl}
              className="w-full h-full border-0"
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        )}

        {!analyzing && analyzerResult?.videoFound && analyzerResult.detectedType !== 'YouTube' && !iframeFallback && metadata.url && (
          <div className="w-full overflow-hidden md:rounded md:border md:border-border">
            <VideoPlayer
              url={metadata.url}
              initialPosition={resolvedPosition}
              defaultVolume={settings.defaultVolume}
              defaultSpeed={settings.defaultSpeed}
              reqHeaders={metadata.reqHeaders}
              subtitles={subtitles}
              forceProxy={
                (metadata.url.startsWith('http://') && window.location.protocol === 'https:') ||
                (!metadata.url.includes(window.location.hostname) && !['HLS', 'DASH'].includes(metadata.format || ''))
              }
              subtitleStyle={subtitleStyle}
              activeSubtitleId={activeSubtitleId}
              onTimeUpdate={handleTimeUpdate}
              onMetadataLoaded={handleMetadataLoaded}
              onError={handleError}
            />
          </div>
        )}

        {/* Title */}
        <div className="px-4 py-3 md:px-0 md:py-4">
          <h1 className="text-base font-semibold text-foreground text-balance md:text-lg">
            {metadata.fileName || analyzerResult?.detectedType || 'Loading...'}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">{metadata.format || 'Unknown format'}</p>
        </div>

        {/* Info + Subtitles + Inspector */}
        <div className="grid gap-4 px-4 pb-8 md:grid-cols-2 md:px-0">
          <VideoInfoPanel metadata={metadata} />
          
          {analyzerResult && (
            <UrlInspectorPanel result={analyzerResult} />
          )}

          {analyzerResult?.videoFound && (
            <SubtitlePanel
              subtitles={subtitles}
              activeId={activeSubtitleId}
              style={subtitleStyle}
              onAdd={handleAddSubtitle}
              onRemove={handleRemoveSubtitle}
              onToggle={handleToggleSubtitle}
              onStyleChange={handleStyleChange}
            />
          )}

          {settings.debugMode && analyzerResult && (
            <div className="md:col-span-2">
              <DebugModePanel result={analyzerResult} />
            </div>
          )}
        </div>
      </div>

      {/* Resume dialog */}
      <ResumeDialog
        open={showResumeDialog}
        lastPosition={initialPosition}
        onResume={handleResume}
        onStartOver={handleStartOver}
      />
    </MainLayout>
  );
}
