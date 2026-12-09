import React, { useState } from 'react';
import { Check, Palette, Sparkles, TreePine, Volume2 } from 'lucide-react';
import { JOURNAL_SKIN_STYLES } from '../data/seedData';
import type { JournalSkinId, RewardItem } from '../types';
import { playMindfulChime, speakBreathCue } from '../utils/breathAudio';
import { LayeredHeartGraphic } from './WatercolorArtwork';

interface HeartSanctuaryProps {
  hearts: number;
  rewards: RewardItem[];
  activeJournalSkin: JournalSkinId;
  voiceGuideEnabled: boolean;
  onClaimReward: (rewardId: RewardItem['id']) => void;
  onClaimAllAffordable: () => void;
  onSelectJournalSkin: (skin: JournalSkinId) => void;
  onToggleVoiceGuide: () => void;
}

export const HeartSanctuary: React.FC<HeartSanctuaryProps> = ({
  hearts,
  rewards,
  activeJournalSkin,
  voiceGuideEnabled,
  onClaimReward,
  onClaimAllAffordable,
  onSelectJournalSkin,
  onToggleVoiceGuide,
}) => {
  const [viewFilter, setViewFilter] = useState<'all' | 'available'>('all');

  const visibleRewards =
    viewFilter === 'available'
      ? rewards.filter((r) => !r.claimed && hearts >= r.cost)
      : rewards;

  const affordableCount = rewards.filter((r) => !r.claimed && hearts >= r.cost).length;
  const skinUnlocked = rewards.find((r) => r.id === 'journal-skin')?.claimed ?? false;
  const voiceUnlocked = rewards.find((r) => r.id === 'breath-voice')?.claimed ?? false;
  const impactCount = rewards.filter((r) => r.category === 'impact' && r.claimed).length;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Sanctuary Balance Banner */}
      <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-white/75 bg-white/55 p-6 shadow-sm backdrop-blur-md sm:flex-row sm:p-8">
        <div className="flex items-center gap-5">
          <LayeredHeartGraphic className="h-24 w-24 shrink-0" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#58745D]">
              Heart Sanctuary
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold text-[#23334B] tabular-nums sm:text-4xl">
              {hearts} Hearts Collected
            </h1>
            <p className="mt-1 text-sm text-[#47586B]">
              Redeem your mindfulness hearts for cozy journal themes, voice breath guidance, or
              community impact.
            </p>
          </div>
        </div>

        {affordableCount > 0 && (
          <button
            type="button"
            onClick={() => {
              playMindfulChime(659);
              onClaimAllAffordable();
            }}
            className="btn-piece-primary min-h-[48px] shrink-0 rounded-full px-7 py-3 text-sm font-semibold cursor-pointer"
          >
            Claim All ({affordableCount})
          </button>
        )}
      </div>

      {/* Filter & Rewards Grid */}
      <div className="rounded-3xl border border-white/75 bg-white/55 p-6 shadow-sm backdrop-blur-md sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-[#23334B]">
            {viewFilter === 'all' ? 'Unlockable Rewards' : 'Available Rewards'}
          </h2>

          <div className="inline-flex rounded-full border border-white/80 bg-white/75 p-1">
            <button
              type="button"
              onClick={() => setViewFilter('all')}
              className={`min-h-[36px] rounded-full px-4 text-xs font-semibold transition cursor-pointer ${
                viewFilter === 'all' ? 'btn-piece-primary' : 'text-[#47586B]'
              }`}
            >
              All Rewards
            </button>
            <button
              type="button"
              onClick={() => setViewFilter('available')}
              className={`min-h-[36px] rounded-full px-4 text-xs font-semibold transition cursor-pointer ${
                viewFilter === 'available' ? 'btn-piece-primary' : 'text-[#47586B]'
              }`}
            >
              Available ({affordableCount})
            </button>
          </div>
        </div>

        {visibleRewards.length === 0 ? (
          <div className="rounded-2xl bg-white/85 p-8 text-center">
            <p className="font-display text-lg font-medium text-[#23334B]">
              Keep gathering hearts!
            </p>
            <p className="mt-1 text-sm text-[#64748B]">
              Complete a Daily Check-In (+10 Hearts) or Color Hunt item (+5 Hearts) to unlock your
              next reward.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {visibleRewards.map((reward) => {
              const canAfford = hearts >= reward.cost;
              return (
                <div
                  key={reward.id}
                  className={`flex flex-col justify-between rounded-2xl border p-5 shadow-[0_6px_18px_rgba(39,58,84,0.06)] transition ${
                    reward.claimed
                      ? 'border-[#7D9D82]/45 bg-[#EEF4EE]/92'
                      : 'border-white/90 bg-white/92'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-lg font-semibold text-[#23334B]">
                        {reward.title}
                      </h3>
                      <span className="text-sm font-semibold text-[#8F6522] tabular-nums whitespace-nowrap">
                        {reward.cost} Hearts
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[#56677B]">{reward.subtitle}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3">
                    {reward.claimed ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F4E37]">
                        <Check className="h-4 w-4" />
                        Claimed &amp; Active
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-[#64748B] tabular-nums">
                        {canAfford
                          ? 'Ready to unlock'
                          : `Need ${reward.cost - hearts} more hearts`}
                      </span>
                    )}

                    {!reward.claimed && (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => {
                          playMindfulChime(659);
                          onClaimReward(reward.id);
                        }}
                        className="btn-piece-primary min-h-[40px] rounded-full px-5 text-xs font-semibold disabled:cursor-not-allowed disabled:bg-slate-200/80 disabled:text-slate-500 cursor-pointer"
                      >
                        Claim
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Active Unlocked Perks Controls */}
      {(skinUnlocked || voiceUnlocked || impactCount > 0) && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {skinUnlocked && (
            <div className="rounded-3xl border border-white/80 bg-white/85 p-6 shadow-sm backdrop-blur-md">
              <div className="flex items-center gap-2 text-[#23334B]">
                <Palette className="h-5 w-5 text-[#DFAD56]" />
                <h3 className="font-display text-lg font-semibold">Active Journal Skin</h3>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {(Object.keys(JOURNAL_SKIN_STYLES) as JournalSkinId[]).map((skinKey) => (
                  <button
                    key={skinKey}
                    type="button"
                    onClick={() => onSelectJournalSkin(skinKey)}
                    className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition cursor-pointer ${
                      activeJournalSkin === skinKey
                        ? 'bg-[#23334B] text-white'
                        : 'border border-slate-200 bg-white text-[#23334B] hover:bg-slate-50'
                    }`}
                  >
                    {JOURNAL_SKIN_STYLES[skinKey].name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {voiceUnlocked && (
            <div className="rounded-3xl border border-white/80 bg-white/85 p-6 shadow-sm backdrop-blur-md">
              <div className="flex items-center gap-2 text-[#23334B]">
                <Volume2 className="h-5 w-5 text-[#7D9D82]" />
                <h3 className="font-display text-lg font-semibold">Breath Guide Voice</h3>
              </div>
              <p className="mt-1 text-xs text-[#64748B]">
                Spoken inhale/exhale pacing is unlocked for your 30-second grounding focus.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onToggleVoiceGuide}
                  className="min-h-[38px] rounded-full bg-[#23334B] px-4 text-xs font-semibold text-white cursor-pointer"
                >
                  Voice Guide: {voiceGuideEnabled ? 'Enabled' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    speakBreathCue('Breathe in gently for four counts, and exhale softness.')
                  }
                  className="min-h-[38px] rounded-full border border-slate-200 bg-white px-4 text-xs font-semibold text-[#23334B] hover:bg-slate-50 cursor-pointer"
                >
                  Preview Voice
                </button>
              </div>
            </div>
          )}

          {impactCount > 0 && (
            <div className="rounded-3xl border border-[#7D9D82]/35 bg-[#EEF4EE]/90 p-6 shadow-sm md:col-span-2">
              <div className="flex items-center gap-3">
                <TreePine className="h-6 w-6 text-[#3B6649]" />
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#1F3527]">
                    Sanctuary Community Impact · {impactCount} Contribution
                    {impactCount > 1 ? 's' : ''}
                  </h3>
                  <p className="text-sm text-[#3B6649]">
                    Thank you for turning daily gratitude into real-world kindness.
                  </p>
                </div>
                <Sparkles className="ml-auto h-5 w-5 text-[#DFAD56]" />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
