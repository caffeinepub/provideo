import { useState, useEffect } from 'react';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useQueries';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import SplashScreen from './pages/SplashScreen';
import LoginScreen from './pages/LoginScreen';
import OnboardingFlow from './components/OnboardingFlow';
import MainLayout from './components/MainLayout';

type AppView = 'splash' | 'login' | 'onboarding' | 'main';

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const [view, setView] = useState<AppView>('splash');
  const [splashDone, setSplashDone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSplashDone(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!splashDone || isInitializing) {
      setView('splash');
      return;
    }
    if (!isAuthenticated) {
      setView('login');
      return;
    }
    if (profileLoading || !isFetched) {
      setView('splash');
      return;
    }
    if (userProfile === null) {
      setView('onboarding');
      return;
    }
    setView('main');
  }, [splashDone, isInitializing, isAuthenticated, profileLoading, isFetched, userProfile]);

  return (
    <TooltipProvider>
      <div className="h-full w-full overflow-hidden bg-background text-foreground">
        {view === 'splash' && <SplashScreen />}
        {view === 'login' && <LoginScreen />}
        {view === 'onboarding' && <OnboardingFlow onComplete={() => setView('main')} />}
        {view === 'main' && <MainLayout />}
        <Toaster
          theme="dark"
          toastOptions={{
            style: {
              background: 'oklch(0.18 0.01 280 / 0.95)',
              border: '1px solid oklch(0.4 0.05 280 / 0.3)',
              color: 'oklch(0.97 0 0)',
            },
          }}
        />
      </div>
    </TooltipProvider>
  );
}
