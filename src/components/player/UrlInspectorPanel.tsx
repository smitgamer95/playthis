import { Activity, CheckCircle2, XCircle, Link as LinkIcon, CornerDownRight, FileType, Search } from 'lucide-react';
import type { AnalyzerResult } from '@/types/video';

interface UrlInspectorPanelProps {
  result: AnalyzerResult;
}

export default function UrlInspectorPanel({ result }: UrlInspectorPanelProps) {
  return (
    <div className="rounded border border-border bg-card p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Activity className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">URL Inspector</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Status indicator */}
        <div className="flex items-center gap-3 rounded bg-muted/50 p-3 col-span-1 md:col-span-2">
          {result.videoFound ? (
            <CheckCircle2 className="h-5 w-5 text-green-500" />
          ) : (
            <XCircle className="h-5 w-5 text-destructive" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">
              {result.videoFound ? 'Video Stream Found' : 'No Video Found'}
            </p>
            <p className="text-xs text-muted-foreground">
              {result.detectedType}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium text-foreground">HTTP {result.statusCode}</p>
          </div>
        </div>

        {/* URLs */}
        <div className="col-span-1 md:col-span-2 space-y-2">
          <div>
            <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">
              <LinkIcon className="h-3 w-3" /> Original URL
            </p>
            <p className="text-xs text-foreground break-all bg-muted/30 p-2 rounded">{result.originalUrl}</p>
          </div>
          
          {result.originalUrl !== result.finalUrl && (
            <div>
              <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5 mt-1">
                <CornerDownRight className="h-3 w-3" /> Resolved URL ({result.redirectCount} redirects)
              </p>
              <p className="text-xs text-foreground break-all bg-muted/30 p-2 rounded">{result.finalUrl}</p>
            </div>
          )}
          
          {result.extractedVideoUrl && result.extractedVideoUrl !== result.finalUrl && result.extractedVideoUrl !== result.originalUrl && (
             <div>
             <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-primary mb-0.5 mt-1">
               <Search className="h-3 w-3" /> Extracted Stream
             </p>
             <p className="text-xs text-primary break-all bg-primary/5 border border-primary/20 p-2 rounded">{result.extractedVideoUrl}</p>
           </div>
          )}
        </div>

        {/* Meta */}
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">
            <FileType className="h-3 w-3" /> Content Type
          </p>
          <p className="text-xs font-mono text-foreground truncate">{result.contentType || 'Unknown'}</p>
        </div>
      </div>
    </div>
  );
}
