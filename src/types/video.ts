// Video-related type definitions for PlayThis

export interface LogEntry {
  step: string;
  url: string;
  status?: number;
  message?: string;
}

export interface AnalyzerResult {
  originalUrl: string;
  finalUrl: string;
  extractedVideoUrl: string | null;
  contentType: string;
  statusCode: number;
  redirectCount: number;
  redirectChain: string[];
  detectedType: string;
  videoFound: boolean;
  isDownload?: boolean;
  headers?: Record<string, string>;
  contentPreview: string;
  requestHeaders: Record<string, string>;
  responseHeaders: Record<string, string>;
  logs: LogEntry[];
  error?: string;
}

export interface VideoHistoryEntry {
  id: string;
  url: string;
  finalUrl?: string; // Add finalUrl to history
  title: string;
  format: string;
  duration: number;
  lastPosition: number;
  progress: number;
  watchedAt: string;
  thumbnail?: string;
  detectedType?: string; // Add detected type to history
}

export interface SubtitleTrack {
  id: string;
  label: string;
  src: string;
  srcLang: string;
  type: 'srt' | 'vtt' | 'url';
}

export interface SubtitleStyle {
  fontSize: number; // px
  color: string; // hex
  backgroundColor: string; // hex with opacity
  opacity: number; // 0–1
}

export interface VideoMetadata {
  fileName: string;
  url: string;
  format: string;
  resolution?: string;
  duration?: number;
  fileSize?: number;
  isDownload?: boolean; // new
  reqHeaders?: Record<string, string>; // new
}

export interface PlayerSettings {
  defaultVolume: number;
  defaultSpeed: number;
  autoResume: boolean;
  debugMode: boolean; // Add debug mode setting
}

export type PlaybackSpeed = 0.5 | 0.75 | 1 | 1.25 | 1.5 | 2;
