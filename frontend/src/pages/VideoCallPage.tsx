import { useState, useEffect, useRef } from 'react';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import { Gender } from '../backend';
import {
  Mic, MicOff, Camera, CameraOff, PhoneOff, MessageCircle,
  Sparkles, Gift, RotateCcw, Zap, X, Send, Flag
} from 'lucide-react';
import { toast } from 'sonner';
import ReportModal from '../components/ReportModal';

interface VideoCallPageProps {
  targetName: string;
  onEnd: () => void;
}

const AR_MASKS = [
  { id: 'none', emoji: '❌', label: 'None' },
  { id: 'crown', emoji: '👑', label: 'Crown' },
  { id: 'dog', emoji: '🐶', label: 'Dog' },
  { id: 'sunglasses', emoji: '🕶️', label: 'Shades' },
  { id: 'hearts', emoji: '💕', label: 'Hearts' },
];

const BEAUTY_FILTERS = [
  { id: 'none', label: 'None', filter: 'none' },
  { id: 'smooth', label: 'Smooth', filter: 'brightness(1.05) contrast(0.95) blur(0.3px)' },
  { id: 'glow', label: 'Glow', filter: 'brightness(1.15) saturate(1.2)' },
  { id: 'cool', label: 'Cool', filter: 'hue-rotate(15deg) brightness(1.05)' },
  { id: 'warm', label: 'Warm', filter: 'sepia(0.2) brightness(1.1) saturate(1.3)' },
  { id: 'vivid', label: 'Vivid', filter: 'saturate(1.5) contrast(1.1)' },
];

const GIFTS = [
  { id: 'rose', emoji: '🌹', name: 'Rose', cost: 10 },
  { id: 'rocket', emoji: '🚀', name: 'Rocket', cost: 50 },
  { id: 'car', emoji: '🏎️', name: 'Sports Car', cost: 100 },
  { id: 'diamond', emoji: '💎', name: 'Diamond', cost: 200 },
  { id: 'crown', emoji: '👑', name: 'Crown', cost: 500 },
];

export default function VideoCallPage({ targetName, onEnd }: VideoCallPageProps) {
  const { data: profile } = useGetCallerUserProfile();
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const [accepted, setAccepted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [beautyFilter, setBeautyFilter] = useState('none');
  const [selectedMask, setSelectedMask] = useState('none');
  const [showBeauty, setShowBeauty] = useState(false);
  const [showMasks, setShowMasks] = useState(false);
  const [showGifts, setShowGifts] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ text: string; own: boolean }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [giftAnimation, setGiftAnimation] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [callDuration, setCallDuration] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const isMale = profile?.gender === Gender.male || profile?.gender === Gender.nonBinary;
  const coinBalance = profile ? Number(profile.coinBalance) : 0;

  useEffect(() => {
    // Calculate time left based on coins
    if (isMale) {
      setTimeLeft(Math.floor((coinBalance / 64) * 60));
    } else {
      setTimeLeft(3600); // 1 hour for females
    }

    // Start local camera
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((stream) => {
        streamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      })
      .catch(() => {
        toast.error('Camera access denied');
      });

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!accepted) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          toast.error('Call ended - insufficient coins');
          onEnd();
          return 0;
        }
        return t - 1;
      });
      setCallDuration((d) => d + 1);
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [accepted]);

  const handleAccept = () => {
    setAccepted(true);
    toast.success('Call connected!');
  };

  const handleEndCall = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }
    if (timerRef.current) clearInterval(timerRef.current);
    onEnd();
  };

  const handleMute = () => {
    setMuted((m) => {
      if (streamRef.current) {
        streamRef.current.getAudioTracks().forEach((t) => (t.enabled = m));
      }
      return !m;
    });
  };

  const handleCameraToggle = () => {
    setCameraOff((c) => {
      if (streamRef.current) {
        streamRef.current.getVideoTracks().forEach((t) => (t.enabled = c));
      }
      return !c;
    });
  };

  const sendGift = (gift: typeof GIFTS[0]) => {
    if (coinBalance < gift.cost) {
      toast.error(`Need ${gift.cost} coins for ${gift.name}`);
      return;
    }
    setGiftAnimation(gift.emoji);
    setTimeout(() => setGiftAnimation(null), 2500);
    setShowGifts(false);
    toast.success(`Sent ${gift.name}! 🎁`);
  };

  const sendChatMessage = () => {
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [...prev, { text: chatInput, own: true }]);
    setChatInput('');
    // Simulate reply
    setTimeout(() => {
      const replies = ['😊', 'Nice!', 'Haha 😄', '❤️', 'Cool!'];
      setChatMessages((prev) => [
        ...prev,
        { text: replies[Math.floor(Math.random() * replies.length)], own: false },
      ]);
    }, 1500);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const currentFilter = BEAUTY_FILTERS.find((f) => f.id === beautyFilter)?.filter || 'none';
  const currentMask = AR_MASKS.find((m) => m.id === selectedMask);

  return (
    <div className="fixed inset-0 bg-black z-50 overflow-hidden">
      {/* Remote video (simulated) */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1524504527035-13770ce3f85e?w=800"
          alt="Remote"
          className="w-full h-full object-cover"
          style={{ filter: !accepted ? 'blur(20px)' : 'none', transition: 'filter 0.5s ease' }}
        />
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* Screen blur overlay */}
      {!accepted && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="text-center px-6">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Camera className="w-10 h-10 text-primary" />
            </div>
            <h3 className="font-display text-2xl font-bold mb-2">Connecting to {targetName}...</h3>
            <p className="text-muted-foreground text-sm mb-6">Tap Accept to start the call</p>
            <button
              onClick={handleAccept}
              className="btn-gradient px-10 py-4 rounded-full font-display font-bold text-lg shadow-neon"
            >
              Accept Call
            </button>
          </div>
        </div>
      )}

      {/* Local video (PiP) */}
      <div className="absolute top-16 right-4 w-28 h-40 rounded-2xl overflow-hidden border-2 border-white/30 shadow-glass z-30">
        <video
          ref={localVideoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
          style={{ filter: currentFilter, transform: 'scaleX(-1)' }}
        />
        {/* AR Mask overlay */}
        {currentMask && currentMask.id !== 'none' && (
          <div className="absolute inset-0 flex items-center justify-center text-4xl pointer-events-none">
            {currentMask.emoji}
          </div>
        )}
        {cameraOff && (
          <div className="absolute inset-0 bg-muted flex items-center justify-center">
            <CameraOff className="w-8 h-8 text-muted-foreground" />
          </div>
        )}
      </div>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 pt-10 pb-4 bg-gradient-to-b from-black/60 to-transparent">
        <div>
          <h3 className="font-display font-bold text-white text-lg">{targetName}</h3>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-white/80">
              {accepted ? formatTime(callDuration) : 'Connecting...'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* Timer */}
          {accepted && (
            <div className={`glass-card px-3 py-1 flex items-center gap-1 ${timeLeft < 60 ? 'border-destructive/50' : ''}`}>
              <Zap className={`w-3 h-3 ${timeLeft < 60 ? 'text-destructive' : 'text-yellow-400'}`} />
              <span className={`text-xs font-bold ${timeLeft < 60 ? 'text-destructive' : 'text-white'}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
          )}
          <button
            onClick={() => setShowReport(true)}
            className="w-8 h-8 rounded-full glass-card flex items-center justify-center"
          >
            <Flag className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Gift animation */}
      {giftAnimation && (
        <div className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none">
          <div className="text-8xl animate-gift-fly">{giftAnimation}</div>
        </div>
      )}

      {/* Beauty panel */}
      {showBeauty && (
        <div className="absolute bottom-28 left-4 right-4 z-30 glass-card-strong p-4 rounded-2xl animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-display font-bold text-sm">Beauty+ Filters</h4>
            <button onClick={() => setShowBeauty(false)}><X className="w-4 h-4" /></button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {BEAUTY_FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setBeautyFilter(f.id)}
                className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  beautyFilter === f.id ? 'bg-primary text-white' : 'glass-card'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* AR Masks panel */}
      {showMasks && (
        <div className="absolute bottom-28 left-4 right-4 z-30 glass-card-strong p-4 rounded-2xl animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-display font-bold text-sm">AR Masks</h4>
            <button onClick={() => setShowMasks(false)}><X className="w-4 h-4" /></button>
          </div>
          <div className="flex gap-3">
            {AR_MASKS.map((mask) => (
              <button
                key={mask.id}
                onClick={() => { setSelectedMask(mask.id); setShowMasks(false); }}
                className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                  selectedMask === mask.id ? 'bg-primary/20 border border-primary' : 'glass-card'
                }`}
              >
                <span className="text-2xl">{mask.emoji}</span>
                <span className="text-xs">{mask.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Gifts panel */}
      {showGifts && (
        <div className="absolute bottom-28 left-4 right-4 z-30 glass-card-strong p-4 rounded-2xl animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-display font-bold text-sm">Virtual Gifts</h4>
            <button onClick={() => setShowGifts(false)}><X className="w-4 h-4" /></button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {GIFTS.map((gift) => (
              <button
                key={gift.id}
                onClick={() => sendGift(gift)}
                className="flex-shrink-0 flex flex-col items-center gap-1 p-3 glass-card rounded-xl hover-scale"
              >
                <span className="text-3xl">{gift.emoji}</span>
                <span className="text-xs font-semibold">{gift.name}</span>
                <span className="text-xs text-yellow-400">{gift.cost} 🪙</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat panel */}
      {showChat && (
        <div className="absolute bottom-28 left-4 right-4 z-30 glass-card-strong rounded-2xl overflow-hidden animate-slide-up">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
            <h4 className="font-display font-bold text-sm">Chat</h4>
            <button onClick={() => setShowChat(false)}><X className="w-4 h-4" /></button>
          </div>
          <div className="h-40 overflow-y-auto p-3 space-y-2">
            {chatMessages.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-4">Say hello! 👋</p>
            )}
            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.own ? 'justify-end' : 'justify-start'}`}>
                <div className={`px-3 py-1.5 rounded-2xl text-sm max-w-[70%] ${
                  msg.own ? 'bg-primary text-white' : 'glass-card'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2 p-3 border-t border-border/50">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendChatMessage()}
              placeholder="Type a message..."
              className="flex-1 bg-muted/50 rounded-xl px-3 py-2 text-sm outline-none border border-border focus:border-primary"
            />
            <button
              onClick={sendChatMessage}
              className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Bottom controls */}
      <div className="absolute bottom-0 left-0 right-0 z-30 pb-8 pt-4 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex items-center justify-center gap-4 px-6">
          <button
            onClick={handleMute}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              muted ? 'bg-destructive' : 'glass-card'
            }`}
          >
            {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            onClick={() => { setShowBeauty(!showBeauty); setShowMasks(false); setShowGifts(false); setShowChat(false); }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              showBeauty ? 'bg-primary' : 'glass-card'
            }`}
          >
            <Sparkles className="w-5 h-5" />
          </button>

          <button
            onClick={() => { setShowMasks(!showMasks); setShowBeauty(false); setShowGifts(false); setShowChat(false); }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              showMasks ? 'bg-primary' : 'glass-card'
            }`}
          >
            <span className="text-xl">😊</span>
          </button>

          {/* End call */}
          <button
            onClick={handleEndCall}
            className="w-16 h-16 rounded-full bg-destructive flex items-center justify-center shadow-[0_0_20px_oklch(0.6_0.22_25/0.5)]"
          >
            <PhoneOff className="w-7 h-7" />
          </button>

          <button
            onClick={() => { setShowGifts(!showGifts); setShowBeauty(false); setShowMasks(false); setShowChat(false); }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              showGifts ? 'bg-primary' : 'glass-card'
            }`}
          >
            <Gift className="w-5 h-5" />
          </button>

          <button
            onClick={() => { setShowChat(!showChat); setShowBeauty(false); setShowMasks(false); setShowGifts(false); }}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              showChat ? 'bg-primary' : 'glass-card'
            }`}
          >
            <MessageCircle className="w-5 h-5" />
          </button>

          <button
            onClick={handleCameraToggle}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
              cameraOff ? 'bg-destructive' : 'glass-card'
            }`}
          >
            {cameraOff ? <CameraOff className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Report modal */}
      {showReport && (
        <ReportModal
          targetName={targetName}
          onClose={() => setShowReport(false)}
        />
      )}
    </div>
  );
}
