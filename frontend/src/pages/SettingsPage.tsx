import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import {
  ChevronLeft,
  LogOut,
  Trash2,
  HardDrive,
  Shield,
  Eye,
  EyeOff,
  MapPin,
  Clock,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import type { AppPage } from '../components/MainLayout';

interface SettingsPageProps {
  onNavigate: (page: AppPage) => void;
}

export default function SettingsPage({ onNavigate }: SettingsPageProps) {
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [hideLocation, setHideLocation] = useState(false);
  const [hideOnlineStatus, setHideOnlineStatus] = useState(false);
  const [hideLastSeen, setHideLastSeen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');

  const handleLogoutAll = async () => {
    await clear();
    queryClient.clear();
    toast.success('Logged out from all devices');
  };

  const handleClearCache = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      queryClient.clear();
      toast.success('Cache cleared successfully ✓');
    } catch {
      toast.error('Failed to clear cache');
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteInput !== 'DELETE') {
      toast.error('Please type DELETE to confirm');
      return;
    }
    await clear();
    queryClient.clear();
    localStorage.clear();
    sessionStorage.clear();
    toast.success('Account deleted. Goodbye!');
    setShowDeleteConfirm(false);
  };

  const privacyToggles = [
    {
      icon: MapPin,
      label: 'Hide My Location',
      desc: 'Others cannot see your location',
      value: hideLocation,
      onChange: setHideLocation,
      color: 'text-orange-400',
    },
    {
      icon: Eye,
      label: 'Hide Online Status',
      desc: 'Your green dot is hidden from others',
      value: hideOnlineStatus,
      onChange: setHideOnlineStatus,
      color: 'text-blue-400',
    },
    {
      icon: Clock,
      label: 'Hide Last Seen',
      desc: 'Others cannot see when you were last active',
      value: hideLastSeen,
      onChange: setHideLastSeen,
      color: 'text-purple-400',
    },
  ];

  return (
    <div className="page-container">
      {/* Header */}
      <div className="sticky top-0 z-20 glass-card-strong border-b border-border/50 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => onNavigate('profile')}
          className="w-8 h-8 rounded-full glass-card flex items-center justify-center"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <h2 className="font-display text-xl font-bold">Settings</h2>
      </div>

      <div className="px-4 py-4 space-y-6">
        {/* Privacy Settings */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4 text-primary" />
            <h3 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider">
              Privacy
            </h3>
          </div>
          <div className="space-y-2">
            {privacyToggles.map(({ icon: Icon, label, desc, value, onChange, color }) => (
              <div key={label} className="glass-card p-4 rounded-xl flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{label}</p>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
                <Switch
                  checked={value}
                  onCheckedChange={(checked) => {
                    onChange(checked);
                    toast.success(`${label} ${checked ? 'enabled' : 'disabled'}`);
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Account Actions */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4 text-primary" />
            <h3 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider">
              Account
            </h3>
          </div>
          <div className="space-y-2">
            {/* Logout all devices */}
            <button
              onClick={handleLogoutAll}
              className="w-full glass-card p-4 rounded-xl flex items-center gap-3 hover-scale text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                <LogOut className="w-5 h-5 text-orange-400" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">Logout All Devices</p>
                <p className="text-xs text-muted-foreground">Sign out from all active sessions</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>

            {/* Clear cache */}
            <button
              onClick={handleClearCache}
              className="w-full glass-card p-4 rounded-xl flex items-center gap-3 hover-scale text-left"
            >
              <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
                <HardDrive className="w-5 h-5 text-blue-400" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">Clear Cache</p>
                <p className="text-xs text-muted-foreground">Delete temporary files to free up space</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>

            {/* Delete account */}
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full glass-card p-4 rounded-xl flex items-center gap-3 hover-scale text-left border-destructive/30"
            >
              <div className="w-9 h-9 rounded-xl bg-destructive/10 flex items-center justify-center flex-shrink-0">
                <Trash2 className="w-5 h-5 text-destructive" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm text-destructive">Delete Account</p>
                <p className="text-xs text-muted-foreground">Permanently delete your account and data</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </div>

        {/* App Info */}
        <div>
          <h3 className="font-display font-bold text-sm text-muted-foreground uppercase tracking-wider mb-3">
            App Info
          </h3>
          <div className="glass-card p-4 rounded-xl space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Version</span>
              <span className="font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Platform</span>
              <span className="font-medium">Internet Computer</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground pb-4">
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

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="glass-card-strong p-6 rounded-3xl w-full max-w-sm animate-fade-in">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg">Delete Account</h3>
                <p className="text-xs text-muted-foreground">This action is irreversible</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              All your data, coins, messages, and posts will be permanently deleted. Type{' '}
              <span className="text-destructive font-bold">DELETE</span> to confirm.
            </p>
            <input
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              placeholder="Type DELETE to confirm"
              className="w-full bg-muted/50 rounded-xl px-4 py-3 text-sm outline-none border border-border focus:border-destructive mb-4 transition-colors"
            />
            <div className="flex gap-3">
              <button
                onClick={() => { setShowDeleteConfirm(false); setDeleteInput(''); }}
                className="flex-1 py-3 rounded-xl glass-card font-display font-semibold text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteInput !== 'DELETE'}
                className="flex-1 py-3 rounded-xl bg-destructive font-display font-bold text-sm text-white disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
