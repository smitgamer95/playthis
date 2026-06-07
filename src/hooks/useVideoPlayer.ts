import {
  useRef, useEffect, useState, useCallback, type RefObject
} from 'react';
import Hls from 'hls.js';
import { detectFormat } from '@/lib/videoUtils';
import { supabase } from '@/db/supabase';

interface UseVideoPlayerOptions {
  url: string;
  initialPosition?: number;
  defaultVolume?: number;
  defaultSpeed?: number;
  forceProxy?: boolean;
  reqHeaders?: Record<string, string>;
  onTimeUpdate?: (time: number, duration: number) => void;
  onMetadataLoaded?: (width: number, height: number, duration: number) => void;
  onError?: (msg: string) => void;
}

interface VideoPlayerState {
  playing: boolean;
  currentTime: number;
  duration: number;
  buffered: number;
  volume: number;
  muted: boolean;
  speed: number;
  fullscreen: boolean;
  pip: boolean;
  waiting: boolean; // buffering
  error: string | null;
  resolution: string;
  qualities: { id: number; height: number; name: string }[];
  currentQuality: number; // -1 for auto
}

interface VideoPlayerControls {
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  seek: (time: number) => void;
  skip: (seconds: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  setSpeed: (s: number) => void;
  setQuality: (levelId: number) => void;
  toggleFullscreen: () => void;
  togglePip: () => void;
}

// Helper to get proxy url
const getProxyUrl = async (targetUrl: string, noRange = false, reqHeaders?: Record<string, string>) => {
  let functionUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/proxy?url=${encodeURIComponent(targetUrl)}${noRange ? '&no_range=1' : ''}`;
  if (reqHeaders && Object.keys(reqHeaders).length > 0) {
    functionUrl += `&req_headers=${encodeURIComponent(JSON.stringify(reqHeaders))}`;
  }
  return functionUrl;
};

export function useVideoPlayer(
  videoRef: RefObject<HTMLVideoElement | null>,
  containerRef: RefObject<HTMLDivElement | null>,
  options: UseVideoPlayerOptions
): [VideoPlayerState, VideoPlayerControls] {
  const {
    url,
    initialPosition = 0,
    defaultVolume = 1,
    defaultSpeed = 1,
    forceProxy = false,
    reqHeaders,
    onTimeUpdate,
    onMetadataLoaded,
    onError,
  } = options;

  const hlsRef = useRef<Hls | null>(null);
  const [proxyUrl, setProxyUrl] = useState<string | null>(null);
  const [proxyState, setProxyState] = useState<'none' | 'proxy' | 'proxy_no_range'>(forceProxy ? 'proxy' : 'none');
  const [activeUrl, setActiveUrl] = useState(url);

  // Initialize
  useEffect(() => {
    if (forceProxy || (reqHeaders && Object.keys(reqHeaders).length > 0)) {
      setProxyState('proxy');
      getProxyUrl(url, false, reqHeaders).then(pUrl => {
        setProxyUrl(pUrl);
        setActiveUrl(pUrl);
      });
    } else {
      setActiveUrl(url);
      setProxyState('none');
      setProxyUrl(null);
    }
  }, [url, forceProxy, reqHeaders]);

  const [state, setState] = useState<VideoPlayerState>({
    playing: false,
    currentTime: 0,
    duration: 0,
    buffered: 0,
    volume: defaultVolume,
    muted: false,
    speed: defaultSpeed,
    fullscreen: false,
    pip: false,
    waiting: false,
    error: null,
    resolution: '',
    qualities: [],
    currentQuality: -1,
  });

  const setPartial = useCallback((partial: Partial<VideoPlayerState>) => {
    setState((prev) => ({ ...prev, ...partial }));
  }, []);

  // Initialize HLS or native video
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !activeUrl) return;

    // Destroy previous HLS instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    setPartial({ error: null, waiting: true, playing: false, currentTime: 0, duration: 0 });

    const format = detectFormat(url); // use original url for format detection
    const isHls = format === 'HLS' || url.toLowerCase().includes('m3u8');

    if (isHls) {
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
          backBufferLength: 90,
        });
        hlsRef.current = hls;
        hls.loadSource(activeUrl);
        hls.attachMedia(video);
        hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
          const qualities = data.levels.map((level, index) => ({
            id: index,
            height: level.height,
            name: level.height ? `${level.height}p` : 'Unknown',
          }));
          setPartial({ qualities, currentQuality: -1 });
        });
        
        hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
          const level = hls.levels[data.level];
          if (level && level.height) {
            setPartial({ resolution: `${level.width}x${level.height}` });
          }
        });

        hls.on(Hls.Events.ERROR, async (_, data) => {
          if (data.fatal) {
            if (proxyState === 'none') {
              const pUrl = await getProxyUrl(url, false, reqHeaders);
              setProxyState('proxy');
              setActiveUrl(pUrl);
            } else if (proxyState === 'proxy') {
              const pUrl = await getProxyUrl(url, true, reqHeaders); // try no-range
              setProxyState('proxy_no_range');
              setActiveUrl(pUrl);
            } else {
              onError?.('Failed to load HLS stream even with proxy.');
              setPartial({ error: 'Failed to load HLS stream.', waiting: false });
            }
          }
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // Safari native HLS
        video.src = activeUrl;
      } else {
        const msg = 'HLS is not supported in this browser.';
        onError?.(msg);
        setPartial({ error: msg, waiting: false });
        return;
      }
    } else {
      video.src = activeUrl;
    }

    video.volume = defaultVolume;
    video.playbackRate = defaultSpeed;

    const handleMetadata = () => {
      const w = video.videoWidth;
      const h = video.videoHeight;
      const duration = video.duration;
      const resolution = w && h ? `${w}×${h}` : '';
      setPartial({ duration, resolution, waiting: false });
      onMetadataLoaded?.(w, h, duration);

      if (initialPosition > 5) {
        video.currentTime = initialPosition;
      }
    };

    const handleTimeUpdate = () => {
      const ct = video.currentTime;
      const dur = video.duration || 0;
      // Update buffered
      let buffered = 0;
      if (video.buffered.length > 0) {
        buffered = (video.buffered.end(video.buffered.length - 1) / dur) * 100;
      }
      setPartial({ currentTime: ct, buffered: isNaN(buffered) ? 0 : buffered });
      onTimeUpdate?.(ct, dur);
    };

    const handleWaiting = () => setPartial({ waiting: true });
    const handleCanPlay = () => setPartial({ waiting: false });
    const handlePlay = () => setPartial({ playing: true });
    const handlePause = () => setPartial({ playing: false });
    const handleDurationChange = () => {
      setPartial({ duration: video.duration || 0 });
    };
    const handleError = async () => {
      if (proxyState === 'none' && activeUrl === url) {
        const pUrl = await getProxyUrl(url, false, reqHeaders);
        setProxyState('proxy');
        setActiveUrl(pUrl);
      } else if (proxyState === 'proxy') {
        const pUrl = await getProxyUrl(url, true, reqHeaders); // disable chunk loading
        setProxyState('proxy_no_range');
        setActiveUrl(pUrl);
      } else {
        const msg = 'Unable to load video. The URL may be invalid, restricted by CORS, or the format is not supported.';
        onError?.(msg);
        setPartial({ error: msg, waiting: false });
      }
    };
    const handleEnded = () => setPartial({ playing: false });

    video.addEventListener('loadedmetadata', handleMetadata);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('durationchange', handleDurationChange);
    video.addEventListener('error', handleError);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('loadedmetadata', handleMetadata);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('durationchange', handleDurationChange);
      video.removeEventListener('error', handleError);
      video.removeEventListener('ended', handleEnded);

      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUrl]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFsChange = () => {
      setPartial({ fullscreen: !!document.fullscreenElement });
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, [setPartial]);

  // PiP change listener
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const handleEnterPip = () => setPartial({ pip: true });
    const handleLeavePip = () => setPartial({ pip: false });
    video.addEventListener('enterpictureinpicture', handleEnterPip);
    video.addEventListener('leavepictureinpicture', handleLeavePip);
    return () => {
      video.removeEventListener('enterpictureinpicture', handleEnterPip);
      video.removeEventListener('leavepictureinpicture', handleLeavePip);
    };
  }, [videoRef, setPartial]);

  // Controls
  const play = useCallback(() => { videoRef.current?.play(); }, [videoRef]);
  const pause = useCallback(() => { videoRef.current?.pause(); }, [videoRef]);
  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.paused ? video.play() : video.pause();
  }, [videoRef]);

  const seek = useCallback((time: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(0, Math.min(time, video.duration || 0));
  }, [videoRef]);

  const skip = useCallback((seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(0, Math.min(video.currentTime + seconds, video.duration || 0));
  }, [videoRef]);

  const setVolume = useCallback((v: number) => {
    const video = videoRef.current;
    if (!video) return;
    const clamped = Math.max(0, Math.min(1, v));
    video.volume = clamped;
    video.muted = clamped === 0;
    setPartial({ volume: clamped, muted: clamped === 0 });
  }, [videoRef, setPartial]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setPartial({ muted: video.muted });
  }, [videoRef, setPartial]);

  const setSpeed = useCallback((s: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = s;
    setPartial({ speed: s });
  }, [videoRef, setPartial]);

  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    if (!container) return;
    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {}
  }, [containerRef]);

  const togglePip = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await video.requestPictureInPicture();
      }
    } catch {}
  }, [videoRef]);

  const setQuality = useCallback((levelId: number) => {
    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelId;
      setPartial({ currentQuality: levelId });
    }
  }, [setPartial]);

  return [
    state,
    { play, pause, togglePlay, seek, skip, setVolume, toggleMute, setSpeed, setQuality, toggleFullscreen, togglePip },
  ];
}
