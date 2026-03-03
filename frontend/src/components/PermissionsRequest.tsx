import { useState } from 'react';
import { Camera, Mic, MapPin, CheckCircle, AlertCircle, Loader2, Shield } from 'lucide-react';
import { toast } from 'sonner';

interface PermissionsRequestProps {
  onNext: () => void;
}

type PermStatus = 'idle' | 'loading' | 'granted' | 'denied';

export default function PermissionsRequest({ onNext }: PermissionsRequestProps) {
  const [cameraStatus, setCameraStatus] = useState<PermStatus>('idle');
  const [micStatus, setMicStatus] = useState<PermStatus>('idle');
  const [locationStatus, setLocationStatus] = useState<PermStatus>('idle');
  const [requesting, setRequesting] = useState(false);

  const requestPermissions = async () => {
    setRequesting(true);
    setCameraStatus('loading');
    setMicStatus('loading');
    setLocationStatus('loading');

    // Camera + Mic
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      stream.getTracks().forEach((t) => t.stop());
      setCameraStatus('granted');
      setMicStatus('granted');
    } catch {
      setCameraStatus('denied');
      setMicStatus('denied');
      toast.error('Camera/Microphone access denied. Some features may be limited.');
    }

    // Location
    try {
      await new Promise<void>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(() => resolve(), reject, { timeout: 5000 });
      });
      setLocationStatus('granted');
    } catch {
      setLocationStatus('denied');
    }

    setRequesting(false);
  };

  const allDone = cameraStatus !== 'idle' && micStatus !== 'idle' && locationStatus !== 'idle';

  const permissions = [
    {
      icon: Camera,
      label: 'Camera',
      desc: 'Required for video calls',
      status: cameraStatus,
      color: 'text-blue-400',
    },
    {
      icon: Mic,
      label: 'Microphone',
      desc: 'Required for audio during calls',
      status: micStatus,
      color: 'text-green-400',
    },
    {
      icon: MapPin,
      label: 'Location',
      desc: 'Used for regional matching',
      status: locationStatus,
      color: 'text-orange-400',
    },
  ];

  const StatusIcon = ({ status }: { status: PermStatus }) => {
    if (status === 'loading') return <Loader2 className="w-5 h-5 animate-spin text-primary" />;
    if (status === 'granted') return <CheckCircle className="w-5 h-5 text-green-400" />;
    if (status === 'denied') return <AlertCircle className="w-5 h-5 text-destructive" />;
    return <div className="w-5 h-5 rounded-full border-2 border-muted-foreground" />;
  };

  return (
    <div className="flex flex-col h-full px-6 py-10">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[oklch(0.12_0.03_280)] to-background pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full">
        {/* Header */}
        <div className="text-center mb-10 mt-8">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h2 className="font-display text-3xl font-bold mb-2">App Permissions</h2>
          <p className="text-muted-foreground text-sm">
            ProVideo needs these permissions to work properly
          </p>
        </div>

        {/* Permission cards */}
        <div className="space-y-3 flex-1">
          {permissions.map(({ icon: Icon, label, desc, status, color }) => (
            <div key={label} className="glass-card p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                <Icon className={`w-6 h-6 ${color}`} />
              </div>
              <div className="flex-1">
                <p className="font-semibold font-display">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
              <StatusIcon status={status} />
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="space-y-3 mt-8">
          {!allDone ? (
            <button
              onClick={requestPermissions}
              disabled={requesting}
              className="btn-gradient w-full py-4 rounded-2xl font-display font-bold text-base flex items-center justify-center gap-2"
            >
              {requesting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Grant Permissions'
              )}
            </button>
          ) : (
            <button
              onClick={onNext}
              className="btn-gradient w-full py-4 rounded-2xl font-display font-bold text-base"
            >
              Continue →
            </button>
          )}
          <button
            onClick={onNext}
            className="w-full py-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}
