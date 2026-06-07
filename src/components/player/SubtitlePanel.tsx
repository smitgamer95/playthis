import { useState, useRef } from 'react';
import { Captions, Upload, Link, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { srtToVtt, createVttBlobUrl } from '@/lib/videoUtils';
import type { SubtitleTrack, SubtitleStyle } from '@/types/video';

interface SubtitlePanelProps {
  subtitles: SubtitleTrack[];
  activeId: string | null;
  style: SubtitleStyle;
  onAdd: (track: SubtitleTrack) => void;
  onRemove: (id: string) => void;
  onToggle: (id: string | null) => void;
  onStyleChange: (style: Partial<SubtitleStyle>) => void;
}

export default function SubtitlePanel({
  subtitles,
  activeId,
  style,
  onAdd,
  onRemove,
  onToggle,
  onStyleChange,
}: SubtitlePanelProps) {
  const [subtitleUrl, setSubtitleUrl] = useState('');
  const [urlError, setUrlError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      let vttUrl: string;

      if (file.name.endsWith('.srt')) {
        const vttContent = srtToVtt(content);
        vttUrl = createVttBlobUrl(vttContent);
      } else {
        vttUrl = createVttBlobUrl(content);
      }

      const track: SubtitleTrack = {
        id: crypto.randomUUID(),
        label: file.name.replace(/\.(srt|vtt)$/i, ''),
        src: vttUrl,
        srcLang: 'en',
        type: file.name.endsWith('.srt') ? 'srt' : 'vtt',
      };
      onAdd(track);
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  const handleUrlAdd = () => {
    if (!subtitleUrl.trim()) {
      setUrlError('Please enter a subtitle URL.');
      return;
    }
    try {
      new URL(subtitleUrl);
    } catch {
      setUrlError('Invalid URL format.');
      return;
    }
    const track: SubtitleTrack = {
      id: crypto.randomUUID(),
      label: 'External Subtitles',
      src: subtitleUrl.trim(),
      srcLang: 'en',
      type: 'url',
    };
    onAdd(track);
    setSubtitleUrl('');
    setUrlError('');
  };

  return (
    <div className="rounded border border-border bg-card p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Captions className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">Subtitles</h3>
      </div>

      {/* Upload & URL */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="gap-1.5 text-xs"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload SRT / VTT
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".srt,.vtt"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>

        <div className="flex gap-2">
          <Input
            value={subtitleUrl}
            onChange={(e) => { setSubtitleUrl(e.target.value); setUrlError(''); }}
            placeholder="Subtitle URL (.vtt)"
            className="text-xs h-8 px-2 bg-input"
            onKeyDown={(e) => e.key === 'Enter' && handleUrlAdd()}
          />
          <Button size="sm" onClick={handleUrlAdd} className="h-8 px-3 shrink-0">
            <Link className="h-3.5 w-3.5" />
          </Button>
        </div>
        {urlError && <p className="text-xs text-destructive">{urlError}</p>}
      </div>

      {/* Track list */}
      {subtitles.length > 0 && (
        <div className="space-y-1.5">
          {/* Off option */}
          <button
            onClick={() => onToggle(null)}
            className={cn(
              'flex w-full items-center justify-between rounded px-3 py-1.5 text-xs transition-colors',
              activeId === null
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-muted-foreground hover:bg-muted'
            )}
          >
            <span>Off</span>
            {activeId === null && <span className="text-primary">●</span>}
          </button>
          {subtitles.map((track) => (
            <div key={track.id} className="flex items-center gap-1">
              <button
                onClick={() => onToggle(track.id)}
                className={cn(
                  'flex flex-1 items-center justify-between rounded px-3 py-1.5 text-xs transition-colors',
                  activeId === track.id
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-muted-foreground hover:bg-muted'
                )}
              >
                <span className="truncate">{track.label}</span>
                {activeId === track.id && <span className="text-primary shrink-0 ml-2">●</span>}
              </button>
              <button
                onClick={() => { onRemove(track.id); if (activeId === track.id) onToggle(null); }}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-destructive transition-colors"
                aria-label="Remove subtitle"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Subtitle style */}
      {subtitles.length > 0 && activeId !== null && (
        <div className="space-y-3 border-t border-border pt-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Style</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Font Size</Label>
              <span className="text-xs text-foreground">{style.fontSize}px</span>
            </div>
            <Slider
              min={12}
              max={32}
              step={2}
              value={[style.fontSize]}
              onValueChange={([v]) => onStyleChange({ fontSize: v })}
              className="w-full"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <Label className="text-xs text-muted-foreground">Text Color</Label>
            <input
              type="color"
              value={style.color}
              onChange={(e) => onStyleChange({ color: e.target.value })}
              className="h-7 w-10 cursor-pointer rounded border border-border bg-transparent"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <Label className="text-xs text-muted-foreground">Background</Label>
            <input
              type="color"
              value={style.backgroundColor}
              onChange={(e) => onStyleChange({ backgroundColor: e.target.value })}
              className="h-7 w-10 cursor-pointer rounded border border-border bg-transparent"
            />
          </div>
        </div>
      )}
    </div>
  );
}
