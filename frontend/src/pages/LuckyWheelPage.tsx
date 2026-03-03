import { useState, useRef } from 'react';
import { ChevronLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { AppPage } from '../components/MainLayout';
import { useGetCallerUserProfile } from '../hooks/useQueries';

interface LuckyWheelPageProps {
  onNavigate: (page: AppPage) => void;
}

const SEGMENTS = [
  { label: '10 Coins', value: 10, color: '#E94560', type: 'coins' },
  { label: '50 Coins', value: 50, color: '#FF6F3C', type: 'coins' },
  { label: 'Try Again', value: 0, color: '#2D2D4E', type: 'none' },
  { label: '100 Coins', value: 100, color: '#E94560', type: 'coins' },
  { label: 'VIP 1 Day', value: 1, color: '#FFD700', type: 'vip' },
  { label: '200 Coins', value: 200, color: '#FF6F3C', type: 'coins' },
  { label: '5 Coins', value: 5, color: '#2D2D4E', type: 'coins' },
  { label: '30 Coins', value: 30, color: '#E94560', type: 'coins' },
];

export default function LuckyWheelPage({ onNavigate }: LuckyWheelPageProps) {
  const { data: profile } = useGetCallerUserProfile();
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [prize, setPrize] = useState<(typeof SEGMENTS)[0] | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [hasSpunToday] = useState(false);
  const coinBalance = profile ? Number(profile.coinBalance) : 0;

  const spinCost = hasSpunToday ? 20 : 0;

  const handleSpin = async () => {
    if (spinning) return;
    if (spinCost > 0 && coinBalance < spinCost) {
      toast.error(`Need ${spinCost} coins to spin!`);
      return;
    }

    setSpinning(true);
    setShowResult(false);

    // Pick random segment
    const winIdx = Math.floor(Math.random() * SEGMENTS.length);
    const segmentAngle = 360 / SEGMENTS.length;
    // Calculate rotation to land on winning segment
    const extraSpins = 5 * 360; // 5 full rotations
    const targetAngle = extraSpins + (360 - winIdx * segmentAngle - segmentAngle / 2);
    const newRotation = rotation + targetAngle;

    setRotation(newRotation);

    await new Promise((r) => setTimeout(r, 3500));

    setSpinning(false);
    setPrize(SEGMENTS[winIdx]);
    setShowResult(true);
  };

  const handleCollect = () => {
    if (!prize) return;
    if (prize.type === 'coins' && prize.value > 0) {
      toast.success(`+${prize.value} coins added to your wallet! 🎉`);
    } else if (prize.type === 'vip') {
      toast.success('VIP activated for 24 hours! 👑');
    } else {
      toast.info('Better luck next time!');
    }
    setShowResult(false);
    setPrize(null);
  };

  // Draw wheel on canvas
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const size = canvas.width;
    const center = size / 2;
    const radius = center - 4;
    const segAngle = (2 * Math.PI) / SEGMENTS.length;

    ctx.clearRect(0, 0, size, size);

    SEGMENTS.forEach((seg, i) => {
      const startAngle = i * segAngle - Math.PI / 2;
      const endAngle = startAngle + segAngle;

      // Segment
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Text
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(startAngle + segAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px Outfit, sans-serif';
      ctx.fillText(seg.label, radius - 10, 4);
      ctx.restore();
    });

    // Center circle
    ctx.beginPath();
    ctx.arc(center, center, 20, 0, 2 * Math.PI);
    ctx.fillStyle = '#1a1a2e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 3;
    ctx.stroke();
  };

  // Draw on mount
  useState(() => {
    setTimeout(drawWheel, 100);
  });

  return (
    <div className="page-container">
      {/* Header */}
      <div className="sticky top-0 z-20 glass-card-strong border-b border-border/50 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => onNavigate('home')}
          className="w-8 h-8 rounded-full glass-card flex items-center justify-center"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="font-display text-xl font-bold">🎡 Lucky Wheel</h2>
      </div>

      <div className="px-4 py-6 flex flex-col items-center">
        {/* Info */}
        <div className="glass-card px-4 py-2 rounded-full mb-6 flex items-center gap-2">
          <span className="text-sm">
            {hasSpunToday ? (
              <>Extra spin costs <span className="text-yellow-400 font-bold">20 🪙</span></>
            ) : (
              <span className="text-green-400 font-bold">🎁 Free spin available!</span>
            )}
          </span>
        </div>

        {/* Wheel container */}
        <div className="relative mb-8">
          {/* Pointer */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10">
            <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-t-[20px] border-l-transparent border-r-transparent border-t-white drop-shadow-lg" />
          </div>

          {/* Wheel */}
          <div
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? 'transform 3.5s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
            }}
          >
            <canvas
              ref={canvasRef}
              width={280}
              height={280}
              className="rounded-full shadow-neon"
              onLoad={drawWheel}
            />
          </div>
        </div>

        {/* Spin button */}
        <button
          onClick={handleSpin}
          disabled={spinning}
          className="btn-gradient px-12 py-4 rounded-full font-display font-black text-lg shadow-neon flex items-center gap-2 disabled:opacity-70"
        >
          {spinning ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Spinning...
            </>
          ) : (
            <>
              🎡 {hasSpunToday ? `Spin (20 🪙)` : 'Free Spin!'}
            </>
          )}
        </button>

        {/* Prizes list */}
        <div className="mt-8 w-full">
          <h3 className="font-display font-bold text-sm text-muted-foreground mb-3 text-center">
            POSSIBLE PRIZES
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {SEGMENTS.map((seg, i) => (
              <div key={i} className="glass-card p-2 rounded-xl text-center">
                <div
                  className="w-3 h-3 rounded-full mx-auto mb-1"
                  style={{ backgroundColor: seg.color }}
                />
                <p className="text-xs font-semibold">{seg.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Result modal */}
      {showResult && prize && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="glass-card-strong p-8 rounded-3xl text-center max-w-xs mx-4 animate-fade-in">
            <div className="text-6xl mb-4">
              {prize.type === 'vip' ? '👑' : prize.type === 'none' ? '😅' : '🎉'}
            </div>
            <h3 className="font-display text-2xl font-black mb-2">
              {prize.type === 'none' ? 'Try Again!' : 'You Won!'}
            </h3>
            <p className="text-muted-foreground mb-2">
              {prize.type === 'vip'
                ? 'VIP membership for 1 day!'
                : prize.type === 'none'
                ? 'Better luck next time!'
                : `${prize.value} coins added to your wallet`}
            </p>
            {prize.type !== 'none' && (
              <p className="font-display text-3xl font-black gradient-text mb-6">
                {prize.type === 'vip' ? '👑 VIP' : `+${prize.value} 🪙`}
              </p>
            )}
            <button
              onClick={handleCollect}
              className="btn-gradient w-full py-3 rounded-xl font-display font-bold"
            >
              {prize.type === 'none' ? 'OK' : 'Collect!'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
