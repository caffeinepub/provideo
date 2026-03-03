import { useState } from 'react';
import { X, Flag, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ReportModalProps {
  targetName: string;
  onClose: () => void;
}

const REPORT_REASONS = [
  { value: 'nudity', label: 'Nudity / Sexual Content' },
  { value: 'harassment', label: 'Harassment / Bullying' },
  { value: 'spam', label: 'Spam / Scam' },
  { value: 'fake', label: 'Fake Profile' },
  { value: 'underage', label: 'Underage User' },
  { value: 'other', label: 'Other' },
];

export default function ReportModal({ targetName, onClose }: ReportModalProps) {
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [blockUser, setBlockUser] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!reason) {
      toast.error('Please select a reason');
      return;
    }
    setSubmitting(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 800));
    setSubmitting(false);
    toast.success(blockUser ? 'User reported and blocked.' : 'Report submitted. Thank you!');
    onClose();
  };

  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm">
      <div className="glass-card-strong w-full max-w-md rounded-t-3xl p-6 animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Flag className="w-5 h-5 text-destructive" />
            <h3 className="font-display font-bold text-lg">Report {targetName}</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full glass-card flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Reason */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Reason *</Label>
            <Select onValueChange={setReason}>
              <SelectTrigger className="bg-muted/50 border-border">
                <SelectValue placeholder="Select a reason..." />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border">
                {REPORT_REASONS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div>
            <Label className="text-sm font-semibold mb-2 block">Additional Details (optional)</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened..."
              className="bg-muted/50 border-border resize-none"
              rows={3}
            />
          </div>

          {/* Block checkbox */}
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              onClick={() => setBlockUser((b) => !b)}
              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                blockUser ? 'bg-destructive border-destructive' : 'border-muted-foreground'
              }`}
            >
              {blockUser && <span className="text-white text-xs">✓</span>}
            </div>
            <span className="text-sm">Also block this user</span>
          </label>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={submitting || !reason}
            className="btn-gradient w-full py-3 rounded-xl font-display font-bold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit Report'}
          </button>
        </div>
      </div>
    </div>
  );
}
