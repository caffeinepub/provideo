import { useState, useRef } from 'react';
import { useCreateUser, useSaveCallerUserProfile } from '../hooks/useQueries';
import { Gender } from '../backend';
import { ExternalBlob } from '../backend';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Camera, Loader2, User, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

interface ProfileSetupFormProps {
  onComplete: () => void;
}

export default function ProfileSetupForm({ onComplete }: ProfileSetupFormProps) {
  const [displayName, setDisplayName] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [bio, setBio] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const createUser = useCreateUser();
  const saveProfile = useSaveCallerUserProfile();

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (photos.length + files.length > 5) {
      toast.error('Maximum 5 photos allowed');
      return;
    }
    setUploading(true);
    try {
      const newPhotos: string[] = [];
      for (const file of files) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const blob = ExternalBlob.fromBytes(bytes);
        const url = blob.getDirectURL();
        newPhotos.push(url);
      }
      setPhotos((prev) => [...prev, ...newPhotos]);
    } catch {
      toast.error('Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  const removePhoto = (idx: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async () => {
    if (!displayName.trim()) {
      toast.error('Please enter your name');
      return;
    }
    if (!gender) {
      toast.error('Please select your gender');
      return;
    }

    try {
      await createUser.mutateAsync({ displayName: displayName.trim(), gender });
      await saveProfile.mutateAsync({
        displayName: displayName.trim(),
        gender,
        bio,
        profilePhotos: photos,
      });
      toast.success('Profile created! Welcome to ProVideo 🎉');
      onComplete();
    } catch (err) {
      toast.error('Failed to create profile. Please try again.');
    }
  };

  const isLoading = createUser.isPending || saveProfile.isPending;

  const genderOptions = [
    { value: Gender.male, label: '👨 Male', desc: '64 coins/min' },
    { value: Gender.female, label: '👩 Female', desc: 'Free calls' },
    { value: Gender.nonBinary, label: '🌈 Other', desc: '64 coins/min' },
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="absolute inset-0 bg-gradient-to-b from-[oklch(0.12_0.03_280)] to-background pointer-events-none" />

      <div className="relative z-10 px-6 py-8 space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-primary" />
          </div>
          <h2 className="font-display text-3xl font-bold mb-1">Set Up Profile</h2>
          <p className="text-muted-foreground text-sm">Tell us about yourself</p>
        </div>

        {/* Photos */}
        <div>
          <Label className="text-sm font-semibold mb-3 block">Profile Photos (up to 5)</Label>
          <div className="flex gap-3 flex-wrap">
            {photos.map((url, idx) => (
              <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button
                  onClick={() => removePhoto(idx)}
                  className="absolute top-1 right-1 w-5 h-5 bg-destructive rounded-full flex items-center justify-center"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {photos.length < 5 && (
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-20 h-20 rounded-xl glass-card border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center gap-1 transition-colors"
              >
                {uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                ) : (
                  <>
                    <Plus className="w-5 h-5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Add</span>
                  </>
                )}
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handlePhotoUpload}
          />
        </div>

        {/* Name */}
        <div>
          <Label htmlFor="name" className="text-sm font-semibold mb-2 block">
            Display Name *
          </Label>
          <Input
            id="name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Enter your name"
            className="bg-muted/50 border-border focus:border-primary"
            maxLength={30}
          />
        </div>

        {/* Gender */}
        <div>
          <Label className="text-sm font-semibold mb-3 block">Gender *</Label>
          <div className="grid grid-cols-3 gap-3">
            {genderOptions.map(({ value, label, desc }) => (
              <button
                key={value}
                onClick={() => setGender(value)}
                className={`glass-card p-3 rounded-xl text-center transition-all ${
                  gender === value
                    ? 'border-primary/70 bg-primary/10 shadow-neon'
                    : 'border-border hover:border-primary/30'
                }`}
              >
                <div className="text-xl mb-1">{label.split(' ')[0]}</div>
                <div className="text-xs font-semibold">{label.split(' ')[1]}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Bio */}
        <div>
          <Label htmlFor="bio" className="text-sm font-semibold mb-2 block">
            Bio (optional)
          </Label>
          <Textarea
            id="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell others about yourself..."
            className="bg-muted/50 border-border focus:border-primary resize-none"
            rows={3}
            maxLength={150}
          />
          <p className="text-xs text-muted-foreground mt-1 text-right">{bio.length}/150</p>
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={isLoading || !displayName.trim() || !gender}
          className="btn-gradient w-full py-4 rounded-2xl font-display font-bold text-base flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            'Create Profile 🚀'
          )}
        </button>

        <div className="h-4" />
      </div>
    </div>
  );
}
