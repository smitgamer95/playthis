import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Play, RotateCcw } from 'lucide-react';
import { formatTime } from '@/lib/videoUtils';

interface ResumeDialogProps {
  open: boolean;
  lastPosition: number;
  onResume: () => void;
  onStartOver: () => void;
}

export default function ResumeDialog({
  open,
  lastPosition,
  onResume,
  onStartOver,
}: ResumeDialogProps) {
  return (
    <Dialog open={open}>
      <DialogContent
        className="max-w-[calc(100%-2rem)] md:max-w-sm border-border bg-card"
        onInteractOutside={onStartOver}
      >
        <DialogHeader>
          <DialogTitle className="text-balance">Resume Playback?</DialogTitle>
          <DialogDescription className="text-pretty">
            You previously watched this video. Continue from{' '}
            <span className="font-semibold text-primary">{formatTime(lastPosition)}</span>?
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-3 pt-2">
          <Button onClick={onResume} className="flex-1 gap-2">
            <Play className="h-4 w-4 fill-current" />
            Resume
          </Button>
          <Button variant="secondary" onClick={onStartOver} className="flex-1 gap-2">
            <RotateCcw className="h-4 w-4" />
            Start Over
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
