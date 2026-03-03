import { useState } from 'react';
import { Video, Coins, Shield, Users, ChevronRight } from 'lucide-react';

interface TutorialCarouselProps {
  onNext: () => void;
  onSkip: () => void;
}

const slides = [
  {
    icon: Users,
    color: 'text-blue-400',
    bg: 'bg-blue-400/10',
    title: 'Random Matching',
    desc: 'Press the big Start button to instantly connect with someone new from around the world. Our AI finds the best match for you!',
  },
  {
    icon: Video,
    color: 'text-pink-400',
    bg: 'bg-pink-400/10',
    title: 'HD Video Calls',
    desc: 'Enjoy crystal-clear HD video calls with Beauty+ filters, AR masks, and virtual gifts. Make every call memorable!',
  },
  {
    icon: Coins,
    color: 'text-yellow-400',
    bg: 'bg-yellow-400/10',
    title: 'Earn & Spend Coins',
    desc: 'Complete daily tasks, spin the lucky wheel, and refer friends to earn free coins. Use coins to extend calls and send gifts.',
  },
  {
    icon: Shield,
    color: 'text-green-400',
    bg: 'bg-green-400/10',
    title: 'Stay Safe',
    desc: 'Report and block users instantly. Your privacy is protected with hidden location and online status options.',
  },
];

export default function TutorialCarousel({ onNext, onSkip }: TutorialCarouselProps) {
  const [current, setCurrent] = useState(0);

  const handleNext = () => {
    if (current < slides.length - 1) {
      setCurrent(current + 1);
    } else {
      onNext();
    }
  };

  const slide = slides[current];
  const Icon = slide.icon;

  return (
    <div className="flex flex-col h-full px-6 py-10">
      <div className="absolute inset-0 bg-gradient-to-br from-[oklch(0.12_0.03_340)] to-background pointer-events-none" />

      <div className="relative z-10 flex flex-col h-full">
        {/* Skip button */}
        <div className="flex justify-end mb-4">
          <button
            onClick={onSkip}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1"
          >
            Skip
          </button>
        </div>

        {/* Slide content */}
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <div
            key={current}
            className="animate-fade-in flex flex-col items-center"
          >
            <div className={`w-28 h-28 rounded-3xl ${slide.bg} flex items-center justify-center mb-8`}>
              <Icon className={`w-14 h-14 ${slide.color}`} />
            </div>
            <h2 className="font-display text-3xl font-bold mb-4">{slide.title}</h2>
            <p className="text-muted-foreground text-base leading-relaxed max-w-xs">
              {slide.desc}
            </p>
          </div>
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2 mb-8">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === current
                  ? 'w-8 bg-primary'
                  : 'w-2 bg-muted-foreground/40'
              }`}
            />
          ))}
        </div>

        {/* Next button */}
        <button
          onClick={handleNext}
          className="btn-gradient w-full py-4 rounded-2xl font-display font-bold text-base flex items-center justify-center gap-2"
        >
          {current < slides.length - 1 ? (
            <>Next <ChevronRight className="w-5 h-5" /></>
          ) : (
            'Get Started 🚀'
          )}
        </button>
      </div>
    </div>
  );
}
