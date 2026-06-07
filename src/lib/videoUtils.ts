// Utility functions for PlayThis

/** Extract a human-readable title from a video URL */
export function extractTitle(url: string): string {
  try {
    const u = new URL(url);
    const pathname = u.pathname;
    const parts = pathname.split('/').filter(Boolean);
    const last = parts[parts.length - 1] ?? '';
    const name = decodeURIComponent(last);
    // Remove extension
    return name.replace(/\.[^.]+$/, '') || u.hostname || 'Untitled Video';
  } catch {
    return 'Untitled Video';
  }
}

/** Detect format from URL */
export function detectFormat(url: string): string {
  const lower = url.toLowerCase().split('?')[0];
  if (lower.endsWith('.mp4')) return 'MP4';
  if (lower.endsWith('.webm')) return 'WebM';
  if (lower.endsWith('.mov')) return 'MOV';
  if (lower.endsWith('.ogg') || lower.endsWith('.ogv')) return 'OGG';
  if (lower.endsWith('.m3u8')) return 'HLS';
  if (lower.endsWith('.ts')) return 'MPEG-TS';
  if (lower.includes('m3u8')) return 'HLS';
  return 'Video';
}

/** Format seconds to HH:MM:SS or MM:SS */
export function formatTime(seconds: number): string {
  if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Format bytes to human-readable size */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

/** Generate a shareable PlayThis URL */
export function generateShareUrl(videoUrl: string): string {
  const base = window.location.origin;
  return `${base}/watch?url=${encodeURIComponent(videoUrl)}`;
}

/** Validate whether a string looks like a URL */
export function isValidUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Format a relative date string */
export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

/** Convert SRT content to VTT format */
export function srtToVtt(srt: string): string {
  return (
    'WEBVTT\n\n' +
    srt
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2')
      .trim()
  );
}

/** Create a Blob URL from VTT content */
export function createVttBlobUrl(vttContent: string): string {
  const blob = new Blob([vttContent], { type: 'text/vtt' });
  return URL.createObjectURL(blob);
}

/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
