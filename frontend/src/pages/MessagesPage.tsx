import { useState } from 'react';
import { MessageCircle, Search, Phone } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { AppPage } from '../components/MainLayout';

interface MessagesPageProps {
  onNavigate: (page: AppPage) => void;
}

const MOCK_CONVERSATIONS = [
  {
    id: 1,
    name: 'Priya S.',
    lastMessage: 'Hey! That was a great call 😊',
    time: '2m ago',
    unread: 2,
    online: true,
    img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100',
  },
  {
    id: 2,
    name: 'Anjali K.',
    lastMessage: 'Can we call again tomorrow?',
    time: '1h ago',
    unread: 0,
    online: true,
    img: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100',
  },
  {
    id: 3,
    name: 'Riya M.',
    lastMessage: 'Voice note 🎵',
    time: '3h ago',
    unread: 1,
    online: false,
    img: 'https://images.unsplash.com/photo-1524504527035-13770ce3f85e?w=100',
  },
  {
    id: 4,
    name: 'Sofia L.',
    lastMessage: 'Thanks for the gift! 🌹',
    time: '1d ago',
    unread: 0,
    online: false,
    img: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100',
  },
  {
    id: 5,
    name: 'Emma W.',
    lastMessage: 'See you next time!',
    time: '2d ago',
    unread: 0,
    online: true,
    img: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=100',
  },
];

export default function MessagesPage({ onNavigate }: MessagesPageProps) {
  const [search, setSearch] = useState('');
  const [activeChat, setActiveChat] = useState<(typeof MOCK_CONVERSATIONS)[0] | null>(null);
  const [messages, setMessages] = useState<{ text: string; own: boolean; time: string }[]>([
    { text: 'Hey! That was a great call 😊', own: false, time: '2m ago' },
    { text: 'Thanks! I enjoyed it too 🎉', own: true, time: '1m ago' },
  ]);
  const [chatInput, setChatInput] = useState('');

  const filtered = MOCK_CONVERSATIONS.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    setMessages((prev) => [...prev, { text: chatInput, own: true, time: 'now' }]);
    setChatInput('');
    setTimeout(() => {
      const replies = ['😊', 'Nice!', '❤️', 'Haha!', 'Cool!'];
      setMessages((prev) => [
        ...prev,
        { text: replies[Math.floor(Math.random() * replies.length)], own: false, time: 'now' },
      ]);
    }, 1200);
  };

  if (activeChat) {
    return (
      <div className="flex flex-col h-full">
        {/* Chat header */}
        <div className="glass-card-strong border-b border-border/50 px-4 py-3 flex items-center gap-3 flex-shrink-0">
          <button
            onClick={() => setActiveChat(null)}
            className="w-8 h-8 rounded-full glass-card flex items-center justify-center"
          >
            ←
          </button>
          <div className="relative">
            <img src={activeChat.img} alt="" className="w-10 h-10 rounded-full object-cover" />
            {activeChat.online && (
              <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-400 border-2 border-background" />
            )}
          </div>
          <div className="flex-1">
            <p className="font-display font-bold text-sm">{activeChat.name}</p>
            <p className="text-xs text-green-400">{activeChat.online ? 'Online' : 'Offline'}</p>
          </div>
          <button
            onClick={() => onNavigate('call')}
            className="w-9 h-9 rounded-full btn-gradient flex items-center justify-center"
          >
            <Phone className="w-4 h-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.own ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm ${
                  msg.own
                    ? 'bg-primary text-white rounded-br-sm'
                    : 'glass-card rounded-bl-sm'
                }`}
              >
                <p>{msg.text}</p>
                <p className={`text-xs mt-1 ${msg.own ? 'text-white/60' : 'text-muted-foreground'}`}>
                  {msg.time}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="flex-shrink-0 glass-card-strong border-t border-border/50 p-3 flex gap-2">
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 bg-muted/50 rounded-xl px-4 py-2 text-sm outline-none border border-border focus:border-primary transition-colors"
          />
          <button
            onClick={sendMessage}
            className="w-10 h-10 rounded-xl btn-gradient flex items-center justify-center flex-shrink-0"
          >
            →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="sticky top-0 z-20 glass-card-strong border-b border-border/50 px-4 py-3">
        <div className="flex items-center gap-2 mb-3">
          <MessageCircle className="w-5 h-5 text-primary" />
          <h2 className="font-display text-xl font-bold">Messages</h2>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations..."
            className="pl-9 bg-muted/50 border-border"
          />
        </div>
      </div>

      <div className="px-4 py-3 space-y-1">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No conversations yet</p>
            <p className="text-xs mt-1">Start a random match to meet people!</p>
          </div>
        )}
        {filtered.map((conv) => (
          <button
            key={conv.id}
            onClick={() => setActiveChat(conv)}
            className="w-full glass-card p-3 rounded-2xl flex items-center gap-3 hover-scale text-left"
          >
            <div className="relative flex-shrink-0">
              <img src={conv.img} alt={conv.name} className="w-12 h-12 rounded-full object-cover" />
              {conv.online && (
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-green-400 border-2 border-background" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <p className="font-display font-semibold text-sm">{conv.name}</p>
                <span className="text-xs text-muted-foreground flex-shrink-0">{conv.time}</span>
              </div>
              <p className="text-xs text-muted-foreground truncate mt-0.5">{conv.lastMessage}</p>
            </div>
            {conv.unread > 0 && (
              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                <span className="text-xs text-white font-bold">{conv.unread}</span>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
