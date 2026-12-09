import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Mic,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MOOD_OPTIONS } from '../data/seedData';
import type { BuiltInSceneId, CheckInDraft, MoodLevel } from '../types';
import { playMindfulChime, speakBreathCue, stopBreathCue } from '../utils/breathAudio';
import { captureVideoFrameToDataUrl, resizeImageFileToDataUrl } from '../utils/storage';
import {
  BrandHeartLogo,
  LayeredHeartGraphic,
  MandalaLotusGraphic,
  SceneArtwork,
} from './WatercolorArtwork';

interface CheckInFlowProps {
  streakDays: number;
  totalHearts: number;
  alreadyCheckedInToday: boolean;
  voiceRewardUnlocked: boolean;
  voiceGuideEnabled: boolean;
  onToggleVoiceGuide: () => void;
  initialColorFocus?: string | null;
  onClearColorFocus?: () => void;
  onCompleteCheckIn: (draft: CheckInDraft) => { heartsEarned: number; newTotal: number; newStreak: number };
  onNavigateToGallery: () => void;
  onNavigateToSanctuary: () => void;
}

type StepNumber = 1 | 2 | 3 | 4 | 5 | 6;

const QUICK_SCENES: { id: BuiltInSceneId; label: string }[] = [
  { id: 'sunrise', label: 'Warm Dawn' },
  { id: 'forest', label: 'Forest Light' },
  { id: 'tea', label: 'Quiet Tea' },
  { id: 'lantern', label: 'Evening Glow' },
];

const MOOD_FACE_PALETTE: Record<
  MoodLevel,
  { fill: string; stroke: string; mouthFill?: string }
> = {
  heavy: { fill: '#9BA4B0', stroke: '#455160' },
  low: { fill: '#B6BEC6', stroke: '#4D5966' },
  neutral: { fill: '#DFDAD0', stroke: '#4C5157' },
  calm: { fill: '#F3CA9D', stroke: '#5B4938' },
  joyful: { fill: '#F4AD5E', stroke: '#5A3E24', mouthFill: '#A94E3B' },
};

const MoodFaceSvg: React.FC<{ level: MoodLevel; selected: boolean }> = ({ level, selected }) => {
  const { fill, stroke, mouthFill } = MOOD_FACE_PALETTE[level];

  return (
    <svg
      viewBox="0 0 48 48"
      className={`h-10 w-10 transition-transform ${selected ? 'scale-105' : ''}`}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="20" fill={fill} stroke={stroke} strokeWidth="2.1" />
      <circle cx="17.5" cy="19.5" r="2" fill={stroke} />
      <circle cx="30.5" cy="19.5" r="2" fill={stroke} />
      {level === 'heavy' && (
        <path
          d="M16 32 Q24 25 32 32"
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
      {level === 'low' && (
        <path
          d="M17 30.5 Q24 27.5 31 30.5"
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
      {level === 'neutral' && (
        <line x1="17" y1="29.5" x2="31" y2="29.5" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
      )}
      {level === 'calm' && (
        <path
          d="M17 28.5 Q24 33.5 31 28.5"
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}
      {level === 'joyful' && (
        <path
          d="M15.5 27.5 Q24 36.5 32.5 27.5 Z"
          fill={mouthFill ?? '#A94E3B'}
          stroke={stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const CheckInFlow: React.FC<CheckInFlowProps> = ({
  streakDays,
  totalHearts,
  alreadyCheckedInToday,
  voiceRewardUnlocked,
  voiceGuideEnabled,
  onToggleVoiceGuide,
  initialColorFocus,
  onClearColorFocus,
  onCompleteCheckIn,
  onNavigateToGallery,
  onNavigateToSanctuary,
}) => {
  const [step, setStep] = useState<StepNumber>(initialColorFocus ? 4 : 1);
  const [draft, setDraft] = useState<CheckInDraft>({
    mood: 'calm',
    feelingNote: '',
    audioDurationSec: 0,
    reflectionNote: '',
    targetColorId: initialColorFocus ?? undefined,
  });

  // Step 2: 30-second Grounding Timer
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [timerRunning, setTimerRunning] = useState(false);

  // Step 4: Camera & Breath state
  const [breathCount, setBreathCount] = useState(0);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Step 5: Audio Reflection state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [waveformBars, setWaveformBars] = useState<number[]>(
    () => Array.from({ length: 18 }, (_, i) => 22 + ((i * 19) % 34)),
  );
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const recordTimerRef = useRef<number | null>(null);

  // Step 6: Celebration result
  const [rewardResult, setRewardResult] = useState<{
    heartsEarned: number;
    newTotal: number;
    newStreak: number;
  } | null>(null);

  const selectedMoodObj =
    MOOD_OPTIONS.find((m) => m.id === draft.mood) ?? MOOD_OPTIONS[3];

  useEffect(() => {
    if (initialColorFocus) {
      setDraft((prev) => ({ ...prev, targetColorId: initialColorFocus }));
      setStep(4);
    }
  }, [initialColorFocus]);

  // Grounding countdown timer
  useEffect(() => {
    if (!timerRunning || step !== 2) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playMindfulChime(528);
          if (voiceRewardUnlocked && voiceGuideEnabled) {
            speakBreathCue('Grounding complete. Carry this calm into your moment.');
          }
          return 0;
        }
        if (voiceRewardUnlocked && voiceGuideEnabled) {
          if (prev === 24) speakBreathCue('Breathe in gently.');
          if (prev === 18) speakBreathCue('Softly exhale.');
          if (prev === 12) speakBreathCue('Inhale stillness.');
          if (prev === 6) speakBreathCue('Exhale tension.');
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, step, voiceRewardUnlocked, voiceGuideEnabled]);

  // Stop voice cues when leaving step 2
  useEffect(() => {
    if (step !== 2) {
      setTimerRunning(false);
      stopBreathCue();
    }
  }, [step]);

  // Camera lifecycle on Step 4
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    stopCamera();
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Live camera preview is unavailable here. Upload a photo or choose a scene below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError('Camera access was not granted. You can upload any photo or pick a calm scene.');
    }
  };

  useEffect(() => {
    if (step === 4 && !draft.capturedImageDataUrl && !draft.capturedSceneId) {
      startCamera(facingMode);
    } else if (step !== 4) {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraActive]);

  // Cleanup audio recording resources
  const stopAudioCaptureCleanup = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopAudioCaptureCleanup();
      stopCamera();
      stopBreathCue();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleStartTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(30);
    }
    const next = !timerRunning;
    setTimerRunning(next);
    if (next) {
      playMindfulChime(432);
      if (voiceRewardUnlocked && voiceGuideEnabled) {
        speakBreathCue('Take a slow breath in.');
      }
    } else {
      stopBreathCue();
    }
  };

  const handleCaptureCameraFrame = () => {
    if (!videoRef.current) return;
    const url = captureVideoFrameToDataUrl(videoRef.current);
    if (url) {
      playMindfulChime(587);
      setDraft((prev) => ({
        ...prev,
        capturedImageDataUrl: url,
        capturedSceneId: undefined,
      }));
      stopCamera();
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      playMindfulChime(587);
      setDraft((prev) => ({
        ...prev,
        capturedImageDataUrl: dataUrl,
        capturedSceneId: undefined,
      }));
      stopCamera();
    } catch {
      setCameraError('Could not process that image file. Please try another photo.');
    }
  };

  const handleToggleRecordAudio = async () => {
    setMicError(null);
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      stopAudioCaptureCleanup();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Microphone is not supported in this browser. Write your gratitude reflection below instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const buffer = new Uint8Array(analyser.frequencyBinCount);

        const updateBars = () => {
          analyser.getByteFrequencyData(buffer);
          const nextBars = Array.from({ length: 18 }, (_, i) => {
            const val = buffer[i % buffer.length] ?? 0;
            return Math.max(14, Math.min(96, Math.round((val / 255) * 90) + 14));
          });
          setWaveformBars(nextBars);
          animFrameRef.current = requestAnimationFrame(updateBars);
        };
        updateBars();
      }

      setRecordSeconds(0);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          setDraft((prev) => ({
            ...prev,
            audioDataUrl: String(reader.result),
            audioDurationSec: Math.max(1, recordSeconds),
          }));
        };
        reader.readAsDataURL(blob);
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setMicError('Microphone permission was declined. You can type your gratitude reflection below.');
    }
  };

  const handleFinishFlow = () => {
    playMindfulChime(659);
    const result = onCompleteCheckIn({
      ...draft,
      audioDurationSec: recordSeconds || draft.audioDurationSec,
    });
    setRewardResult(result);
    if (onClearColorFocus) onClearColorFocus();
    setStep(6);
  };

  const handleResetNewPiece = () => {
    setDraft({
      mood: 'calm',
      feelingNote: '',
      audioDurationSec: 0,
      reflectionNote: '',
    });
    setSecondsLeft(30);
    setBreathCount(0);
    setRecordSeconds(0);
    setRewardResult(null);
    setStep(1);
  };

  const formatMMSS = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const stepLabels = ['Mood', 'Ground', 'Prompt', 'Capture', 'Reflect', 'Reward'];

  return (
    <div className="mx-auto max-w-4xl">
      {/* Calm Step Indicator */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/75 bg-white/60 px-5 py-3.5 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-3">
          <BrandHeartLogo className="h-8 w-8 shrink-0" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#56677B]">
              Daily Check-In Ritual
            </p>
            <p className="text-sm font-medium text-[#23334B]">
              Step {step} of 6 · {stepLabels[step - 1]}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5" aria-label="Check-in progress">
          {stepLabels.map((label, idx) => {
            const num = (idx + 1) as StepNumber;
            const active = num === step;
            const completed = num < step;
            return (
              <button
                key={label}
                type="button"
                disabled={num > step || step === 6}
                onClick={() => num < step && setStep(num)}
                title={label}
                className={`h-2.5 rounded-full transition-all ${
                  active
                    ? 'w-8 bg-gradient-to-r from-[#273A54] to-[#DFAD58]'
                    : completed
                      ? 'w-4 bg-[#7D947A] cursor-pointer hover:bg-[#6A8267]'
                      : 'w-2.5 bg-slate-300/80'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Main Step Card - Translucent so watercolor hills show through */}
      <div className="rounded-3xl border border-white/60 bg-white/25 p-6 shadow-[0_8px_30px_rgba(39,58,84,0.06)] backdrop-blur-[2px] sm:p-10">
        {/* STEP 1: DAILY MOOD CHECK-IN */}
        {step === 1 && (
          <div className="mx-auto max-w-xl text-center">
            {alreadyCheckedInToday && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#EEF4EE] px-4 py-3 text-left text-sm text-[#2F4E37]">
                <span>
                  Today&apos;s daily check-in is complete ({streakDays}-day streak active). You can
                  still capture another mindful piece anytime.
                </span>
                <button
                  type="button"
                  onClick={onNavigateToGallery}
                  className="font-semibold underline underline-offset-2 whitespace-nowrap"
                >
                  Open Gallery
                </button>
              </div>
            )}

            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#23334B] sm:text-4xl">
              Daily Mood Check-In
            </h1>
            <p className="mt-2 text-sm text-[#56677B] sm:text-base">
              Pause for a moment and select the expression closest to how your heart feels right now.
            </p>

            {/* 5-Face Selector */}
            <div className="mt-8 grid grid-cols-5 gap-2 sm:gap-4">
              {MOOD_OPTIONS.map((option) => {
                const selected = draft.mood === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, mood: option.id }))}
                    className={`flex min-h-[84px] flex-col items-center justify-center gap-2 rounded-2xl border p-2.5 transition-all cursor-pointer ${
                      selected
                        ? 'border-white bg-white/95 ring-2 ring-[#DFAD58]/70 shadow-[0_0_18px_rgba(223,173,88,0.45)] scale-[1.03]'
                        : 'border-white/75 bg-white/75 hover:border-white hover:bg-white/92'
                    }`}
                  >
                    <MoodFaceSvg level={option.id} selected={selected} />
                    <span
                      className={`text-xs font-semibold ${
                        selected ? 'text-[#23334B]' : 'text-[#536478]'
                      }`}
                    >
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="piece-glass-card mt-8 rounded-3xl p-5 text-left">
              <label
                htmlFor="feeling-textarea"
                className="block text-sm font-semibold text-[#23334B]"
              >
                How are you feeling?
              </label>
              <textarea
                id="feeling-textarea"
                rows={4}
                value={draft.feelingNote}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, feelingNote: e.target.value }))
                }
                placeholder="Write a few gentle words about what is on your mind today..."
                className="mt-2.5 w-full rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-3 text-sm text-[#23334B] placeholder:text-slate-400 focus:border-[#DFAD58] focus:outline-none focus:ring-2 focus:ring-[#DFAD58]/25"
              />
            </div>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  playMindfulChime(432);
                  setStep(2);
                }}
                className="btn-piece-primary min-h-[48px] min-w-[210px] rounded-full px-8 py-3 text-sm font-semibold cursor-pointer"
              >
                Submit
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: GROUNDING ACTIVITY */}
        {step === 2 && (
          <div className="mx-auto max-w-xl text-center">
            <div className="mb-2 flex items-center justify-center gap-3">
              <h2 className="font-display text-2xl font-semibold text-[#23334B] sm:text-3xl">
                30 Seconds of Mindful Focus.
              </h2>
            </div>
            <p className="mx-auto max-w-md text-sm text-[#56677B] sm:text-base">
              Breathe gently, align your thoughts, and center yourself before your task.
            </p>

            <div className="relative mx-auto my-6 flex h-52 w-52 items-center justify-center">
              <div
                className={`absolute inset-2 rounded-full bg-[#DFAD56]/15 transition-transform duration-1000 ${
                  timerRunning ? 'animate-gentle-breathe' : ''
                }`}
              />
              <MandalaLotusGraphic
                className={`h-44 w-44 transition-transform duration-1000 ${
                  timerRunning ? 'animate-gentle-breathe' : ''
                }`}
              />
            </div>

            <div className="font-display text-4xl font-semibold tracking-tight text-[#23334B] tabular-nums">
              {formatMMSS(secondsLeft)}
            </div>
            <p className="mt-1 text-xs font-medium text-[#64748B]">
              {timerRunning
                ? secondsLeft % 6 >= 3
                  ? 'Inhale slowly through your nose...'
                  : 'Exhale gently and soften your shoulders...'
                : secondsLeft === 0
                  ? 'Centered and ready.'
                  : 'Press start to begin your 30-second breath focus.'}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleToggleStartTimer}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/90 bg-white/90 px-5 py-2.5 text-sm font-semibold text-[#23334B] shadow-sm transition hover:bg-white cursor-pointer"
              >
                {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {timerRunning ? 'Pause' : secondsLeft === 0 ? 'Restart 30s' : 'Start Focus'}
              </button>

              {voiceRewardUnlocked && (
                <button
                  type="button"
                  onClick={onToggleVoiceGuide}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#7D9D82]/40 bg-[#EEF4EE]/95 px-4 py-2.5 text-sm font-medium text-[#2F4E37] cursor-pointer"
                >
                  {voiceGuideEnabled ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                  Voice Guide {voiceGuideEnabled ? 'On' : 'Off'}
                </button>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[44px] rounded-full bg-white/75 px-5 py-2.5 text-sm font-medium text-[#47586B] hover:bg-white cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="btn-piece-primary min-h-[48px] rounded-full px-8 py-3 text-sm font-semibold cursor-pointer"
              >
                Done - Continue
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: MOOD-BASED TASK PROMPT */}
        {step === 3 && (
          <div className="mx-auto max-w-xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#58745D]">
              Mood Selected · {selectedMoodObj.label}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-[#23334B] sm:text-3xl">
              Based on your mood:
            </h2>

            <div className="piece-glass-card mt-6 rounded-3xl p-6 text-left sm:p-8">
              <div className="flex flex-col items-center gap-5 sm:flex-row">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-slate-100 bg-white shadow-sm">
                  <Camera className="h-10 w-10 text-[#273A54]" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#23334B]">
                    {selectedMoodObj.taskTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#56677B]">
                    <span className="font-semibold text-[#23334B]">Task Description: </span>
                    {selectedMoodObj.taskDescription}
                  </p>
                  <p className="mt-3 text-xs font-medium text-[#8F6522]">
                    Suggested Color Hunt lens: {selectedMoodObj.suggestedTag}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[44px] rounded-full bg-white/75 px-5 py-2.5 text-sm font-medium text-[#47586B] hover:bg-white cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="btn-piece-primary min-h-[48px] rounded-full px-9 py-3 text-sm font-semibold cursor-pointer"
              >
                Start Task
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: MINDFUL CAMERA CAPTURE */}
        {step === 4 && (
          <div className="mx-auto max-w-2xl">
            <div className="text-center">
              <h2 className="font-display text-2xl font-semibold text-[#23334B] sm:text-3xl">
                Take 3 deep breaths before capturing
              </h2>
              <p className="mt-1.5 text-sm text-[#56677B]">
                {draft.targetColorId
                  ? `Color Hunt focus active — look for something with a touch of ${draft.targetColorId}.`
                  : 'Frame your surroundings calmly using the rule-of-thirds viewfinder.'}
              </p>
            </div>

            {/* Guided 3-breath interactive indicator */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playMindfulChime(432);
                  setBreathCount((c) => (c >= 3 ? 3 : c + 1));
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#7D9D82]/45 bg-[#EEF4EE] px-4 py-1.5 text-xs font-semibold text-[#2F4E37] transition hover:bg-[#E1EDE2] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {breathCount < 3
                  ? `Tap as you take deep breath (${breathCount}/3)`
                  : '3 calm breaths complete'}
              </button>
            </div>

            {/* Viewfinder or Captured Preview */}
            <div className="relative mt-5 aspect-[4/3] w-full overflow-hidden rounded-3xl border border-slate-200 bg-[#1B2738] shadow-inner">
              {draft.capturedImageDataUrl ? (
                <img
                  src={draft.capturedImageDataUrl}
                  alt="Captured mindful moment"
                  className="h-full w-full object-cover"
                />
              ) : draft.capturedSceneId ? (
                <SceneArtwork sceneId={draft.capturedSceneId} className="h-full w-full" />
              ) : cameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center text-white/90">
                  <Camera className="mb-3 h-10 w-10 text-[#DFAD56]" />
                  <p className="max-w-sm text-sm leading-relaxed text-slate-200">
                    {cameraError ??
                      'Opening camera viewfinder. You can also upload a photo or pick a calm preset below.'}
                  </p>
                </div>
              )}

              {/* 3x3 Rule of Thirds Grid + Breath Rings when viewfinder active */}
              {!draft.capturedImageDataUrl && !draft.capturedSceneId && (
                <div className="pointer-events-none absolute inset-0">
                  <div className="absolute inset-x-0 top-1/3 border-t border-white/25" />
                  <div className="absolute inset-x-0 top-2/3 border-t border-white/25" />
                  <div className="absolute inset-y-0 left-1/3 border-l border-white/25" />
                  <div className="absolute inset-y-0 left-2/3 border-l border-white/25" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-28 w-28 rounded-full border border-white/40 animate-gentle-breathe" />
                  </div>
                </div>
              )}
            </div>

            {/* Camera Controls */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
              {!draft.capturedImageDataUrl && !draft.capturedSceneId ? (
                <>
                  {cameraActive && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const next = facingMode === 'environment' ? 'user' : 'environment';
                          setFacingMode(next);
                          startCamera(next);
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/90 bg-white/90 px-4 py-2 text-sm font-medium text-[#23334B] shadow-sm hover:bg-white cursor-pointer"
                      >
                        <RefreshCw className="h-4 w-4" />
                        Flip
                      </button>

                      <button
                        type="button"
                        onClick={handleCaptureCameraFrame}
                        aria-label="Capture Piece"
                        title="Capture Piece"
                        className="shutter-piece-btn flex h-16 w-16 items-center justify-center rounded-full p-1.5 cursor-pointer"
                      >
                        <span className="flex h-full w-full items-center justify-center rounded-full border-[3px] border-white/85">
                          <Camera className="h-5 w-5 text-white" />
                        </span>
                      </button>
                    </>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/90 bg-white/90 px-5 py-2.5 text-sm font-semibold text-[#23334B] shadow-sm hover:bg-white cursor-pointer"
                  >
                    <Upload className="h-4 w-4" />
                    Upload Photo
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft((prev) => ({
                        ...prev,
                        capturedImageDataUrl: undefined,
                        capturedSceneId: undefined,
                      }));
                      startCamera(facingMode);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/90 bg-white/90 px-5 py-2.5 text-sm font-semibold text-[#23334B] shadow-sm hover:bg-white cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Retake
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(5)}
                    className="btn-piece-primary inline-flex min-h-[48px] items-center gap-2 rounded-full px-8 py-3 text-sm font-semibold cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                    Keep This Piece
                  </button>
                </>
              )}
            </div>

            {/* Quick Scene Presets (for devices without camera or fast testing) */}
            {!draft.capturedImageDataUrl && !draft.capturedSceneId && (
              <div className="mt-6 border-t border-slate-200/70 pt-5">
                <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Or select a mindful scene preset
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {QUICK_SCENES.map((scene) => (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => {
                        playMindfulChime(587);
                        stopCamera();
                        setDraft((prev) => ({
                          ...prev,
                          capturedSceneId: scene.id,
                          capturedImageDataUrl: undefined,
                        }));
                      }}
                      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition hover:border-[#DFAD56] hover:shadow-sm cursor-pointer"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <SceneArtwork sceneId={scene.id} className="h-full w-full transition duration-300 group-hover:scale-105" />
                      </div>
                      <p className="px-2.5 py-2 text-xs font-semibold text-[#23334B]">
                        {scene.label}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 5: AUDIO REFLECTION RECORDER */}
        {step === 5 && (
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-display text-2xl font-semibold text-[#23334B] sm:text-3xl">
              Record your reflection
            </h2>
            <p className="mt-1.5 text-sm text-[#56677B]">
              Speak a short voice gratitude note, type one below, or both.
            </p>

            {/* Live Waveform Box */}
            <div className="piece-glass-card mt-6 rounded-3xl p-6">
              <div className="flex h-20 items-center justify-center gap-1.5">
                {waveformBars.map((height, idx) => (
                  <div
                    key={idx}
                    style={{ height: `${height}%` }}
                    className={`w-1.5 rounded-full transition-all duration-150 ${
                      idx % 2 === 0 ? 'bg-[#273A54]' : 'bg-[#DFAD58]'
                    } ${isRecording ? 'opacity-100' : 'opacity-80'}`}
                  />
                ))}
              </div>

              <div className="mt-5 font-display text-3xl font-semibold text-[#23334B] tabular-nums">
                {formatMMSS(isRecording ? recordSeconds : draft.audioDurationSec)}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleRecordAudio}
                  className={`inline-flex min-h-[48px] items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold transition cursor-pointer ${
                    isRecording
                      ? 'bg-[#C85A53] text-white shadow-md hover:bg-[#B44A43]'
                      : 'btn-piece-primary'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="h-4 w-4 fill-current" />
                      Stop Recording
                    </>
                  ) : (
                    <>
                      <Mic className="h-4 w-4 text-white" />
                      {draft.audioDataUrl ? 'Record Again' : 'Record'}
                    </>
                  )}
                </button>
              </div>

              {micError && (
                <p className="mt-3 text-xs text-[#9F4E37]">{micError}</p>
              )}

              {draft.audioDataUrl && !isRecording && (
                <div className="mt-4">
                  <audio controls src={draft.audioDataUrl} className="mx-auto h-10 w-full max-w-xs" />
                </div>
              )}
            </div>

            <div className="piece-glass-card mt-6 rounded-3xl p-5 text-left">
              <label
                htmlFor="reflection-note"
                className="block text-sm font-semibold text-[#23334B]"
              >
                Written Gratitude Note (adds to your Daily Journal)
              </label>
              <input
                id="reflection-note"
                type="text"
                value={draft.reflectionNote}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, reflectionNote: e.target.value }))
                }
                placeholder="e.g., Warm sunlight across my desk and a peaceful breath."
                className="mt-2 w-full rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-3 text-sm text-[#23334B] placeholder:text-slate-400 focus:border-[#DFAD58] focus:outline-none focus:ring-2 focus:ring-[#DFAD58]/25"
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="min-h-[44px] rounded-full bg-white/75 px-5 py-2.5 text-sm font-medium text-[#47586B] hover:bg-white cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleFinishFlow}
                className="btn-piece-primary min-h-[48px] rounded-full px-9 py-3 text-sm font-semibold cursor-pointer"
              >
                Done &amp; Save Piece
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: STREAK BONUS & HEARTS COLLECTED */}
        {step === 6 && rewardResult && (
          <div className="mx-auto max-w-lg py-4 text-center">
            <div className="mx-auto flex justify-center">
              <LayeredHeartGraphic className="h-32 w-32" />
            </div>

            <div className="piece-glass-card mx-auto mt-4 max-w-sm rounded-3xl px-6 py-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#58745D]">
                {rewardResult.newStreak}-Day Streak Bonus
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-semibold text-[#23334B] sm:text-4xl">
                +{rewardResult.heartsEarned} Hearts Earned
              </h2>
              <p className="mt-1.5 text-base font-medium text-[#56677B] tabular-nums">
                {rewardResult.newTotal} Hearts Collected Total
              </p>
            </div>
            <p className="mx-auto mt-4 max-w-sm text-sm text-[#47586B]">
              Your captured piece and reflection are saved safely in your Daily Gratitude Gallery.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onNavigateToGallery}
                className="btn-piece-primary min-h-[48px] rounded-full px-8 py-3 text-sm font-semibold cursor-pointer"
              >
                Awesome! View Gallery
              </button>
              <button
                type="button"
                onClick={onNavigateToSanctuary}
                className="min-h-[48px] rounded-full border border-white/90 bg-white/90 px-6 py-3 text-sm font-semibold text-[#23334B] shadow-sm transition hover:bg-white cursor-pointer"
              >
                Visit Sanctuary ({totalHearts} Hearts)
              </button>
            </div>

            <button
              type="button"
              onClick={handleResetNewPiece}
              className="mt-6 text-xs font-semibold text-[#47586B] underline underline-offset-2 hover:text-[#23334B] cursor-pointer"
            >
              Take another mindful piece
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
