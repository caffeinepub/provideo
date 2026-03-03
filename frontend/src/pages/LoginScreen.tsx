import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useCreateUser } from '../hooks/useQueries';
import { Gender } from '../backend';
import { Button } from '@/components/ui/button';
import { Loader2, Video, Users, Coins, Shield } from 'lucide-react';
import { toast } from 'sonner';

export default function LoginScreen() {
  const { login, isLoggingIn } = useInternetIdentity();
  const createUser = useCreateUser();
  const [guestLoading, setGuestLoading] = useState(false);

  const handleLogin = () => {
    try {
      login();
    } catch (err) {
      toast.error('Login failed. Please try again.');
    }
  };

  const handleGuestLogin = async () => {
    setGuestLoading(true);
    try {
      login();
    } catch {
      toast.error('Guest login failed.');
    } finally {
      setGuestLoading(false);
    }
  };

  const features = [
    { icon: Video, text: 'HD Video Calls' },
    { icon: Users, text: 'Random Matching' },
    { icon: Coins, text: 'Earn Diamonds' },
    { icon: Shield, text: 'Safe & Secure' },
  ];

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden">
      {/* Hero background */}
      <div className="absolute inset-0">
        <img
          src="/assets/generated/hero-bg.dim_1440x900.png"
          alt=""
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Top section */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 pt-12">
          {/* Logo */}
          <div className="w-24 h-24 rounded-3xl overflow-hidden shadow-neon animate-glow-pulse mb-6">
            <img
              src="/assets/generated/app-logo.dim_256x256.png"
              alt="ProVideo"
              className="w-full h-full object-cover"
            />
          </div>

          <h1 className="font-display text-5xl font-black gradient-text mb-2">ProVideo</h1>
          <p className="text-muted-foreground text-center text-sm mb-10">
            Meet new people worldwide via live video chat
          </p>

          {/* Feature pills */}
          <div className="grid grid-cols-2 gap-3 w-full max-w-xs mb-10">
            {features.map(({ icon: Icon, text }) => (
              <div key={text} className="glass-card flex items-center gap-2 px-3 py-2">
                <Icon className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom auth section */}
        <div className="px-6 pb-10 space-y-3">
          <button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="btn-gradient w-full py-4 rounded-2xl text-base font-display font-bold flex items-center justify-center gap-2 shadow-neon"
          >
            {isLoggingIn ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Shield className="w-5 h-5" />
                Login with Internet Identity
              </>
            )}
          </button>

          <button
            onClick={handleGuestLogin}
            disabled={guestLoading || isLoggingIn}
            className="w-full py-4 rounded-2xl text-base font-display font-semibold glass-card border border-border hover:border-primary/50 transition-all flex items-center justify-center gap-2"
          >
            {guestLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Users className="w-5 h-5 text-muted-foreground" />
                Continue as Guest
              </>
            )}
          </button>

          <p className="text-center text-xs text-muted-foreground pt-2">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}
