import { useState } from 'react';
import { useGetMostLikedPosts, useLikePost, useCreateVideoPost, useGetCallerUserProfile } from '../hooks/useQueries';
import { ExternalBlob, type Metadata } from '../backend';
import { Heart, MessageCircle, Plus, X, Loader2, Play, Upload } from 'lucide-react';
import { toast } from 'sonner';
import type { AppPage } from '../components/MainLayout';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface DiscoveryFeedPageProps {
  onNavigate: (page: AppPage) => void;
}

const DUMMY_POSTS = [
  { name: 'Priya S.', age: 23, img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400', likes: 142, comments: 18 },
  { name: 'Anjali K.', age: 21, img: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400', likes: 89, comments: 12 },
  { name: 'Riya M.', age: 24, img: 'https://images.unsplash.com/photo-1524504527035-13770ce3f85e?w=400', likes: 203, comments: 31 },
  { name: 'Sofia L.', age: 22, img: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400', likes: 67, comments: 9 },
  { name: 'Emma W.', age: 25, img: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400', likes: 178, comments: 24 },
  { name: 'Yuki T.', age: 20, img: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400', likes: 95, comments: 15 },
];

export default function DiscoveryFeedPage({ onNavigate }: DiscoveryFeedPageProps) {
  const { data: posts, isLoading } = useGetMostLikedPosts();
  const { data: profile } = useGetCallerUserProfile();
  const likePost = useLikePost();
  const createPost = useCreateVideoPost();
  const [likedPosts, setLikedPosts] = useState<Set<number>>(new Set());
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [creating, setCreating] = useState(false);

  const handleLike = (idx: number) => {
    if (likedPosts.has(idx)) return;
    setLikedPosts((prev) => new Set([...prev, idx]));
    likePost.mutate(BigInt(idx));
  };

  const handleCreatePost = async () => {
    if (!newTitle.trim()) {
      toast.error('Please add a title');
      return;
    }
    if (!selectedFile) {
      toast.error('Please select a media file');
      return;
    }
    setCreating(true);
    try {
      const bytes = new Uint8Array(await selectedFile.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => setUploadProgress(pct));
      const metadata: Metadata = {
        title: newTitle,
        description: newCaption,
        format: selectedFile.type,
      };
      await createPost.mutateAsync({ metadata, videoBlob: blob });
      toast.success('Post created!');
      setShowCreate(false);
      setNewTitle('');
      setNewCaption('');
      setSelectedFile(null);
      setUploadProgress(0);
    } catch {
      toast.error('Failed to create post');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="sticky top-0 z-20 glass-card-strong border-b border-border/50 px-4 py-3 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Discovery</h2>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs text-muted-foreground">Live</span>
        </div>
      </div>

      {/* Stories row */}
      <div className="flex gap-3 px-4 py-3 overflow-x-auto scrollbar-hide">
        {DUMMY_POSTS.map((user, i) => (
          <div key={i} className="flex-shrink-0 flex flex-col items-center gap-1">
            <div className="w-14 h-14 rounded-full p-0.5 bg-gradient-to-br from-[oklch(0.65_0.28_340)] to-[oklch(0.72_0.22_30)]">
              <img
                src={user.img}
                alt={user.name}
                className="w-full h-full rounded-full object-cover border-2 border-background"
              />
            </div>
            <span className="text-xs text-muted-foreground truncate w-14 text-center">
              {user.name.split(' ')[0]}
            </span>
          </div>
        ))}
      </div>

      {/* Feed grid */}
      <div className="grid grid-cols-2 gap-3 px-4 pb-4">
        {DUMMY_POSTS.map((post, idx) => (
          <div key={idx} className="relative rounded-2xl overflow-hidden bg-muted aspect-[3/4] hover-scale">
            <img
              src={post.img}
              alt={post.name}
              className="w-full h-full object-cover"
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

            {/* Online dot */}
            <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/40 rounded-full px-2 py-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
              <span className="text-xs text-white">Live</span>
            </div>

            {/* Info */}
            <div className="absolute bottom-0 left-0 right-0 p-3">
              <p className="text-white text-sm font-semibold font-display">
                {post.name}, {post.age}
              </p>
              <div className="flex items-center gap-3 mt-1">
                <button
                  onClick={() => handleLike(idx)}
                  className="flex items-center gap-1"
                >
                  <Heart
                    className={`w-4 h-4 transition-colors ${
                      likedPosts.has(idx) ? 'fill-red-500 text-red-500' : 'text-white'
                    }`}
                  />
                  <span className="text-xs text-white">
                    {post.likes + (likedPosts.has(idx) ? 1 : 0)}
                  </span>
                </button>
                <div className="flex items-center gap-1">
                  <MessageCircle className="w-4 h-4 text-white" />
                  <span className="text-xs text-white">{post.comments}</span>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Backend posts */}
        {posts?.map((post, idx) => {
          const [meta, blob, likes] = post;
          const url = blob.getDirectURL();
          return (
            <div key={`backend-${idx}`} className="relative rounded-2xl overflow-hidden bg-muted aspect-[3/4]">
              {meta.format.startsWith('video') ? (
                <video src={url} className="w-full h-full object-cover" muted autoPlay loop playsInline />
              ) : (
                <img src={url} alt={meta.title} className="w-full h-full object-cover" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-white text-sm font-semibold">{meta.title}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Heart className="w-4 h-4 text-white" />
                  <span className="text-xs text-white">{Number(likes)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* FAB */}
      <button
        onClick={() => setShowCreate(true)}
        className="fixed bottom-24 right-4 w-14 h-14 rounded-full btn-gradient shadow-neon flex items-center justify-center z-30"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Create post dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="glass-card-strong border-border/50 text-foreground max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle className="font-display">Create Post</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="text-sm mb-2 block">Title *</Label>
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Post title..."
                className="bg-muted/50"
              />
            </div>
            <div>
              <Label className="text-sm mb-2 block">Caption</Label>
              <Textarea
                value={newCaption}
                onChange={(e) => setNewCaption(e.target.value)}
                placeholder="Add a caption..."
                className="bg-muted/50 resize-none"
                rows={2}
              />
            </div>
            <div>
              <Label className="text-sm mb-2 block">Media *</Label>
              <label className="glass-card border-2 border-dashed border-border hover:border-primary/50 rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer transition-colors">
                <Upload className="w-8 h-8 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {selectedFile ? selectedFile.name : 'Tap to select photo/video'}
                </span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </label>
              {creating && uploadProgress > 0 && (
                <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}
            </div>
            <button
              onClick={handleCreatePost}
              disabled={creating}
              className="btn-gradient w-full py-3 rounded-xl font-display font-bold flex items-center justify-center gap-2"
            >
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Post'}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
