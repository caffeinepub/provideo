import { useGetCallerUserProfile } from '../hooks/useQueries';
import { Coins, Diamond, ArrowUpRight, ArrowDownLeft, ChevronLeft, Plus } from 'lucide-react';
import type { AppPage } from '../components/MainLayout';

interface WalletPageProps {
  onNavigate: (page: AppPage) => void;
}

const MOCK_TRANSACTIONS = [
  { type: 'earned', desc: 'Daily task reward', amount: +20, time: '2h ago' },
  { type: 'spent', desc: 'Video call (3 min)', amount: -192, time: '4h ago' },
  { type: 'recharged', desc: 'Coin recharge', amount: +500, time: '1d ago' },
  { type: 'earned', desc: 'Lucky wheel spin', amount: +50, time: '1d ago' },
  { type: 'spent', desc: 'Virtual gift - Rose', amount: -10, time: '2d ago' },
  { type: 'earned', desc: 'Referral bonus', amount: +100, time: '3d ago' },
  { type: 'spent', desc: 'Video call (5 min)', amount: -320, time: '3d ago' },
  { type: 'recharged', desc: 'Coin recharge', amount: +1000, time: '5d ago' },
];

export default function WalletPage({ onNavigate }: WalletPageProps) {
  const { data: profile } = useGetCallerUserProfile();
  const coinBalance = profile ? Number(profile.coinBalance) : 0;
  const diamondBalance = profile ? Number(profile.diamondBalance) : 0;

  const txIcons: Record<string, React.ReactNode> = {
    earned: <ArrowDownLeft className="w-4 h-4 text-green-400" />,
    spent: <ArrowUpRight className="w-4 h-4 text-destructive" />,
    recharged: <Plus className="w-4 h-4 text-blue-400" />,
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="sticky top-0 z-20 glass-card-strong border-b border-border/50 px-4 py-3 flex items-center gap-3">
        <button onClick={() => onNavigate('home')} className="w-8 h-8 rounded-full glass-card flex items-center justify-center">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="font-display text-xl font-bold">Wallet</h2>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Balance cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="glass-card p-4 rounded-2xl neon-border">
            <div className="flex items-center gap-2 mb-2">
              <Coins className="w-5 h-5 text-yellow-400" />
              <span className="text-xs text-muted-foreground font-medium">Coins</span>
            </div>
            <p className="font-display text-3xl font-black text-yellow-400">{coinBalance.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">≈ {Math.floor(coinBalance / 64)} min calls</p>
          </div>
          <div className="glass-card p-4 rounded-2xl" style={{ border: '1px solid oklch(0.6 0.25 280 / 0.4)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Diamond className="w-5 h-5 text-blue-400" />
              <span className="text-xs text-muted-foreground font-medium">Diamonds</span>
            </div>
            <p className="font-display text-3xl font-black text-blue-400">{diamondBalance.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">Earned from hosting</p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => onNavigate('recharge')}
            className="btn-gradient py-3 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Recharge
          </button>
          <button className="glass-card py-3 rounded-xl font-display font-semibold text-sm flex items-center justify-center gap-2 border-border hover:border-primary/50 transition-colors">
            <Diamond className="w-4 h-4 text-blue-400" />
            Convert
          </button>
        </div>

        {/* Transaction history */}
        <div>
          <h3 className="font-display font-bold text-base mb-3">Transaction History</h3>
          <div className="space-y-2">
            {MOCK_TRANSACTIONS.map((tx, i) => (
              <div key={i} className="glass-card p-3 rounded-xl flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                  {txIcons[tx.type]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{tx.desc}</p>
                  <p className="text-xs text-muted-foreground">{tx.time}</p>
                </div>
                <span className={`font-display font-bold text-sm flex-shrink-0 ${
                  tx.amount > 0 ? 'text-green-400' : 'text-destructive'
                }`}>
                  {tx.amount > 0 ? '+' : ''}{tx.amount}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
