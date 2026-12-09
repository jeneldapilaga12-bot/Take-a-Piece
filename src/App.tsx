import React, { useEffect, useState } from 'react';
import {
  Camera,
  Heart,
  Image as ImageIcon,
  Palette,
  RotateCcw,
  Sun,
  Users,
} from 'lucide-react';
import { CheckInFlow } from './components/CheckInFlow';
import { ColorHuntQuest } from './components/ColorHuntQuest';
import { CommunityWall } from './components/CommunityWall';
import { GratitudeGallery } from './components/GratitudeGallery';
import { HeartSanctuary } from './components/HeartSanctuary';
import { BrandHeartLogo, WatercolorBackdrop } from './components/WatercolorArtwork';
import { MOOD_OPTIONS } from './data/seedData';
import type {
  AppState,
  CheckInDraft,
  JournalSkinId,
  MemoryPiece,
  RewardItem,
  TabId,
} from './types';
import {
  getTodayIsoDate,
  loadAppState,
  resetAppState,
  saveAppState,
} from './utils/storage';

const NAV_ITEMS: { id: TabId; label: string; mobileLabel: string; icon: React.ReactNode }[] = [
  { id: 'checkin', label: 'Check-In', mobileLabel: 'Check-In', icon: <Camera className="h-4 w-4" /> },
  { id: 'gallery', label: 'Gallery', mobileLabel: 'Gallery', icon: <ImageIcon className="h-4 w-4" /> },
  { id: 'quests', label: 'Quests', mobileLabel: 'Quests', icon: <Palette className="h-4 w-4" /> },
  { id: 'sanctuary', label: 'Sanctuary', mobileLabel: 'Sanctuary', icon: <Heart className="h-4 w-4" /> },
  { id: 'community', label: 'Community', mobileLabel: 'Wall', icon: <Users className="h-4 w-4" /> },
];

export function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<TabId>('checkin');
  const [colorFocusForCheckIn, setColorFocusForCheckIn] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const todayIso = getTodayIsoDate();
  const alreadyCheckedInToday = state.lastCheckInDate === todayIso;
  const skinRewardUnlocked =
    state.rewards.find((r) => r.id === 'journal-skin')?.claimed ?? false;
  const voiceRewardUnlocked =
    state.rewards.find((r) => r.id === 'breath-voice')?.claimed ?? false;

  const handleCompleteCheckIn = (draft: CheckInDraft) => {
    const isFirstToday = state.lastCheckInDate !== todayIso;
    const moodObj = MOOD_OPTIONS.find((m) => m.id === draft.mood) ?? MOOD_OPTIONS[3];

    let heartsEarned = isFirstToday ? 10 : 5;
    const targetColor = draft.targetColorId;

    const newMemory: MemoryPiece = {
      id: `mem-${Date.now()}`,
      title: targetColor
        ? `${targetColor} Color Hunt Piece`
        : `${moodObj.label} Moment`,
      caption:
        draft.reflectionNote.trim() ||
        draft.feelingNote.trim() ||
        moodObj.taskTitle,
      createdAt: new Date().toISOString(),
      mood: draft.mood,
      imageDataUrl: draft.capturedImageDataUrl,
      sceneId: draft.capturedImageDataUrl
        ? undefined
        : draft.capturedSceneId ?? 'sunrise',
      audioDataUrl: draft.audioDataUrl,
      audioDurationSec: draft.audioDurationSec,
      colorTag: targetColor ?? moodObj.suggestedTag,
      isFavorite: false,
    };

    const nextJournalEntries = [...state.journalEntries];
    const journalCandidate = draft.reflectionNote.trim() || draft.feelingNote.trim();
    if (journalCandidate) {
      nextJournalEntries.unshift({
        id: `jour-${Date.now()}`,
        text: journalCandidate,
        createdAt: new Date().toISOString(),
        liked: false,
      });
    }

    const nextQuests = state.colorQuests.map((q) => {
      if (targetColor && q.colorName.toLowerCase() === targetColor.toLowerCase()) {
        const nextCount = Math.min(q.targetCount, q.foundCount + 1);
        const justFinished = nextCount >= q.targetCount && !q.checked;
        if (justFinished) {
          heartsEarned += 5;
        }
        return {
          ...q,
          foundCount: nextCount,
          checked: nextCount >= q.targetCount ? true : q.checked,
          lastCapturedPieceId: newMemory.id,
        };
      }
      return q;
    });

    const newTotal = state.hearts + heartsEarned;
    const newStreak = isFirstToday ? state.streakDays + 1 : state.streakDays;

    setState((prev) => ({
      ...prev,
      hearts: newTotal,
      streakDays: newStreak,
      lastCheckInDate: todayIso,
      memories: [newMemory, ...prev.memories],
      journalEntries: nextJournalEntries,
      colorQuests: nextQuests,
    }));

    return { heartsEarned, newTotal, newStreak };
  };

  const handleToggleMemoryFavorite = (id: string) => {
    setState((prev) => ({
      ...prev,
      memories: prev.memories.map((m) =>
        m.id === id ? { ...m, isFavorite: !m.isFavorite } : m,
      ),
    }));
  };

  const handleDeleteMemory = (id: string) => {
    setState((prev) => ({
      ...prev,
      memories: prev.memories.filter((m) => m.id !== id),
    }));
  };

  const handleAddMemory = (memory: Omit<MemoryPiece, 'id' | 'createdAt'>) => {
    const newMem: MemoryPiece = {
      ...memory,
      id: `mem-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      hearts: prev.hearts + 3,
      memories: [newMem, ...prev.memories],
    }));
  };

  const handleShareMemoryToWall = (memory: MemoryPiece) => {
    setState((prev) => ({
      ...prev,
      communityPosts: [
        {
          id: `post-${Date.now()}`,
          author: 'You',
          initials: 'ME',
          avatarColor: '#23334B',
          caption: `${memory.title} — ${memory.caption}`,
          createdAt: new Date().toISOString(),
          likes: 1,
          likedByMe: true,
          imageDataUrl: memory.imageDataUrl,
          sceneId: memory.sceneId,
          comments: [],
        },
        ...prev.communityPosts,
      ],
    }));
  };

  const handleAddJournalEntry = (text: string) => {
    setState((prev) => ({
      ...prev,
      journalEntries: [
        ...prev.journalEntries,
        {
          id: `jour-${Date.now()}`,
          text,
          createdAt: new Date().toISOString(),
          liked: false,
        },
      ],
    }));
  };

  const handleToggleJournalLike = (id: string) => {
    setState((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.map((j) =>
        j.id === id ? { ...j, liked: !j.liked } : j,
      ),
    }));
  };

  const handleDeleteJournalEntry = (id: string) => {
    setState((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((j) => j.id !== id),
    }));
  };

  const handleIncrementColor = (colorId: string) => {
    setState((prev) => {
      let bonus = 0;
      const nextQuests = prev.colorQuests.map((q) => {
        if (q.id !== colorId) return q;
        const nextCount = Math.min(q.targetCount, q.foundCount + 1);
        const nowDone = nextCount >= q.targetCount;
        if (nowDone && !q.checked) bonus = 5;
        return {
          ...q,
          foundCount: nextCount,
          checked: nowDone ? true : q.checked,
        };
      });
      return {
        ...prev,
        hearts: prev.hearts + bonus,
        colorQuests: nextQuests,
      };
    });
  };

  const handleToggleColorCheck = (colorId: string) => {
    setState((prev) => {
      let bonus = 0;
      const nextQuests = prev.colorQuests.map((q) => {
        if (q.id !== colorId) return q;
        const nextChecked = !q.checked;
        if (nextChecked && q.foundCount < q.targetCount) {
          bonus = 5;
          return { ...q, checked: true, foundCount: q.targetCount };
        }
        return { ...q, checked: nextChecked };
      });
      return {
        ...prev,
        hearts: prev.hearts + bonus,
        colorQuests: nextQuests,
      };
    });
  };

  const handleClaimReward = (rewardId: RewardItem['id']) => {
    setState((prev) => {
      const target = prev.rewards.find((r) => r.id === rewardId);
      if (!target || target.claimed || prev.hearts < target.cost) return prev;
      return {
        ...prev,
        hearts: prev.hearts - target.cost,
        activeJournalSkin:
          rewardId === 'journal-skin' ? 'parchment' : prev.activeJournalSkin,
        rewards: prev.rewards.map((r) =>
          r.id === rewardId ? { ...r, claimed: true } : r,
        ),
      };
    });
  };

  const handleClaimAllAffordable = () => {
    setState((prev) => {
      let remainingHearts = prev.hearts;
      let nextSkin: JournalSkinId = prev.activeJournalSkin;
      const nextRewards = prev.rewards.map((r) => {
        if (!r.claimed && remainingHearts >= r.cost) {
          remainingHearts -= r.cost;
          if (r.id === 'journal-skin') nextSkin = 'parchment';
          return { ...r, claimed: true };
        }
        return r;
      });
      return {
        ...prev,
        hearts: remainingHearts,
        activeJournalSkin: nextSkin,
        rewards: nextRewards,
      };
    });
  };

  const handleTogglePostLike = (postId: string) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1,
            }
          : p,
      ),
    }));
  };

  const handleAddPostComment = (postId: string, text: string) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  author: 'You',
                  text,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : p,
      ),
    }));
  };

  const handleCreatePost = (caption: string, imageDataUrl?: string) => {
    setState((prev) => ({
      ...prev,
      communityPosts: [
        {
          id: `post-${Date.now()}`,
          author: 'You',
          initials: 'ME',
          avatarColor: '#23334B',
          caption,
          createdAt: new Date().toISOString(),
          likes: 1,
          likedByMe: true,
          imageDataUrl,
          comments: [],
        },
        ...prev.communityPosts,
      ],
    }));
  };

  return (
    <div className="relative min-h-screen pb-24 md:pb-12">
      <WatercolorBackdrop />

      {/* Top Navigation Shell */}
      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/60 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => setActiveTab('checkin')}
            className="flex items-center gap-2.5 text-left cursor-pointer shrink-0"
          >
            <BrandHeartLogo className="h-8 w-8" />
            <div>
              <span className="font-display text-lg font-semibold tracking-tight text-[#23334B]">
                Take a Piece
              </span>
            </div>
          </button>

          {/* Desktop Center Navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-sm font-semibold transition whitespace-nowrap cursor-pointer ${
                    active
                      ? 'btn-piece-primary'
                      : 'text-[#47586B] hover:bg-white/80 hover:text-[#23334B]'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Summary & Reset */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('sanctuary')}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#23334B] sm:text-sm whitespace-nowrap cursor-pointer"
            >
              <Sun className="h-4 w-4 text-[#DFAD56]" />
              <span className="tabular-nums">{state.streakDays}d</span>
              <span className="text-slate-300">·</span>
              <Heart className="h-4 w-4 fill-[#D95B5B] text-[#D95B5B]" />
              <span className="tabular-nums">{state.hearts}</span>
            </button>

            {confirmReset ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setState(resetAppState());
                    setConfirmReset(false);
                    setActiveTab('checkin');
                  }}
                  className="rounded-full bg-[#C85A53] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-full px-2 py-1 text-xs font-medium text-[#56677B] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                title="Reset starter demo data"
                onClick={() => setConfirmReset(true)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#64748B] hover:bg-white/80 hover:text-[#23334B] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Active Page Content */}
      <main className="px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'checkin' && (
          <CheckInFlow
            streakDays={state.streakDays}
            totalHearts={state.hearts}
            alreadyCheckedInToday={alreadyCheckedInToday}
            voiceRewardUnlocked={voiceRewardUnlocked}
            voiceGuideEnabled={state.voiceGuideEnabled}
            onToggleVoiceGuide={() =>
              setState((prev) => ({
                ...prev,
                voiceGuideEnabled: !prev.voiceGuideEnabled,
              }))
            }
            initialColorFocus={colorFocusForCheckIn}
            onClearColorFocus={() => setColorFocusForCheckIn(null)}
            onCompleteCheckIn={handleCompleteCheckIn}
            onNavigateToGallery={() => setActiveTab('gallery')}
            onNavigateToSanctuary={() => setActiveTab('sanctuary')}
          />
        )}

        {activeTab === 'gallery' && (
          <GratitudeGallery
            totalHearts={state.hearts}
            memories={state.memories}
            journalEntries={state.journalEntries}
            activeJournalSkin={state.activeJournalSkin}
            skinRewardUnlocked={skinRewardUnlocked}
            onSelectJournalSkin={(skin) =>
              setState((prev) => ({ ...prev, activeJournalSkin: skin }))
            }
            onAddMemory={handleAddMemory}
            onToggleMemoryFavorite={handleToggleMemoryFavorite}
            onDeleteMemory={handleDeleteMemory}
            onShareMemoryToWall={handleShareMemoryToWall}
            onAddJournalEntry={handleAddJournalEntry}
            onToggleJournalLike={handleToggleJournalLike}
            onDeleteJournalEntry={handleDeleteJournalEntry}
          />
        )}

        {activeTab === 'quests' && (
          <ColorHuntQuest
            quests={state.colorQuests}
            onIncrementColor={handleIncrementColor}
            onToggleColorCheck={handleToggleColorCheck}
            onLaunchColorCapture={(colorName) => {
              setColorFocusForCheckIn(colorName);
              setActiveTab('checkin');
            }}
          />
        )}

        {activeTab === 'sanctuary' && (
          <HeartSanctuary
            hearts={state.hearts}
            rewards={state.rewards}
            activeJournalSkin={state.activeJournalSkin}
            voiceGuideEnabled={state.voiceGuideEnabled}
            onClaimReward={handleClaimReward}
            onClaimAllAffordable={handleClaimAllAffordable}
            onSelectJournalSkin={(skin) =>
              setState((prev) => ({ ...prev, activeJournalSkin: skin }))
            }
            onToggleVoiceGuide={() =>
              setState((prev) => ({
                ...prev,
                voiceGuideEnabled: !prev.voiceGuideEnabled,
              }))
            }
          />
        )}

        {activeTab === 'community' && (
          <CommunityWall
            posts={state.communityPosts}
            onToggleLike={handleTogglePostLike}
            onAddComment={handleAddPostComment}
            onCreatePost={handleCreatePost}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Thumb Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/70 bg-white/65 px-2 py-1.5 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? 'btn-piece-primary'
                    : 'text-[#47586B] hover:bg-white/75'
                }`}
              >
                {item.icon}
                <span>{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default App;
