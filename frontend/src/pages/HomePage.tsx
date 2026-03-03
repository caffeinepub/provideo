import { useState, useEffect, useRef } from 'react';
import { useGetCallerUserProfile, useJoinMatchQueue } from '../hooks/useQueries';
import { Gender } from '../backend';
import { Coins, Crown, Zap, Settings, Trophy, Star, Gift } from 'lucide-react';
import { toast } from 'sonner';
import type { AppPage } from '../components/MainLayout';

interface HomePageProps {
  onNavigate: (page: AppPage, extra?: string) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const { data: profile } = useGetCallerUserProfile();
  const joinQueue = useJoinMatchQueue();
  const [searching, setSearching] = useState(false);
  const [searchTime, setSearchTime] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const coinBalance = profile ? Number(profile.coinBalance) : 0;
  const isMale = profile?.gender === Gender.male || profile?.gender === Gender.nonBinary;

  const handleStart = async () => {
    if (isMale && coinBalance < 64) {
      toast.error('Insufficient coins! You need at least 64 coins to start a call.');
      onNavigate('recharge');
      return;
    }

    setSearching(true);
    setSearchTime(0);

    try {
      await joinQueue.mutateAsync();
    } catch {
      // ignore, still show searching
    }

    // Timer
    timerRef.current = setInterval(() => {
      setSearchTime((t) => t + 1);
    }, 1000);

    // Simulate match after 3-8 seconds
    const matchDelay = 3000 + Math.random() * 5000;
    pollRef.current = setTimeout(() => {
      clearInterval(timerRef.current!);
      setSearching(false);
      const names = ['Priya', 'Anjali', 'Riya', 'Sofia', 'Emma', 'Yuki'];
      const name = names[Math.floor(Math.random() * names.length)];
      toast.success(`Matched with ${name}! Starting call...`);
      setTimeout(() => onNavigate('call', name), 500);
    }, matchDelay);
  };

  const handleStop = () => {
    setSearching(false);
    setSearchTime(0);
    if (timerRef.current) clearInterval(timerRef.current);
    if (pollRef.current) clearTimeout(pollRef.current);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (pollRef.current) clearTimeout(pollRef.current);
    };
  }, []);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const quickActions = [
    { icon: Trophy, label: 'Top Users', page: 'leaderboard' as AppPage, color: 'text-yellow-400' },
    { icon: Star, label: 'Daily Tasks', page: 'tasks' as AppPage, color: 'text-blue-400' },
    { icon: Gift, label: 'Lucky Wheel', page: 'lucky-wheel' as AppPage, color: 'text-pink-400' },
    { icon: Settings, label: 'Settings', page: 'settings' as AppPage, color: 'text-gray-400' },
  ];

  return (
    <div className="page-container relative">
      {/* Hero background */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src="/assets/generated/hero-bg.dim_1440x900.png"
          alt=""
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-transparent to-background" />
      </div>

      <div className="relative z-10 px-4 pt-6 pb-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden">
              <img src="/assets/generated/app-logo.dim_256x256.png" alt="ProVideo" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold">
                Hi, {profile?.displayName || 'User'} 👋
              </h1>
              {profile?.isVIP && (
                <div className="flex items-center gap-1">
                  <img src="/assets/generated/vip-crown.dim_64x64.png" alt="VIP" className="w-4 h-4" />
                  <span className="text-xs gold-text font-bold">VIP Member</span>
                </div>
              )}
            </div>
          </div>

          {/* Coin balance */}
          <div className="glass-card px-3 py-2 flex items-center gap-2">
            <Coins className="w-4 h-4 text-yellow-400" />
            <span className="font-display font-bold text-sm">{coinBalance.toLocaleString()}</span>
          </div>
        </div>

        {/* Radar / Start section */}
        <div className="flex flex-col items-center justify-center py-8">
          {/* Radar rings */}
          <div className="relative flex items-center justify-center mb-8">
            {searching && (
              <>
                <div className="absolute w-40 h-40 rounded-full border-2 border-primary/60 animate-radar-1" />
                <div className="absolute w-40 h-40 rounded-full border-2 border-primary/40 animate-radar-2" />
                <div className="absolute w-40 h-40 rounded-full border-2 border-primary/20 animate-radar-3" />
              </>
            )}

            {/* Start button */}
            <button
              onClick={searching ? handleStop : handleStart}
              disabled={joinQueue.isPending}
              className={`relative w-36 h-36 rounded-full font-display font-black text-xl transition-all duration-300 flex flex-col items-center justify-center gap-1 ${
                searching
                  ? 'bg-destructive/80 border-2 border-destructive shadow-[0_0_30px_oklch(0.6_0.22_25/0.5)]'
                  : 'btn-gradient shadow-neon animate-glow-pulse'
              }`}
            >
              {searching ? (
                <>
                  <Zap className="w-8 h-8" />
                  <span className="text-sm">STOP</span>
                  <span className="text-xs font-normal opacity-80">{formatTime(searchTime)}</span>
                </>
              ) : (
                <>
                  <Zap className="w-8 h-8" />
                  <span>START</span>
                </>
              )}
            </button>
          </div>

          {/* Status text */}
          <p className="text-muted-foreground text-sm text-center">
            {searching
              ? 'Searching for a match...'
              : 'Tap START to find someone new'}
          </p>

          {/* Gender badge */}
          {profile && (
            <div className="mt-3 glass-card px-4 py-1.5 flex items-center gap-2">
              <span className="text-sm">
                {profile.gender === Gender.female ? '👩 Female · Free calls' : '👨 Male · 64 coins/min'}
              </span>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-4 gap-3 mt-2">
          {quickActions.map(({ icon: Icon, label, page, color }) => (
            <button
              key={page}
              onClick={() => onNavigate(page)}
              className="glass-card p-3 flex flex-col items-center gap-2 hover-scale"
            >
              <Icon className={`w-6 h-6 ${color}`} />
              <span className="text-xs text-muted-foreground font-medium">{label}</span>
            </button>
          ))}
        </div>

        {/* Online users banner */}
        <div className="mt-4 glass-card p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm font-medium">
              {Math.floor(1200 + Math.random() * 800).toLocaleString()} users online
            </span>
          </div>
          <button
            onClick={() => onNavigate('discovery')}
            className="text-xs text-primary font-semibold"
          >
            Browse →
          </button>
        </div>
      </div>
    </div>
  );
}
