import { useState } from 'react';
import { ChevronLeft, Coins, X, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { AppPage } from '../components/MainLayout';

interface RechargePageProps {
  onNavigate: (page: AppPage) => void;
}

const COIN_PACKS = [
  { id: 'pack_100', coins: 100, price: '$0.99', inr: '₹82', popular: false, bonus: '' },
  { id: 'pack_500', coins: 500, price: '$3.99', inr: '₹332', popular: true, bonus: '+50 bonus' },
  { id: 'pack_1000', coins: 1000, price: '$7.99', inr: '₹665', popular: false, bonus: '+150 bonus' },
  { id: 'pack_5000', coins: 5000, price: '$29.99', inr: '₹2,495', popular: false, bonus: '+1000 bonus', bestValue: true },
];

export default function RechargePage({ onNavigate }: RechargePageProps) {
  const [selectedPack, setSelectedPack] = useState<(typeof COIN_PACKS)[0] | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirmPayment = async () => {
    setConfirming(true);
    await new Promise((r) => setTimeout(r, 1200));
    setConfirming(false);
    setConfirmed(true);
    setTimeout(() => {
      toast.success(`${selectedPack?.coins} coins added to your wallet! 🎉`);
      setSelectedPack(null);
      setConfirmed(false);
    }, 1500);
  };

  const upiId = '8481020634-4@ybl';
  const qrUrl = selectedPack
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
        `upi://pay?pa=${upiId}&pn=ProVideo&am=${selectedPack.inr.replace(/[₹,]/g, '')}&cu=INR`
      )}`
    : '';

  return (
    <div className="page-container">
      {/* Header */}
      <div className="sticky top-0 z-20 glass-card-strong border-b border-border/50 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => onNavigate('wallet')}
          className="w-8 h-8 rounded-full glass-card flex items-center justify-center"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          <Coins className="w-5 h-5 text-yellow-400" />
          <h2 className="font-display text-xl font-bold">Recharge Coins</h2>
        </div>
      </div>

      <div className="px-4 py-4">
        {/* Info banner */}
        <div className="glass-card p-3 rounded-xl mb-4 flex items-center gap-2 border-yellow-400/20">
          <span className="text-lg">💡</span>
          <p className="text-xs text-muted-foreground">
            Males are charged <span className="text-yellow-400 font-bold">64 coins/minute</span> during calls. Females call for free!
          </p>
        </div>

        {/* Pack grid */}
        <div className="grid grid-cols-2 gap-3">
          {COIN_PACKS.map((pack) => (
            <button
              key={pack.id}
              onClick={() => setSelectedPack(pack)}
              className={`relative glass-card p-4 rounded-2xl text-left hover-scale transition-all ${
                pack.bestValue
                  ? 'border-yellow-400/50 bg-yellow-400/5'
                  : pack.popular
                  ? 'border-primary/50 bg-primary/5'
                  : 'border-border/50'
              }`}
            >
              {pack.bestValue && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-yellow-400 text-black text-xs font-bold px-2 py-0.5 rounded-full whitespace-nowrap">
                  Best Value
                </div>
              )}
              {pack.popular && !pack.bestValue && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  Popular
                </div>
              )}
              <div className="flex items-center gap-2 mb-2">
                <Coins className="w-5 h-5 text-yellow-400" />
                <span className="font-display font-black text-xl text-yellow-400">
                  {pack.coins.toLocaleString()}
                </span>
              </div>
              {pack.bonus && (
                <p className="text-xs text-green-400 font-semibold mb-1">{pack.bonus}</p>
              )}
              <p className="font-display font-bold text-base">{pack.price}</p>
              <p className="text-xs text-muted-foreground">{pack.inr}</p>
            </button>
          ))}
        </div>

        {/* How it works */}
        <div className="mt-6 glass-card p-4 rounded-xl">
          <h3 className="font-display font-bold text-sm mb-3">How to Recharge</h3>
          <div className="space-y-2">
            {[
              '1. Select a coin pack above',
              '2. Scan the QR code or use UPI ID',
              '3. Complete payment',
              '4. Tap "I Have Paid" to confirm',
            ].map((step, i) => (
              <p key={i} className="text-xs text-muted-foreground">{step}</p>
            ))}
          </div>
        </div>
      </div>

      {/* Payment modal */}
      {selectedPack && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm">
          <div className="glass-card-strong w-full max-w-md rounded-t-3xl p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg">
                {selectedPack.coins.toLocaleString()} Coins
              </h3>
              <button
                onClick={() => { setSelectedPack(null); setConfirmed(false); }}
                className="w-8 h-8 rounded-full glass-card flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {confirmed ? (
              <div className="text-center py-6">
                <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-3" />
                <h4 className="font-display font-bold text-xl mb-1">Payment Confirmed!</h4>
                <p className="text-muted-foreground text-sm">Coins will be added shortly</p>
              </div>
            ) : (
              <>
                {/* QR Code */}
                <div className="flex justify-center mb-4">
                  <div className="bg-white p-3 rounded-2xl">
                    <img
                      src={qrUrl}
                      alt="Payment QR"
                      className="w-44 h-44"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  </div>
                </div>

                {/* UPI details */}
                <div className="glass-card p-3 rounded-xl mb-4 text-center">
                  <p className="text-xs text-muted-foreground mb-1">UPI ID</p>
                  <p className="font-display font-bold text-sm">{upiId}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Amount: <span className="text-yellow-400 font-bold">{selectedPack.inr}</span>
                  </p>
                </div>

                <div className="glass-card p-3 rounded-xl mb-4 bg-yellow-400/5 border-yellow-400/20">
                  <p className="text-xs text-yellow-400 text-center">
                    After payment, tap the button below. Coins will be credited within 5 minutes.
                  </p>
                </div>

                <button
                  onClick={handleConfirmPayment}
                  disabled={confirming}
                  className="btn-gradient w-full py-4 rounded-xl font-display font-bold flex items-center justify-center gap-2"
                >
                  {confirming ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    '✓ I Have Paid'
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
