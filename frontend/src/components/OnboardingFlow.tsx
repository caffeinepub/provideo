import { useState } from 'react';
import PermissionsRequest from './PermissionsRequest';
import TutorialCarousel from './TutorialCarousel';
import ProfileSetupForm from './ProfileSetupForm';

interface OnboardingFlowProps {
  onComplete: () => void;
}

type OnboardingStep = 'permissions' | 'tutorial' | 'profile';

export default function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [step, setStep] = useState<OnboardingStep>('permissions');

  return (
    <div className="fixed inset-0 bg-background z-40 overflow-hidden">
      {step === 'permissions' && (
        <PermissionsRequest onNext={() => setStep('tutorial')} />
      )}
      {step === 'tutorial' && (
        <TutorialCarousel
          onNext={() => setStep('profile')}
          onSkip={() => setStep('profile')}
        />
      )}
      {step === 'profile' && (
        <ProfileSetupForm onComplete={onComplete} />
      )}
    </div>
  );
}
