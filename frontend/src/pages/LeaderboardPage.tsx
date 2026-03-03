import { useState } from 'react';
import { Trophy, Crown, ChevronLeft } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import type { AppPage } from '../components/MainLayout';

interface LeaderboardPageProps {
  onNavigate: (page: AppPage) => void;
}

const MOCK_USERS = [
  { name: 'Priya S.', diamonds: 12450, isVIP: true, img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100' },
  { name: 'Anjali K.', diamonds: 9820, isVIP: true, img: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100' },
  { name: 'Riya M.', diamonds: 8340, isVIP: false, img: 'https://images.unsplash.com/photo-1524504527035-13770ce3f85e?w=100' },
  { name: 'Sofia L.', diamonds: 7210, isVIP: true, img: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100' },
  { name: 'Emma W.', diamonds: 6890, isVIP: false, img: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=100' },
  { name: 'Yuki T.', diamonds: 5430, isVIP: true, img: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=100' },
  { name: 'Mia R.', diamonds: 4210, isVIP: false, img: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=100' },
  { name: 'Luna P.', diamonds: 3890, isVIP: false, img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100' },
  { name: 'Zara A.', diamonds: 2760, isVIP: true, img: 'https://images.unsplash.com/photo-1488716820095-cbe80883c496?w=100' },
  { name: 'Nora B.', diamonds: 1980, isVIP: false, img: 'https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=100' },
];

const rankStyles = [
  { bg: 'bg-gradient-to-r from-yellow-500/20 to-yellow-400/10', border: 'border-yellow-500/50', badge: 'bg-yellow-500', text: '🥇' },
  { bg: 'bg-gradient-to-r from-gray-400/20 to-gray-300/10', border: 'border-gray-400/50', badge: 'bg-gray-400', text: '🥈' },
  { bg: 'bg-gradient-to-r from-orange-600/20 to-orange-500/10', border: 'border-orange-600/50', badge: 'bg-orange-600', text: '🥉' },
];

function LeaderboardList({ users }: { users: typeof MOCK_USERS }) {
  return (
    <div className="space-y-2 px-4 py-3">
      {users.map((user, idx) => {
        const style = idx < 3 ? rankStyles[idx] : null;
        return (
          <div
            key={idx}
            className={`flex items-center gap-3 p-3 rounded-2xl border transition-all hover-scale ${
              style ? `${style.bg} ${style.border}` : 'glass-card border-border/30'
            }`}
          >
            {/* Rank */}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
              style ? style.badge + ' text-white' : 'bg-muted text-muted-foreground'
            }`}>
              {idx < 3 ? style!.text : idx + 1}
            </div>

            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <img
                src={user.img}
                alt={user.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-background" />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-display font-semibold text-sm truncate">{user.name}</span>
                {user.isVIP && (
                  <img src="/assets/generated/vip-crown.dim_64x64.png" alt="VIP" className="w-4 h-4 flex-shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs text-muted-foreground">💎 {user.diamonds.toLocaleString()} diamonds</span>
              </div>
            </div>

            {/* Trophy for top 3 */}
            {idx < 3 && <Trophy className="w-5 h-5 text-yellow-400 flex-shrink-0" />}
          </div>
        );
      })}
    </div>
  );
}

export default function LeaderboardPage({ onNavigate }: LeaderboardPageProps) {
  return (
    <div className="page-container">
      {/* Header */}
      <div className="sticky top-0 z-20 glass-card-strong border-b border-border/50 px-4 py-3 flex items-center gap-3">
        <button onClick={() => onNavigate('home')} className="w-8 h-8 rounded-full glass-card flex items-center justify-center">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-400" />
          <h2 className="font-display text-xl font-bold">Top Users</h2>
        </div>
      </div>

      {/* Top 3 podium */}
      <div className="px-4 py-6 flex items-end justify-center gap-4">
        {/* 2nd */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative">
            <img src={MOCK_USERS[1].img} alt="" className="w-16 h-16 rounded-full object-cover border-2 border-gray-400" />
            <div className="absolute -top-2 -right-2 text-lg">🥈</div>
          </div>
          <span className="text-xs font-semibold text-center w-16 truncate">{MOCK_USERS[1].name}</span>
          <div className="w-16 h-16 bg-gray-400/20 rounded-t-xl flex items-end justify-center pb-2">
            <span className="text-xs font-bold text-gray-400">2nd</span>
          </div>
        </div>
        {/* 1st */}
        <div className="flex flex-col items-center gap-2">
          <Crown className="w-6 h-6 text-yellow-400" />
          <div className="relative">
            <img src={MOCK_USERS[0].img} alt="" className="w-20 h-20 rounded-full object-cover border-2 border-yellow-400 shadow-gold" />
            <div className="absolute -top-2 -right-2 text-xl">🥇</div>
          </div>
          <span className="text-xs font-semibold text-center w-20 truncate">{MOCK_USERS[0].name}</span>
          <div className="w-20 h-24 bg-yellow-500/20 rounded-t-xl flex items-end justify-center pb-2">
            <span className="text-xs font-bold text-yellow-400">1st</span>
          </div>
        </div>
        {/* 3rd */}
        <div className="flex flex-col items-center gap-2">
          <div className="relative">
            <img src={MOCK_USERS[2].img} alt="" className="w-16 h-16 rounded-full object-cover border-2 border-orange-600" />
            <div className="absolute -top-2 -right-2 text-lg">🥉</div>
          </div>
          <span className="text-xs font-semibold text-center w-16 truncate">{MOCK_USERS[2].name}</span>
          <div className="w-16 h-12 bg-orange-600/20 rounded-t-xl flex items-end justify-center pb-2">
            <span className="text-xs font-bold text-orange-600">3rd</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="w-full mx-4 mb-2 bg-muted/50" style={{ width: 'calc(100% - 2rem)' }}>
          <TabsTrigger value="daily" className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white">Daily</TabsTrigger>
          <TabsTrigger value="weekly" className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white">Weekly</TabsTrigger>
          <TabsTrigger value="monthly" className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white">Monthly</TabsTrigger>
        </TabsList>
        <TabsContent value="daily"><LeaderboardList users={MOCK_USERS} /></TabsContent>
        <TabsContent value="weekly"><LeaderboardList users={[...MOCK_USERS].sort(() => Math.random() - 0.5)} /></TabsContent>
        <TabsContent value="monthly"><LeaderboardList users={[...MOCK_USERS].sort(() => Math.random() - 0.5)} /></TabsContent>
      </Tabs>
    </div>
  );
}
