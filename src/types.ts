export type TabId = 'checkin' | 'gallery' | 'quests' | 'sanctuary' | 'community';

export type MoodLevel = 'heavy' | 'low' | 'neutral' | 'calm' | 'joyful';

export type JournalSkinId = 'classic' | 'parchment' | 'botanical' | 'sunset';

export type BuiltInSceneId =
  | 'sunrise'
  | 'forest'
  | 'coast'
  | 'cat'
  | 'tea'
  | 'friends'
  | 'garden'
  | 'lantern';

export interface MoodOption {
  id: MoodLevel;
  label: string;
  taskTitle: string;
  taskDescription: string;
  suggestedTag: string;
}

export interface MemoryPiece {
  id: string;
  title: string;
  caption: string;
  createdAt: string;
  mood: MoodLevel;
  imageDataUrl?: string;
  sceneId?: BuiltInSceneId;
  audioDataUrl?: string;
  audioDurationSec?: number;
  colorTag?: string;
  isFavorite?: boolean;
}

export interface JournalEntry {
  id: string;
  text: string;
  createdAt: string;
  liked?: boolean;
}

export interface ColorQuestItem {
  id: string;
  colorName: string;
  hex: string;
  accentHex: string;
  promptHint: string;
  foundCount: number;
  targetCount: number;
  checked: boolean;
  lastCapturedPieceId?: string;
}

export interface RewardItem {
  id: 'journal-skin' | 'breath-voice' | 'donate-100' | 'donate-150';
  title: string;
  subtitle: string;
  cost: number;
  claimed: boolean;
  category: 'theme' | 'audio' | 'impact';
}

export interface CommunityComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  initials: string;
  avatarColor: string;
  caption: string;
  createdAt: string;
  likes: number;
  likedByMe: boolean;
  imageDataUrl?: string;
  sceneId?: BuiltInSceneId;
  comments: CommunityComment[];
}

export interface CheckInDraft {
  mood: MoodLevel;
  feelingNote: string;
  capturedImageDataUrl?: string;
  capturedSceneId?: BuiltInSceneId;
  audioDataUrl?: string;
  audioDurationSec: number;
  reflectionNote: string;
  targetColorId?: string;
}

export interface AppState {
  hearts: number;
  streakDays: number;
  lastCheckInDate: string | null;
  activeJournalSkin: JournalSkinId;
  voiceGuideEnabled: boolean;
  memories: MemoryPiece[];
  journalEntries: JournalEntry[];
  colorQuests: ColorQuestItem[];
  rewards: RewardItem[];
  communityPosts: CommunityPost[];
}
