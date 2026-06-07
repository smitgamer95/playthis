import { useState } from 'react';
import { Info, Copy, Share2, Check, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { formatTime, formatFileSize, generateShareUrl } from '@/lib/videoUtils';
import type { VideoMetadata } from '@/types/video';

interface VideoInfoPanelProps {
  metadata: VideoMetadata;
}

export default function VideoInfoPanel({ metadata }: VideoInfoPanelProps) {
  const [copied, setCopied] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const handleCopyShare = async () => {
    const shareUrl = generateShareUrl(metadata.url);
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast.success('Share link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyUrl = async () => {
    await navigator.clipboard.writeText(metadata.url);
    setCopiedUrl(true);
    toast.success('URL copied!');
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const rows: { label: string; value: string | undefined }[] = [
    { label: 'File Name', value: metadata.fileName || '—' },
    { label: 'Format', value: metadata.format || '—' },
    { label: 'Resolution', value: metadata.resolution || 'Detecting...' },
    { label: 'Duration', value: metadata.duration ? formatTime(metadata.duration) : '—' },
    { label: 'File Size', value: metadata.fileSize ? formatFileSize(metadata.fileSize) : '—' },
  ];

  return (
    <div className="rounded border border-border bg-card p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Video Info</h3>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopyShare}
            className="h-7 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-primary" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            {copied ? 'Copied!' : 'Share'}
          </Button>
        </div>
      </div>

      {/* URL row */}
      <div className="rounded bg-muted/50 px-3 py-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground mb-0.5">URL</p>
            <p className="text-xs text-foreground break-all leading-relaxed">{metadata.url}</p>
          </div>
          <div className="flex shrink-0 gap-1 mt-0.5">
            <button
              onClick={handleCopyUrl}
              className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Copy URL"
            >
              {copiedUrl ? <Check className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
            </button>
            <a
              href={metadata.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Open URL"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Metadata rows */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {rows.map(({ label, value }) => (
          <div key={label}>
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
            <p className="mt-0.5 text-xs text-foreground font-medium truncate">{value}</p>
          </div>
        ))}
      </div>

      {/* Share URL display */}
      <div className="rounded border border-border/50 bg-muted/30 px-3 py-2">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">Shareable Link</p>
        <p className="text-xs text-primary break-all font-mono leading-relaxed">
          {generateShareUrl(metadata.url)}
        </p>
      </div>
    </div>
  );
}
