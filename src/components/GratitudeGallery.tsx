import React, { useMemo, useRef, useState } from 'react';
import {
  Heart,
  ImagePlus,
  Palette,
  Plus,
  Search,
  Share2,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { JOURNAL_SKIN_STYLES } from '../data/seedData';
import type { JournalEntry, JournalSkinId, MemoryPiece } from '../types';
import { formatRelativeTime, resizeImageFileToDataUrl } from '../utils/storage';
import { BrandHeartLogo, SceneArtwork } from './WatercolorArtwork';

interface GratitudeGalleryProps {
  totalHearts: number;
  memories: MemoryPiece[];
  journalEntries: JournalEntry[];
  activeJournalSkin: JournalSkinId;
  skinRewardUnlocked: boolean;
  onSelectJournalSkin: (skin: JournalSkinId) => void;
  onAddMemory: (memory: Omit<MemoryPiece, 'id' | 'createdAt'>) => void;
  onToggleMemoryFavorite: (id: string) => void;
  onDeleteMemory: (id: string) => void;
  onShareMemoryToWall: (memory: MemoryPiece) => void;
  onAddJournalEntry: (text: string) => void;
  onToggleJournalLike: (id: string) => void;
  onDeleteJournalEntry: (id: string) => void;
}

export const GratitudeGallery: React.FC<GratitudeGalleryProps> = ({
  totalHearts,
  memories,
  journalEntries,
  activeJournalSkin,
  skinRewardUnlocked,
  onSelectJournalSkin,
  onAddMemory,
  onToggleMemoryFavorite,
  onDeleteMemory,
  onShareMemoryToWall,
  onAddJournalEntry,
  onToggleJournalLike,
  onDeleteJournalEntry,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMemory, setSelectedMemory] = useState<MemoryPiece | null>(null);
  const [newJournalText, setNewJournalText] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [newImageDataUrl, setNewImageDataUrl] = useState<string | undefined>(undefined);
  const [sharedBanner, setSharedBanner] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const skinStyle = skinRewardUnlocked
    ? JOURNAL_SKIN_STYLES[activeJournalSkin]
    : JOURNAL_SKIN_STYLES.classic;

  const filteredMemories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return memories;
    return memories.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.caption.toLowerCase().includes(q) ||
        (m.colorTag && m.colorTag.toLowerCase().includes(q)),
    );
  }, [memories, searchQuery]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return journalEntries;
    return journalEntries.filter((e) => e.text.toLowerCase().includes(q));
  }, [journalEntries, searchQuery]);

  const handleAddJournalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newJournalText.trim();
    if (!cleaned) return;
    onAddJournalEntry(cleaned);
    setNewJournalText('');
  };

  const handleUploadNewPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await resizeImageFileToDataUrl(file);
    setNewImageDataUrl(dataUrl);
  };

  const handleCreateMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() && !newCaption.trim() && !newImageDataUrl) return;
    onAddMemory({
      title: newTitle.trim() || 'Mindful Moment',
      caption: newCaption.trim() || 'Captured with quiet gratitude.',
      mood: 'calm',
      imageDataUrl: newImageDataUrl,
      sceneId: newImageDataUrl ? undefined : 'sunrise',
      isFavorite: false,
    });
    setNewTitle('');
    setNewCaption('');
    setNewImageDataUrl(undefined);
    setShowAddModal(false);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/75 bg-white/55 px-6 py-5 shadow-sm backdrop-blur-md">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#23334B] sm:text-3xl">
            Daily Gratitude Gallery
          </h1>
          <p className="mt-1 text-sm text-[#47586B]">
            Total Hearts: <span className="font-semibold text-[#23334B] tabular-nums">{totalHearts}</span> ·{' '}
            <span className="tabular-nums">{memories.length}</span> saved pieces
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search memories or notes..."
              className="min-h-[44px] w-56 rounded-full border border-white/90 bg-white/90 pl-10 pr-4 text-sm text-[#23334B] placeholder:text-slate-400 focus:border-[#DFAD58] focus:outline-none sm:w-64"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="btn-piece-primary inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4 text-white" />
            Add Memory
          </button>
        </div>
      </div>

      {sharedBanner && (
        <div className="flex items-center justify-between rounded-2xl bg-[#EEF4EE] px-5 py-3 text-sm font-medium text-[#2F4E37]">
          <span>{sharedBanner}</span>
          <button type="button" onClick={() => setSharedBanner(null)} className="cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Desktop Two-Column Split: Photos Grid + Journal Card */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Visual Gallery Grid */}
        <div className="lg:col-span-7">
          {filteredMemories.length === 0 ? (
            <div className="rounded-3xl border border-white/80 bg-white/80 p-10 text-center shadow-sm backdrop-blur-md">
              <p className="font-display text-lg font-medium text-[#23334B]">
                No matching memories yet
              </p>
              <p className="mt-1 text-sm text-[#64748B]">
                Clear your search or capture a new piece to see it here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filteredMemories.map((memory) => (
                <article
                  key={memory.id}
                  onClick={() => setSelectedMemory(memory)}
                  className="group cursor-pointer overflow-hidden rounded-3xl border border-white/90 bg-white/92 shadow-[0_8px_24px_rgba(39,58,84,0.08)] transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    {memory.imageDataUrl ? (
                      <img
                        src={memory.imageDataUrl}
                        alt={memory.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <SceneArtwork
                        sceneId={memory.sceneId ?? 'sunrise'}
                        className="h-full w-full transition duration-300 group-hover:scale-105"
                      />
                    )}
                    <button
                      type="button"
                      aria-label="Toggle favorite memory"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleMemoryFavorite(memory.id);
                      }}
                      className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#23334B] shadow-sm transition hover:scale-105 cursor-pointer"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          memory.isFavorite ? 'fill-[#D95B5B] text-[#D95B5B]' : 'text-slate-500'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-[#23334B]">
                        {memory.title}
                      </h3>
                      <span className="text-xs text-[#64748B] whitespace-nowrap">
                        {formatRelativeTime(memory.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-[#56677B]">{memory.caption}</p>
                    <div className="mt-2.5 flex items-center gap-3 text-xs font-medium text-[#64748B]">
                      {memory.colorTag && <span>Color · {memory.colorTag}</span>}
                      {memory.audioDataUrl && (
                        <span className="inline-flex items-center gap-1 text-[#7D9D82]">
                          <Volume2 className="h-3.5 w-3.5" />
                          Voice note
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Gratitude Journal Card */}
        <div className="lg:col-span-5">
          <div
            className={`rounded-3xl border p-6 shadow-md backdrop-blur-md transition-colors ${skinStyle.cardClass}`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <BrandHeartLogo className="h-7 w-7" />
                <h2 className="font-display text-2xl font-semibold">Journal</h2>
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider opacity-70">
                {skinStyle.name}
              </span>
            </div>

            {skinRewardUnlocked && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-b pb-3 border-current/10">
                <span className="inline-flex items-center gap-1 text-xs font-semibold opacity-75">
                  <Palette className="h-3.5 w-3.5" />
                  Skin:
                </span>
                {(Object.keys(JOURNAL_SKIN_STYLES) as JournalSkinId[]).map((skinKey) => (
                  <button
                    key={skinKey}
                    type="button"
                    onClick={() => onSelectJournalSkin(skinKey)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                      activeJournalSkin === skinKey
                        ? 'bg-[#23334B] text-white'
                        : 'bg-black/5 hover:bg-black/10'
                    }`}
                  >
                    {JOURNAL_SKIN_STYLES[skinKey].name}
                  </button>
                ))}
              </div>
            )}

            <ol className="mt-5 space-y-3">
              {filteredEntries.map((entry, idx) => (
                <li
                  key={entry.id}
                  className={`flex items-center justify-between gap-3 border-b pb-3 ${skinStyle.lineClass}`}
                >
                  <span className="text-sm font-medium sm:text-base">
                    <span className={`mr-2 font-semibold tabular-nums ${skinStyle.accentClass}`}>
                      {idx + 1}.
                    </span>
                    {entry.text}
                  </span>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      aria-label="Favorite gratitude note"
                      onClick={() => onToggleJournalLike(entry.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5 cursor-pointer"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          entry.liked ? 'fill-[#D95B5B] text-[#D95B5B]' : 'opacity-45'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete gratitude note"
                      onClick={() => onDeleteJournalEntry(entry.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full opacity-45 hover:bg-black/5 hover:opacity-85 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>

            <form onSubmit={handleAddJournalSubmit} className="mt-5 flex gap-2">
              <input
                type="text"
                value={newJournalText}
                onChange={(e) => setNewJournalText(e.target.value)}
                placeholder="Add something you are grateful for..."
                className="min-h-[44px] flex-1 rounded-full border border-slate-300/70 bg-white/90 px-4 text-sm text-[#23334B] placeholder:text-slate-400 focus:border-[#DFAD56] focus:outline-none"
              />
              <button
                type="submit"
                className="btn-piece-primary min-h-[44px] rounded-full px-5 text-sm font-semibold cursor-pointer"
              >
                Add
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Selected Memory */}
      {selectedMemory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
          onClick={() => setSelectedMemory(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3] w-full bg-slate-100">
              {selectedMemory.imageDataUrl ? (
                <img
                  src={selectedMemory.imageDataUrl}
                  alt={selectedMemory.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <SceneArtwork sceneId={selectedMemory.sceneId ?? 'sunrise'} />
              )}
              <button
                type="button"
                onClick={() => setSelectedMemory(null)}
                className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#23334B] shadow cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              <h3 className="font-display text-2xl font-semibold text-[#23334B]">
                {selectedMemory.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#56677B]">
                {selectedMemory.caption}
              </p>

              {selectedMemory.audioDataUrl && (
                <div className="mt-4">
                  <audio controls src={selectedMemory.audioDataUrl} className="w-full" />
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onShareMemoryToWall(selectedMemory);
                    setSharedBanner(`Shared "${selectedMemory.title}" to the Community Wall!`);
                    setSelectedMemory(null);
                  }}
                  className="btn-piece-primary inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                  Share to Wall
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onDeleteMemory(selectedMemory.id);
                    setSelectedMemory(null);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-[#C85A53] hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Memory Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleCreateMemory}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#23334B]">
                Add Gratitude Piece
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Afternoon breeze"
                  className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-slate-200 px-3.5 text-sm text-[#23334B] focus:border-[#DFAD56] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Caption
                </label>
                <textarea
                  rows={3}
                  value={newCaption}
                  onChange={(e) => setNewCaption(e.target.value)}
                  placeholder="What made this moment special?"
                  className="mt-1.5 w-full rounded-2xl border border-slate-200 p-3.5 text-sm text-[#23334B] focus:border-[#DFAD56] focus:outline-none"
                />
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadNewPhoto}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-semibold text-[#23334B] hover:bg-slate-100 cursor-pointer"
                >
                  <ImagePlus className="h-4 w-4 text-[#7D9D82]" />
                  {newImageDataUrl ? 'Change Photo' : 'Attach Photo'}
                </button>
                {newImageDataUrl && (
                  <img
                    src={newImageDataUrl}
                    alt="Preview"
                    className="mt-3 h-36 w-full rounded-2xl object-cover"
                  />
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="min-h-[44px] rounded-full px-4 text-sm font-medium text-[#56677B] hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-piece-primary min-h-[44px] rounded-full px-6 text-sm font-semibold cursor-pointer"
              >
                Save Piece
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
