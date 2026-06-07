import { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, X, Link as LinkIcon, AlertCircle } from 'lucide-react';
import { isValidUrl } from '@/lib/videoUtils';
import { cn } from '@/lib/utils';

interface UrlInputProps {
  onPlay?: (url: string) => void;
}

export default function UrlInput({ onPlay }: UrlInputProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handlePlay = useCallback(() => {
    const trimmed = url.trim();
    if (!trimmed) {
      setError('Please enter a video URL.');
      inputRef.current?.focus();
      return;
    }
    if (!isValidUrl(trimmed)) {
      setError('Invalid URL format. Please enter a valid video URL starting with http:// or https://');
      return;
    }
    setError('');
    if (onPlay) {
      onPlay(trimmed);
    } else {
      navigate(`/watch?url=${encodeURIComponent(trimmed)}`);
    }
  }, [url, navigate, onPlay]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handlePlay();
  };

  const handleClear = () => {
    setUrl('');
    setError('');
    inputRef.current?.focus();
  };

  // Drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => setDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const text = e.dataTransfer.getData('text/plain') || e.dataTransfer.getData('text/uri-list');
    if (text) {
      setUrl(text.trim());
      setError('');
    }
  };

  return (
    <div className="w-full space-y-3">
      {/* Main input */}
      <div
        className={cn(
          'relative flex items-center rounded border transition-all duration-200',
          dragging
            ? 'border-primary bg-primary/5 shadow-[0_0_0_2px_hsl(var(--primary)/0.3)]'
            : error
            ? 'border-destructive bg-input'
            : 'border-border bg-input focus-within:border-primary focus-within:shadow-[0_0_0_2px_hsl(var(--primary)/0.15)]'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <LinkIcon className="ml-4 h-5 w-5 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          type="url"
          value={url}
          onChange={(e) => { setUrl(e.target.value); setError(''); }}
          onKeyDown={handleKeyDown}
          placeholder="Paste video URL here..."
          className="flex-1 bg-transparent px-3 py-4 text-base text-foreground placeholder:text-muted-foreground focus:outline-none md:text-lg"
          autoFocus
          aria-label="Video URL"
          aria-describedby={error ? 'url-error' : undefined}
        />
        {url && (
          <button
            onClick={handleClear}
            className="mr-2 flex h-8 w-8 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Clear URL"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div id="url-error" className="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="text-pretty">{error}</span>
        </div>
      )}

      {/* Drag hint */}
      {dragging && (
        <p className="text-center text-sm text-primary">Drop URL here</p>
      )}

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          onClick={handlePlay}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 md:text-base"
        >
          <Play className="h-5 w-5 fill-current" />
          Play Video
        </button>
        {url && (
          <button
            onClick={handleClear}
            className="flex h-12 items-center justify-center rounded border border-border px-4 text-sm text-muted-foreground transition-colors hover:border-foreground/50 hover:text-foreground"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
