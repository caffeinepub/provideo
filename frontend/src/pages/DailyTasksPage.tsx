import { useState } from 'react';
import { Star, CheckCircle, ChevronLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';
import type { AppPage } from '../components/MainLayout';

interface DailyTasksPageProps {
  onNavigate: (page: AppPage) => void;
}

interface Task {
  id: string;
  icon: string;
  title: string;
  desc: string;
  reward: number;
  progress: number;
  required: number;
  completed: boolean;
}

const INITIAL_TASKS: Task[] = [
  {
    id: 'watch_videos',
    icon: '🎬',
    title: 'Watch 3 Videos',
    desc: 'Browse the discovery feed and watch 3 posts',
    reward: 20,
    progress: 1,
    required: 3,
    completed: false,
  },
  {
    id: 'make_calls',
    icon: '📞',
    title: 'Complete 2 Calls',
    desc: 'Start and complete 2 random video calls',
    reward: 30,
    progress: 0,
    required: 2,
    completed: false,
  },
  {
    id: 'post_story',
    icon: '📸',
    title: 'Post a Story',
    desc: 'Share a photo or video to the discovery feed',
    reward: 15,
    progress: 0,
    required: 1,
    completed: false,
  },
  {
    id: 'invite_friend',
    icon: '👥',
    title: 'Invite a Friend',
    desc: 'Share your referral link with a friend',
    reward: 50,
    progress: 0,
    required: 1,
    completed: false,
  },
];

export default function DailyTasksPage({ onNavigate }: DailyTasksPageProps) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [claiming, setClaiming] = useState<string | null>(null);

  const totalReward = tasks.reduce((sum, t) => sum + (t.completed ? t.reward : 0), 0);
  const completedCount = tasks.filter((t) => t.completed).length;

  const handleClaim = async (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.progress < task.required) return;

    setClaiming(taskId);
    await new Promise((r) => setTimeout(r, 600));
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: true } : t))
    );
    setClaiming(null);
    toast.success(`+${task.reward} coins earned! 🎉`);
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="sticky top-0 z-20 glass-card-strong border-b border-border/50 px-4 py-3 flex items-center gap-3">
        <button
          onClick={() => onNavigate('home')}
          className="w-8 h-8 rounded-full glass-card flex items-center justify-center"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-400" />
          <h2 className="font-display text-xl font-bold">Daily Tasks</h2>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Progress summary */}
        <div className="glass-card p-4 rounded-2xl neon-border">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-display font-bold text-lg">{completedCount}/{tasks.length} Tasks Done</p>
              <p className="text-xs text-muted-foreground">Resets at midnight UTC</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Earned today</p>
              <p className="font-display font-black text-xl text-yellow-400">+{totalReward} 🪙</p>
            </div>
          </div>
          <Progress value={(completedCount / tasks.length) * 100} className="h-2" />
        </div>

        {/* Task cards */}
        {tasks.map((task) => {
          const progressPct = Math.min((task.progress / task.required) * 100, 100);
          const isReady = task.progress >= task.required && !task.completed;

          return (
            <div
              key={task.id}
              className={`glass-card p-4 rounded-2xl transition-all ${
                task.completed ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-2xl flex-shrink-0">
                  {task.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display font-semibold text-sm">{task.title}</p>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className="text-xs font-bold text-yellow-400">+{task.reward}</span>
                      <span className="text-xs text-yellow-400">🪙</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{task.desc}</p>

                  {/* Progress */}
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {task.progress}/{task.required}
                      </span>
                      {task.completed && (
                        <span className="text-xs text-green-400 font-semibold">Completed ✓</span>
                      )}
                    </div>
                    <Progress value={progressPct} className="h-1.5" />
                  </div>
                </div>
              </div>

              {/* Action button */}
              {!task.completed && (
                <div className="mt-3 flex justify-end">
                  {isReady ? (
                    <button
                      onClick={() => handleClaim(task.id)}
                      disabled={claiming === task.id}
                      className="btn-gradient px-4 py-2 rounded-xl font-display font-bold text-xs flex items-center gap-1"
                    >
                      {claiming === task.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        'Claim Reward 🎁'
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={() => onNavigate('home')}
                      className="glass-card px-4 py-2 rounded-xl font-display font-semibold text-xs border-border hover:border-primary/50 transition-colors"
                    >
                      Go Complete →
                    </button>
                  )}
                </div>
              )}

              {task.completed && (
                <div className="mt-3 flex justify-end">
                  <div className="flex items-center gap-1 text-green-400">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-xs font-semibold">Claimed</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
