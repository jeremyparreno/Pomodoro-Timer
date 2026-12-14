import React, { useEffect, useState, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Sparkle, 
  Coffee, 
  Hourglass, 
  Leaf,
  Volume2,
  VolumeX,
  FastForward
} from 'lucide-react';
import { TimerMode, TimerStatus, AppSettings, Task } from '../types';
import { playClick, playTick, playCompletion } from '../lib/audio';

interface TomatoTimerProps {
  settings: AppSettings;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  activeTaskId: string | null;
  pomsCompletedToday: number;
  setPomsCompletedToday: React.Dispatch<React.SetStateAction<number>>;
  
  // Timer shared state
  mode: TimerMode;
  setMode: (mode: TimerMode) => void;
  timeLeft: number;
  setTimeLeft: React.Dispatch<React.SetStateAction<number>>;
  status: TimerStatus;
  setStatus: (status: TimerStatus) => void;
}

export default function TomatoTimer({
  settings,
  tasks,
  setTasks,
  activeTaskId,
  pomsCompletedToday,
  setPomsCompletedToday,
  mode,
  setMode,
  timeLeft,
  setTimeLeft,
  status,
  setStatus,
}: TomatoTimerProps) {
  const [shouldPlayTicks, setShouldPlayTicks] = useState(false);
  const timerRef = useRef<any>(null);

  // Calculate total seconds for the current mode
  const getModeDurationSeconds = (m: TimerMode) => {
    if (m === 'work') return settings.workDuration * 60;
    if (m === 'shortBreak') return settings.shortBreakDuration * 60;
    return settings.longBreakDuration * 60;
  };

  const totalSeconds = getModeDurationSeconds(mode);

  // Sync timer when settings or mode change
  useEffect(() => {
    if (status === 'idle') {
      setTimeLeft(getModeDurationSeconds(mode));
    }
  }, [settings.workDuration, settings.shortBreakDuration, settings.longBreakDuration, mode]);

  // Main countdown ticking logic
  useEffect(() => {
    if (status === 'running') {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerCompletion();
            return 0;
          }
          if (shouldPlayTicks) {
            playTick();
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [status, shouldPlayTicks, mode, activeTaskId]);

  const handleTimerCompletion = () => {
    // Stop timer
    setStatus('idle');
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Play sweet zen bowl/whistle chime
    playCompletion(mode);

    if (mode === 'work') {
      // 1. Increment general completed count
      setPomsCompletedToday((prev) => prev + 1);

      // 2. Add Pomodoro to the currently active task if there is one
      if (activeTaskId) {
        setTasks((prev) =>
          prev.map((t) => {
            if (t.id === activeTaskId) {
              return { ...t, pomsSpent: t.pomsSpent + 1 };
            }
            return t;
          })
        );
      }

      // 3. Determine next mode (Short Break or Long Break)
      // Every 4th work session triggers a long break, otherwise short break
      const isFourth = (pomsCompletedToday + 1) % 4 === 0;
      const nextMode = isFourth ? 'longBreak' : 'shortBreak';
      setMode(nextMode);
      setTimeLeft(getModeDurationSeconds(nextMode));

      // 4. Auto-start break if configured
      if (settings.autoStartBreaks) {
        setTimeout(() => setStatus('running'), 1000);
      }

    } else {
      // Finished a break, transition back to work
      setMode('work');
      setTimeLeft(getModeDurationSeconds('work'));

      // Auto-start pomodoro if configured
      if (settings.autoStartPomodoros) {
        setTimeout(() => setStatus('running'), 1000);
      }
    }
  };

  const handleStartPause = () => {
    playClick();
    if (status === 'running') {
      setStatus('paused');
    } else {
      // Trigger user gesture required by AudioContext to play ambiance
      setStatus('running');
    }
  };

  const handleReset = () => {
    playClick();
    setStatus('idle');
    setTimeLeft(getModeDurationSeconds(mode));
  };

  const handleSkip = () => {
    playClick();
    if (confirm(`Skip the current ${mode === 'work' ? 'work session' : 'break'}?`)) {
      handleTimerCompletion();
    }
  };

  const selectMode = (newMode: TimerMode) => {
    if (newMode !== mode) {
      playClick();
      setStatus('idle');
      setMode(newMode);
      setTimeLeft(getModeDurationSeconds(newMode));
    }
  };

  // Time formatter
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Progress calculations
  const progressRatio = totalSeconds > 0 ? timeLeft / totalSeconds : 0;
  const strokeDashoffset = progressRatio * 283; // 2 * PI * r (r=45)

  // Color theme variables based on current mode
  const modeStyles = {
    work: {
      colorClass: 'text-tomato',
      bgClass: 'bg-tomato',
      bgLightClass: 'bg-tomato-light',
      borderColorClass: 'border-tomato',
      accentColor: '#e2583e',
      trailColor: '#faecea',
      title: 'Deep Focus',
    },
    shortBreak: {
      colorClass: 'text-vine',
      bgClass: 'bg-vine',
      bgLightClass: 'bg-vine-light',
      borderColorClass: 'border-vine',
      accentColor: '#7fa18d',
      trailColor: '#edf3f0',
      title: 'Short Breath',
    },
    longBreak: {
      colorClass: 'text-earth',
      bgClass: 'bg-earth',
      bgLightClass: 'bg-creampuff-dark',
      borderColorClass: 'border-earth',
      accentColor: '#3a2a24',
      trailColor: '#f6efe2',
      title: 'Restful Oasis',
    }
  }[mode];

  return (
    <div className="flex flex-col items-center justify-center space-y-8 w-full">
      {/* Mode Buttons Row */}
      <div className="flex bg-creampuff-dark/40 p-1.5 rounded-2xl border border-earth-light/10 w-full max-w-sm">
        {(['work', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => (
          <button
            key={m}
            id={`btn-mode-${m}`}
            onClick={() => selectMode(m)}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all duration-300 cursor-pointer ${
              mode === m
                ? 'bg-earth text-creampuff shadow-md'
                : 'text-earth-muted hover:text-earth hover:bg-earth-light/5'
            }`}
          >
            {m === 'work' && 'Focus'}
            {m === 'shortBreak' && 'Short Break'}
            {m === 'longBreak' && 'Long Break'}
          </button>
        ))}
      </div>

      {/* Organic Tomato Container with stem and massive countdown typography */}
      <div className="relative flex items-center justify-center select-none group py-4">
        
        {/* Organic Tomato Container */}
        <div 
          className={`relative w-[310px] h-[280px] sm:w-[380px] sm:h-[340px] rounded-[45%_55%_50%_50%/50%_50%_45%_55%] flex flex-col items-center justify-center shadow-[0_20px_50px_rgba(225,82,61,0.25)] transition-all duration-700 ${
            status === 'running' ? 'scale-[1.02] shadow-[0_25px_60px_rgba(225,82,61,0.35)]' : 'hover:scale-[1.01]'
          }`}
          style={{ 
            backgroundColor: modeStyles.accentColor,
            boxShadow: status === 'running' ? `0 25px 60px ${modeStyles.accentColor}55` : `0 20px 50px ${modeStyles.accentColor}35`
          }}
        >
          {/* Subtle glowing ring indicating progress around the organic shape */}
          <svg className="absolute inset-[-6px] w-[calc(100%+12px)] h-[calc(100%+12px)] -rotate-90 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            <rect
              x="1"
              y="1"
              width="98"
              height="98"
              rx="48"
              ry="45"
              fill="transparent"
              stroke={modeStyles.trailColor}
              strokeWidth="1.5"
              className="opacity-20"
            />
            <rect
              x="1"
              y="1"
              width="98"
              height="98"
              rx="48"
              ry="45"
              fill="transparent"
              stroke="white"
              strokeWidth="2.5"
              strokeDasharray="300"
              strokeDashoffset={300 - (300 * progressRatio)}
              strokeLinecap="round"
              className="transition-all duration-300 ease-linear opacity-80"
            />
          </svg>

          {/* The Stem/Leaves on top of the tomato container */}
          <div className="absolute -top-7 sm:-top-8">
            <div className="flex gap-[-4px]">
              <div className="w-10 h-5 sm:w-12 sm:h-6 bg-[#8E9775] rounded-[20%_80%_20%_80%] rotate-[-20deg] shadow-inner"></div>
              <div className="w-3 h-6 sm:w-4 sm:h-8 bg-[#7A8562] rounded-full -translate-x-3 sm:-translate-x-4 -translate-y-1.5 sm:-translate-y-2"></div>
              <div className="w-10 h-5 sm:w-12 sm:h-6 bg-[#8E9775] rounded-[80%_20%_80%_20%] rotate-[20deg] -translate-x-6 sm:-translate-x-8 shadow-inner"></div>
            </div>
          </div>

          {/* Highlight (top-left) to give claymation 3D effect */}
          <div className="absolute top-8 left-8 w-1/4 h-1/4 bg-white/20 rounded-full blur-[2px] pointer-events-none rotate-12" />

          {/* Large Bold Countdown Typography */}
          <h1 className="text-[75px] sm:text-[95px] font-black text-white leading-none tracking-tighter drop-shadow-md font-sans select-none">
            {formatTime(timeLeft)}
          </h1>

          {/* Mode description text inside tomato */}
          <p className="text-white/85 text-xs sm:text-sm font-extrabold uppercase tracking-[0.25em] mt-2 flex items-center gap-1.5 drop-shadow-sm">
            {mode === 'work' ? (
              <Hourglass className="w-3.5 h-3.5 text-white animate-spin-slow" />
            ) : (
              <Coffee className="w-3.5 h-3.5 text-white" />
            )}
            {modeStyles.title}
          </p>

          <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider mt-1">
            {status === 'running' ? 'Focusing...' : status === 'paused' ? 'Paused' : 'Ready'}
          </p>
        </div>
      </div>

      {/* Button controls underneath tomato */}
      <div className="flex items-center gap-4 w-full justify-center">
        {/* Soft Wood Tick Sound toggle */}
        <button
          id="btn-toggle-ticking"
          onClick={() => { playClick(); setShouldPlayTicks(!shouldPlayTicks); }}
          className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
            shouldPlayTicks 
              ? 'bg-earth border-earth text-creampuff shadow-sm' 
              : 'bg-creampuff-dark/15 border-earth-light/10 text-earth-muted hover:text-earth'
          }`}
          title={shouldPlayTicks ? 'Mute ticking' : 'Enable ticking'}
        >
          {shouldPlayTicks ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>

        {/* Primary Play/Pause Button (Tactile Squishy Feel) */}
        <button
          id="btn-play-pause"
          onClick={handleStartPause}
          className="h-14 px-8 rounded-2xl font-black text-sm tracking-wide flex items-center justify-center gap-2.5 shadow-lg bg-[#453C38] text-white hover:bg-[#584D48] transition-all duration-200 hover:scale-[1.04] active:scale-[0.96] cursor-pointer"
        >
          {status === 'running' ? (
            <>
              <Pause className="w-5 h-5 fill-white" />
              <span>PAUSE</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-white" />
              <span>START FOCUS</span>
            </>
          )}
        </button>

        {/* Reset Button */}
        <button
          id="btn-reset-timer"
          onClick={handleReset}
          disabled={status === 'idle'}
          className="p-3.5 bg-creampuff-dark/15 border border-earth-light/10 hover:border-earth hover:text-tomato rounded-2xl transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          title="Reset timer"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        {/* Skip Session Button */}
        <button
          id="btn-skip-session"
          onClick={handleSkip}
          className="p-3.5 bg-creampuff-dark/15 border border-earth-light/10 hover:border-earth hover:text-vine-dark rounded-2xl transition-all cursor-pointer"
          title="Skip session"
        >
          <FastForward className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
