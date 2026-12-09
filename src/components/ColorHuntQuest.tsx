import React from 'react';
import { Camera, Check, Plus, Sparkles } from 'lucide-react';
import type { ColorQuestItem } from '../types';
import { playMindfulChime } from '../utils/breathAudio';

interface ColorHuntQuestProps {
  quests: ColorQuestItem[];
  onIncrementColor: (colorId: string) => void;
  onToggleColorCheck: (colorId: string) => void;
  onLaunchColorCapture: (colorName: string) => void;
}

export const ColorHuntQuest: React.FC<ColorHuntQuestProps> = ({
  quests,
  onIncrementColor,
  onToggleColorCheck,
  onLaunchColorCapture,
}) => {
  const totalFound = quests.reduce((sum, q) => sum + q.foundCount, 0);
  const totalTarget = quests.reduce((sum, q) => sum + q.targetCount, 0);
  const progressPct = Math.min(100, Math.round((totalFound / Math.max(1, totalTarget)) * 100));

  const nextUnfinished = quests.find((q) => q.foundCount < q.targetCount) ?? quests[0];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header & Rainbow Progress Bar */}
      <div className="rounded-3xl border border-white/75 bg-white/55 p-6 shadow-sm backdrop-blur-md sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#58745D]">
              Weekly Quests
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-[#23334B] sm:text-3xl">
              7-Day Color Hunt Quest
            </h1>
            <p className="mt-1 text-sm text-[#47586B]">
              Current progress and items to find · Earn +5 Hearts whenever you complete a color
              set.
            </p>
          </div>

          <div className="text-right">
            <div className="font-display text-3xl font-semibold text-[#23334B] tabular-nums">
              {totalFound} / {totalTarget}
            </div>
            <p className="text-xs font-medium text-[#56677B]">items spotted</p>
          </div>
        </div>

        {/* Rainbow Gradient Progress Track */}
        <div className="mt-6">
          <div className="h-4 w-full overflow-hidden rounded-full border border-white/80 bg-white/70 p-0.5 shadow-inner">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progressPct}%`,
                background:
                  'linear-gradient(90deg, #E55C55 0%, #F09349 18%, #F5D357 35%, #87C67A 53%, #6CA3D5 70%, #7D7DC4 85%, #A67CC8 100%)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Color Check-List Grid */}
      <div className="rounded-3xl border border-white/75 bg-white/55 p-6 shadow-sm backdrop-blur-md sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-[#23334B]">Check-List</h2>
          <button
            type="button"
            onClick={() => onLaunchColorCapture(nextUnfinished.colorName)}
            className="btn-piece-primary inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            Let&apos;s Go! Capture {nextUnfinished.colorName}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {quests.map((item) => {
            const complete = item.foundCount >= item.targetCount || item.checked;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white/90 bg-white/92 p-4 shadow-[0_6px_18px_rgba(39,58,84,0.06)] transition hover:bg-white"
              >
                <div className="flex items-start gap-3.5">
                  <button
                    type="button"
                    aria-label={`Mark ${item.colorName} quest item complete`}
                    onClick={() => {
                      playMindfulChime(528);
                      onToggleColorCheck(item.id);
                    }}
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 transition cursor-pointer ${
                      complete
                        ? 'border-[#23334B] bg-[#23334B] text-white'
                        : 'border-slate-300 bg-white hover:border-slate-400'
                    }`}
                  >
                    {complete && <Check className="h-4 w-4" />}
                  </button>

                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-block h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: item.hex }}
                      />
                      <span
                        className={`font-display text-base font-semibold ${
                          complete ? 'line-through text-slate-400' : 'text-[#23334B]'
                        }`}
                      >
                        {item.colorName}
                      </span>
                      <span className="text-xs font-semibold text-[#64748B] tabular-nums">
                        {item.foundCount}/{item.targetCount}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#64748B]">{item.promptHint}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      playMindfulChime(494);
                      onIncrementColor(item.id);
                    }}
                    disabled={item.foundCount >= item.targetCount}
                    title="Log 1 spotted item"
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-[#23334B] hover:bg-slate-100 disabled:opacity-45 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />1
                  </button>
                  <button
                    type="button"
                    onClick={() => onLaunchColorCapture(item.colorName)}
                    title={`Capture ${item.colorName} piece`}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#23334B]/90 text-white hover:bg-[#23334B] cursor-pointer"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
