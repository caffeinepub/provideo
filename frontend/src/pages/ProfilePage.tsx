import { useState } from 'react';
import { useGetCallerUserProfile, useSaveCallerUserProfile } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Gender } from '../backend';
import {
  Settings,
  Crown,
  Coins,
  Diamond,
  Users,
  Star,
  Edit2,
  LogOut,
  ChevronRight,
  Camera,
  Shield,
  Eye,
  Gift,
} from 'lucide-react';
import { toast } from 'sonner';
import type { AppPage } from '../components/MainLayout';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface ProfilePageProps {
  onNavigate: (page: AppPage) => void;
}

export default function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { data: profile, isLoading } = useGetCallerUserProfile();
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const saveProfile = useSaveCallerUserProfile();
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');

  const handleEdit = () => {
    setEditName(profile?.displayName || '');
    setEditBio(profile?.bio || '');
    setEditing(true);
  };

  const handleSave = async () => {
    if (!profile) return;
    try {
      await saveProfile.mutateAsync({
        displayName: editName,
        gender: profile.gender,
        bio: editBio,
        profilePhotos: profile.profilePhotos,
      });
      toast.success('Profile updated!');
      setEditing(false);
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const coinBalance = profile ? Number(profile.coinBalance) : 0;
  const diamondBalance = profile ? Number(profile.diamondBalance) : 0;

  const genderLabel = (g: Gender) => {
    if (g === Gender.female) return '👩 Female';
    if (g === Gender.male) return '👨 Male';
    return '🌈 Other';
  };

  const menuItems = [
    { icon: Crown, label: 'VIP Membership', action: () => {}, color: 'text-yellow-400' },
    { icon: Users, label: 'Friends List', action: () => onNavigate('friends'), color: 'text-blue-400' },
    { icon: Eye, label: 'Visitor List', action: () => {}, color: 'text-purple-400', vipOnly: true },
    { icon: Gift, label: 'Lucky Wheel', action: () => onNavigate('lucky-wheel'), color: 'text-pink-400' },
    { icon: Star, label: 'Daily Tasks', action: () => onNavigate('tasks'), color: 'text-green-400' },
    { icon: Shield, label: 'Privacy Settings', action: () => onNavigate('settings'), color: 'text-gray-400' },
    { icon: Settings, label: 'Settings', action: () => onNavigate('settings'), color: 'text-gray-400' },
  ];

  if (isLoading) {
    return (
      <div className="page-container flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header background */}
      <div className="relative">
        <div className="h-32 bg-gradient-to-br from-[oklch(0.65_0.28_340/0.3)] to-[oklch(0.72_0.22_30/0.3)]" />

        {/* Avatar */}
        <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
          <div className="relative">
            <div className="w-24 h-24 rounded-full border-4 border-background overflow-hidden bg-muted">
              {profile?.profilePhotos?.[0] ? (
                <img
                  src={profile.profilePhotos[0]}
                  alt={profile.displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-primary/20">
                  <span className="font-display text-3xl font-bold text-primary">
                    {profile?.displayName?.[0]?.toUpperCase() || '?'}
                  </span>
                </div>
              )}
            </div>
            {profile?.isVIP && (
              <div className="absolute -top-2 -right-2">
                <img src="/assets/generated/vip-crown.dim_64x64.png" alt="VIP" className="w-8 h-8" />
              </div>
            )}
            <button className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-primary flex items-center justify-center border-2 border-background">
              <Camera className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      <div className="pt-16 px-4 pb-4">
        {/* Name & info */}
        {editing ? (
          <div className="space-y-3 mb-4">
            <div>
              <Label className="text-xs mb-1 block">Display Name</Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="bg-muted/50"
              />
            </div>
            <div>
              <Label className="text-xs mb-1 block">Bio</Label>
              <Textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                className="bg-muted/50 resize-none"
                rows={2}
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={saveProfile.isPending}
                className="btn-gradient flex-1 py-2 rounded-xl font-display font-bold text-sm"
              >
                Save
              </button>
              <button
                onClick={() => setEditing(false)}
                className="flex-1 py-2 rounded-xl glass-card font-display font-semibold text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center mb-4">
            <div className="flex items-center justify-center gap-2">
              <h2 className="font-display text-2xl font-bold">{profile?.displayName || 'User'}</h2>
              {profile?.isVIP && <span className="gold-text text-xs font-bold">VIP</span>}
            </div>
            {profile?.bio && (
              <p className="text-sm text-muted-foreground mt-1">{profile.bio}</p>
            )}
            <p className="text-xs text-muted-foreground mt-1">
              {profile ? genderLabel(profile.gender) : ''}
            </p>
            <button
              onClick={handleEdit}
              className="mt-2 flex items-center gap-1 mx-auto text-xs text-primary"
            >
              <Edit2 className="w-3 h-3" />
              Edit Profile
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="glass-card p-3 rounded-xl text-center neon-border">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Coins className="w-4 h-4 text-yellow-400" />
              <span className="text-xs text-muted-foreground">Coins</span>
            </div>
            <p className="font-display text-xl font-black text-yellow-400">{coinBalance.toLocaleString()}</p>
          </div>
          <div className="glass-card p-3 rounded-xl text-center" style={{ border: '1px solid oklch(0.6 0.25 280 / 0.4)' }}>
            <div className="flex items-center justify-center gap-1 mb-1">
              <Diamond className="w-4 h-4 text-blue-400" />
              <span className="text-xs text-muted-foreground">Diamonds</span>
            </div>
            <p className="font-display text-xl font-black text-blue-400">{diamondBalance.toLocaleString()}</p>
          </div>
        </div>

        {/* Recharge button */}
        <button
          onClick={() => onNavigate('recharge')}
          className="btn-gradient w-full py-3 rounded-xl font-display font-bold text-sm mb-4 flex items-center justify-center gap-2"
        >
          <Coins className="w-4 h-4" />
          Recharge Coins
        </button>

        {/* Menu items */}
        <div className="space-y-2">
          {menuItems.map(({ icon: Icon, label, action, color, vipOnly }) => (
            <button
              key={label}
              onClick={action}
              className="w-full glass-card p-3 rounded-xl flex items-center gap-3 hover-scale text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <span className="flex-1 font-medium text-sm">{label}</span>
              {vipOnly && (
                <span className="text-xs gold-text font-bold mr-1">VIP</span>
              )}
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          ))}

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="w-full glass-card p-3 rounded-xl flex items-center gap-3 hover-scale text-left border-destructive/30"
          >
            <div className="w-9 h-9 rounded-xl bg-destructive/10 flex items-center justify-center flex-shrink-0">
              <LogOut className="w-5 h-5 text-destructive" />
            </div>
            <span className="flex-1 font-medium text-sm text-destructive">Logout</span>
          </button>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} ProVideo · Built with{' '}
            <span className="text-red-400">♥</span> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'provideo-app')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
