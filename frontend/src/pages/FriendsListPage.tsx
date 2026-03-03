import { useState } from 'react';
import { Users, UserPlus, ChevronLeft, MessageCircle, Phone, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';
import type { AppPage } from '../components/MainLayout';

interface FriendsListPageProps {
  onNavigate: (page: AppPage) => void;
}

const MOCK_FRIENDS = [
  { id: 1, name: 'Priya S.', online: true, img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100', isVIP: true },
  { id: 2, name: 'Anjali K.', online: true, img: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100', isVIP: false },
  { id: 3, name: 'Riya M.', online: false, img: 'https://images.unsplash.com/photo-1524504527035-13770ce3f85e?w=100', isVIP: false },
  { id: 4, name: 'Sofia L.', online: false, img: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100', isVIP: true },
];

const MOCK_REQUESTS = [
  { id: 5, name: 'Emma W.', img: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=100', mutualFriends: 2 },
  { id: 6, name: 'Yuki T.', img: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=100', mutualFriends: 0 },
];

export default function FriendsListPage({ onNavigate }: FriendsListPageProps) {
  const [search, setSearch] = useState('');
  const [requests, setRequests] = useState(MOCK_REQUESTS);
  const [friends, setFriends] = useState(MOCK_FRIENDS);

  const filteredFriends = friends.filter((f) =>
    f.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleAccept = (id: number) => {
    const req = requests.find((r) => r.id === id);
    if (!req) return;
    setFriends((prev) => [...prev, { ...req, online: false, isVIP: false }]);
    setRequests((prev) => prev.filter((r) => r.id !== id));
    toast.success(`${req.name} added as friend!`);
  };

  const handleDecline = (id: number) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    toast.info('Request declined');
  };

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
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <h2 className="font-display text-xl font-bold">Friends</h2>
        </div>
        <div className="ml-auto glass-card px-2 py-1 rounded-full">
          <span className="text-xs font-bold">{friends.length}</span>
        </div>
      </div>

      <div className="px-4 py-3">
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search friends..."
            className="pl-9 bg-muted/50 border-border"
          />
        </div>

        <Tabs defaultValue="friends">
          <TabsList className="w-full bg-muted/50 mb-4">
            <TabsTrigger value="friends" className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white">
              Friends ({friends.length})
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex-1 data-[state=active]:bg-primary data-[state=active]:text-white">
              Requests {requests.length > 0 && `(${requests.length})`}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="friends">
            {filteredFriends.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No friends yet</p>
                <p className="text-xs mt-1">Start matching to make friends!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredFriends.map((friend) => (
                  <div key={friend.id} className="glass-card p-3 rounded-2xl flex items-center gap-3">
                    <div className="relative flex-shrink-0">
                      <img
                        src={friend.img}
                        alt={friend.name}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div
                        className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-background ${
                          friend.online ? 'bg-green-400' : 'bg-muted-foreground'
                        }`}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <p className="font-display font-semibold text-sm">{friend.name}</p>
                        {friend.isVIP && (
                          <img src="/assets/generated/vip-crown.dim_64x64.png" alt="VIP" className="w-4 h-4" />
                        )}
                      </div>
                      <p className={`text-xs ${friend.online ? 'text-green-400' : 'text-muted-foreground'}`}>
                        {friend.online ? 'Online' : 'Offline'}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => onNavigate('messages')}
                        className="w-9 h-9 rounded-xl glass-card flex items-center justify-center"
                      >
                        <MessageCircle className="w-4 h-4 text-primary" />
                      </button>
                      <button
                        onClick={() => onNavigate('call')}
                        className="w-9 h-9 rounded-xl btn-gradient flex items-center justify-center"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="requests">
            {requests.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <UserPlus className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No pending requests</p>
              </div>
            ) : (
              <div className="space-y-2">
                {requests.map((req) => (
                  <div key={req.id} className="glass-card p-3 rounded-2xl flex items-center gap-3">
                    <img
                      src={req.img}
                      alt={req.name}
                      className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-semibold text-sm">{req.name}</p>
                      {req.mutualFriends > 0 && (
                        <p className="text-xs text-muted-foreground">
                          {req.mutualFriends} mutual friend{req.mutualFriends > 1 ? 's' : ''}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAccept(req.id)}
                        className="px-3 py-1.5 rounded-xl btn-gradient text-xs font-bold"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleDecline(req.id)}
                        className="px-3 py-1.5 rounded-xl glass-card text-xs font-semibold"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
