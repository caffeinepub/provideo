import { useState } from 'react';
import { Home, Compass, MessageCircle, Wallet, User, Trophy, Star, Gift } from 'lucide-react';
import HomePage from '../pages/HomePage';
import DiscoveryFeedPage from '../pages/DiscoveryFeedPage';
import MessagesPage from '../pages/MessagesPage';
import WalletPage from '../pages/WalletPage';
import ProfilePage from '../pages/ProfilePage';
import LeaderboardPage from '../pages/LeaderboardPage';
import DailyTasksPage from '../pages/DailyTasksPage';
import LuckyWheelPage from '../pages/LuckyWheelPage';
import VideoCallPage from '../pages/VideoCallPage';
import SettingsPage from '../pages/SettingsPage';
import RechargePage from '../pages/RechargePage';
import FriendsListPage from '../pages/FriendsListPage';

export type AppPage =
  | 'home'
  | 'discovery'
  | 'messages'
  | 'wallet'
  | 'profile'
  | 'leaderboard'
  | 'tasks'
  | 'lucky-wheel'
  | 'call'
  | 'settings'
  | 'recharge'
  | 'friends';

const navItems = [
  { id: 'home' as AppPage, icon: Home, label: 'Home' },
  { id: 'discovery' as AppPage, icon: Compass, label: 'Discover' },
  { id: 'messages' as AppPage, icon: MessageCircle, label: 'Messages' },
  { id: 'wallet' as AppPage, icon: Wallet, label: 'Wallet' },
  { id: 'profile' as AppPage, icon: User, label: 'Profile' },
];

interface MainLayoutProps {
  initialPage?: AppPage;
}

export default function MainLayout({ initialPage = 'home' }: MainLayoutProps) {
  const [currentPage, setCurrentPage] = useState<AppPage>(initialPage);
  const [callTarget, setCallTarget] = useState<string>('');

  const navigate = (page: AppPage, extra?: string) => {
    if (extra) setCallTarget(extra);
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={navigate} />;
      case 'discovery':
        return <DiscoveryFeedPage onNavigate={navigate} />;
      case 'messages':
        return <MessagesPage onNavigate={navigate} />;
      case 'wallet':
        return <WalletPage onNavigate={navigate} />;
      case 'profile':
        return <ProfilePage onNavigate={navigate} />;
      case 'leaderboard':
        return <LeaderboardPage onNavigate={navigate} />;
      case 'tasks':
        return <DailyTasksPage onNavigate={navigate} />;
      case 'lucky-wheel':
        return <LuckyWheelPage onNavigate={navigate} />;
      case 'call':
        return <VideoCallPage targetName={callTarget} onEnd={() => navigate('home')} />;
      case 'settings':
        return <SettingsPage onNavigate={navigate} />;
      case 'recharge':
        return <RechargePage onNavigate={navigate} />;
      case 'friends':
        return <FriendsListPage onNavigate={navigate} />;
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  const showNav = !['call'].includes(currentPage);

  return (
    <div className="flex flex-col h-full">
      {/* Page content */}
      <div className="flex-1 overflow-hidden">
        {renderPage()}
      </div>

      {/* Bottom navigation */}
      {showNav && (
        <nav className="flex-shrink-0 glass-card-strong border-t border-border/50 bottom-nav-safe">
          <div className="flex items-center justify-around h-16 px-2">
            {navItems.map(({ id, icon: Icon, label }) => {
              const isActive = currentPage === id;
              return (
                <button
                  key={id}
                  onClick={() => navigate(id)}
                  className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all ${
                    isActive
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <div className={`relative ${isActive ? 'scale-110' : ''} transition-transform`}>
                    <Icon className="w-5 h-5" />
                    {isActive && (
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                    )}
                  </div>
                  <span className={`text-[10px] font-medium ${isActive ? 'font-bold' : ''}`}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
