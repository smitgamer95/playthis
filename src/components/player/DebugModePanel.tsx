import { useState } from 'react';
import { Terminal, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { AnalyzerResult } from '@/types/video';
import { cn } from '@/lib/utils';

interface DebugModePanelProps {
  result: AnalyzerResult;
}

export default function DebugModePanel({ result }: DebugModePanelProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState<{ [key: string]: boolean }>({
    logs: true,
    headers: false,
    preview: false,
  });

  const toggleSection = (key: string) => {
    setExpanded(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const copyDebugData = async () => {
    await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded border border-border bg-[#0a0a0a] p-4 space-y-4 font-mono">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-primary">Developer Debug</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={copyDebugData}
          className="h-7 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied' : 'Copy JSON'}
        </Button>
      </div>

      <div className="space-y-2">
        {/* Logs */}
        <div className="rounded border border-border/50 bg-black overflow-hidden">
          <button 
            onClick={() => toggleSection('logs')}
            className="flex w-full items-center justify-between bg-muted/20 p-2 text-xs text-muted-foreground hover:bg-muted/30"
          >
            <span>Extraction Logs ({result.logs?.length || 0})</span>
            {expanded.logs ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
          {expanded.logs && (
            <div className="p-3 space-y-2 text-[10px] sm:text-xs">
              {result.logs?.map((log, i) => (
                <div key={i} className="flex gap-3">
                  <span className="text-muted-foreground w-6 text-right shrink-0">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-semibold text-primary/80">[{log.step}]</span>
                      {log.status && (
                        <span className={cn(
                          "px-1 rounded",
                          log.status >= 400 ? "bg-destructive/20 text-destructive" : "bg-green-500/20 text-green-500"
                        )}>
                          {log.status}
                        </span>
                      )}
                    </div>
                    {log.message && <p className="text-foreground mb-0.5">{log.message}</p>}
                    <p className="text-muted-foreground/80 break-all">{log.url}</p>
                  </div>
                </div>
              ))}
              {(!result.logs || result.logs.length === 0) && (
                <p className="text-muted-foreground italic">No logs available</p>
              )}
            </div>
          )}
        </div>

        {/* Headers */}
        <div className="rounded border border-border/50 bg-black overflow-hidden">
          <button 
            onClick={() => toggleSection('headers')}
            className="flex w-full items-center justify-between bg-muted/20 p-2 text-xs text-muted-foreground hover:bg-muted/30"
          >
            <span>Response Headers</span>
            {expanded.headers ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
          {expanded.headers && (
            <div className="p-3 text-[10px] sm:text-xs text-muted-foreground whitespace-pre-wrap break-all overflow-x-auto">
              {Object.entries(result.responseHeaders || {}).map(([k, v]) => (
                <div key={k} className="mb-1">
                  <span className="text-foreground font-semibold">{k}:</span> {v}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Content Preview */}
        {result.contentPreview && (
           <div className="rounded border border-border/50 bg-black overflow-hidden">
           <button 
             onClick={() => toggleSection('preview')}
             className="flex w-full items-center justify-between bg-muted/20 p-2 text-xs text-muted-foreground hover:bg-muted/30"
           >
             <span>Content Preview (first 500 chars)</span>
             {expanded.preview ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
           </button>
           {expanded.preview && (
             <div className="p-3 text-[10px] sm:text-xs text-muted-foreground whitespace-pre-wrap break-all overflow-x-auto">
               {result.contentPreview}
             </div>
           )}
         </div>
        )}
      </div>
    </div>
  );
}
