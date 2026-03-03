import { useEffect, useState } from 'react';

export default function SplashScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-50">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[oklch(0.12_0.03_280)] via-[oklch(0.08_0_0)] to-[oklch(0.12_0.03_340)]" />

      {/* Animated background circles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-[oklch(0.65_0.28_340/0.05)] blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-[oklch(0.72_0.22_30/0.05)] blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div
        className="relative z-10 flex flex-col items-center gap-6"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'scale(1) translateY(0)' : 'scale(0.8) translateY(20px)',
          transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        {/* Logo */}
        <div className="relative">
          <div className="w-28 h-28 rounded-3xl overflow-hidden shadow-neon animate-glow-pulse">
            <img
              src="/assets/generated/app-logo.dim_256x256.png"
              alt="ProVideo"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* App name */}
        <div className="text-center">
          <h1 className="font-display text-5xl font-black gradient-text tracking-tight">
            ProVideo
          </h1>
          <p className="text-muted-foreground text-sm mt-1 font-body">
            Live Video Chat · Connect Worldwide
          </p>
        </div>

        {/* Loading dots */}
        <div className="flex gap-2 mt-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full bg-primary"
              style={{
                animation: 'bounce-subtle 1.2s ease-in-out infinite',
                animationDelay: `${i * 0.2}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
