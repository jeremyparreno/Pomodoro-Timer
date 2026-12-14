/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  HelpCircle, 
  Sparkles, 
  Info,
  Flame,
  Leaf,
  Trophy,
  Volume2
} from 'lucide-react';
import { AppSettings, Task, TimerMode, TimerStatus } from './types';
import { setSoundVolume, setAmbientVolume, startAmbient, stopAmbient } from './lib/audio';
import TomatoTimer from './components/TomatoTimer';
import TaskTracker from './components/TaskTracker';
import SoundSelector from './components/SoundSelector';
import SettingsPanel from './components/SettingsPanel';

// Default cozy tasks to plant in the garden
const DEFAULT_TASKS: Task[] = [
  {
    id: 'seed-1',
    title: 'Sip hot chamomile or barley tea 🍵',
    completed: false,
    pomsSpent: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-2',
    title: 'Water the kitchen windowsill herbs 🌱',
    completed: false,
    pomsSpent: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seed-3',
    title: 'Sketch some warm design system ideas 🎨',
    completed: true,
    pomsSpent: 1,
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_SETTINGS: AppSettings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  dailyGoal: 4,
  soundVolume: 0.5,
  ambientVolume: 0.25,
  selectedAmbient: 'none',
  autoStartBreaks: false,
  autoStartPomodoros: false,
};

export default function App() {
  // --- Persistent States ---
  const [settings, setSettings] = useState<AppSettings>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pomodoro_cozy_settings');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          // Sync sound engine globals
          setSoundVolume(parsed.soundVolume ?? 0.5);
          setAmbientVolume(parsed.ambientVolume ?? 0.25);
          return parsed;
        } catch (e) {
          return DEFAULT_SETTINGS;
        }
      }
    }
    return DEFAULT_SETTINGS;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pomodoro_cozy_tasks');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          return DEFAULT_TASKS;
        }
      }
    }
    return DEFAULT_TASKS;
  });

  const [pomsCompletedToday, setPomsCompletedToday] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const savedDate = localStorage.getItem('pomodoro_cozy_date');
      const todayStr = new Date().toDateString();
      
      // Reset daily progress if a new day has arrived!
      if (savedDate === todayStr) {
        const savedPoms = localStorage.getItem('pomodoro_cozy_poms');
        return savedPoms ? parseInt(savedPoms) || 0 : 0;
      } else {
        localStorage.setItem('pomodoro_cozy_date', todayStr);
        localStorage.setItem('pomodoro_cozy_poms', '0');
        return 0;
      }
    }
    return 0;
  });

  // --- Transient Timer States ---
  const [mode, setMode] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeft] = useState(settings.workDuration * 60);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [activeTaskId, setActiveTaskId] = useState<string | null>(() => {
    // Select first incomplete task as default active focus
    const incomplete = tasks.find((t) => !t.completed);
    return incomplete ? incomplete.id : null;
  });

  // --- UI Layout state ---
  const [isSettingsExpanded, setIsSettingsExpanded] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // --- Local Storage Sync Effects ---
  useEffect(() => {
    localStorage.setItem('pomodoro_cozy_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('pomodoro_cozy_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('pomodoro_cozy_poms', pomsCompletedToday.toString());
  }, [pomsCompletedToday]);

  // Clean up ambient audio loops when leaving or reloading
  useEffect(() => {
    return () => {
      stopAmbient();
    };
  }, []);

  return (
    <div className="min-h-screen bg-creampuff text-earth flex flex-col selection:bg-tomato-light selection:text-tomato pb-12">
      
      {/* Upper Navigation & Ambient Header */}
      <header className="w-full max-w-5xl mx-auto px-4 pt-8 pb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Custom vector branding leaf/tomato */}
          <div className="h-10 w-10 bg-tomato text-creampuff rounded-2xl flex items-center justify-center shadow-md border-b-4 border-tomato-dark">
            <span className="font-bold text-xl select-none">🍅</span>
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter text-earth leading-none">TOMATO GARDEN</h1>
            <p className="text-[10px] text-earth-muted font-black mt-1 tracking-widest uppercase">COZY LO-FI WORKSPACE</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Quick Stats pill */}
          <div className="hidden sm:flex items-center gap-2 bg-white border-2 border-creampuff-dark px-4 py-2 rounded-full text-xs font-black text-earth uppercase tracking-wider shadow-sm">
            <Trophy className="w-4 h-4 text-amber-500 fill-amber-500/10 stroke-[2.5]" />
            <span>Today: {pomsCompletedToday} / {settings.dailyGoal}</span>
          </div>

          <button
            id="btn-help-modal"
            onClick={() => setShowHelpModal(true)}
            className="p-2.5 hover:bg-white border-2 border-transparent hover:border-creampuff-dark text-earth-muted hover:text-earth rounded-2xl transition-all cursor-pointer"
            title="How to use"
          >
            <HelpCircle className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </header>

      {/* Main Container Dashboard */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-2 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Hand: Interactive Timer and Audio loops (col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border-2 border-creampuff-dark rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col items-center">
            <TomatoTimer
              settings={settings}
              tasks={tasks}
              setTasks={setTasks}
              activeTaskId={activeTaskId}
              pomsCompletedToday={pomsCompletedToday}
              setPomsCompletedToday={setPomsCompletedToday}
              mode={mode}
              setMode={setMode}
              timeLeft={timeLeft}
              setTimeLeft={setTimeLeft}
              status={status}
              setStatus={setStatus}
            />
          </div>

          {/* Soundscapes Selector panel */}
          <SoundSelector
            ambientSound={settings.selectedAmbient}
            setAmbientSound={(sound) => setSettings((prev) => ({ ...prev, selectedAmbient: sound }))}
            soundVol={settings.soundVolume}
            setSoundVol={(vol) => setSettings((prev) => ({ ...prev, soundVolume: vol }))}
            ambientVol={settings.ambientVolume}
            setAmbientVol={(vol) => setSettings((prev) => ({ ...prev, ambientVolume: vol }))}
          />

          {/* Quick Settings panel */}
          <SettingsPanel
            settings={settings}
            setSettings={setSettings}
            isExpanded={isSettingsExpanded}
            setIsExpanded={setIsSettingsExpanded}
          />
        </div>

        {/* Right Hand: Gardens, Vine growth, and Tasks list (col-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          <TaskTracker
            tasks={tasks}
            setTasks={setTasks}
            activeTaskId={activeTaskId}
            setActiveTaskId={setActiveTaskId}
            pomsCompletedToday={pomsCompletedToday}
            dailyGoal={settings.dailyGoal}
          />
        </div>
      </main>

      {/* Aesthetic Footer */}
      <footer className="w-full max-w-5xl mx-auto px-4 mt-16 pt-8 border-t-2 border-creampuff-dark text-center text-xs text-earth-muted flex flex-col sm:flex-row items-center justify-between gap-4 font-bold">
        <div className="flex items-center gap-1.5">
          <span>Made with care for peaceful productivity</span>
          <Heart className="w-4 h-4 text-tomato fill-tomato" />
        </div>
        <div className="flex items-center gap-4 uppercase tracking-wider text-[10px]">
          <span className="font-black text-earth-light">1 Pomodoro = 25 minutes focus + 5 minutes sprout break</span>
        </div>
      </footer>

      {/* Cozy Guide modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 bg-earth/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#FAF7F2] border-4 border-earth rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-earth uppercase tracking-tight flex items-center gap-2">
                <span>🍅</span> GARDEN HANDBOOK
              </h3>
              <button
                id="btn-close-help"
                onClick={() => setShowHelpModal(false)}
                className="p-1.5 hover:bg-earth-light/10 text-earth-muted hover:text-earth rounded-xl transition-colors cursor-pointer font-black text-lg"
              >
                ✕
              </button>
            </div>

            <div className="text-xs text-earth-light space-y-4 leading-relaxed font-semibold">
              <p>
                The **Tomato Garden** helps you cultivate deep concentration and balance your daily energy output:
              </p>
              
              <div className="space-y-3 pl-3.5 border-l-3 border-tomato">
                <p>
                  <strong className="text-tomato uppercase font-black tracking-wide block">1. Sow seeds:</strong>
                  Plant your daily objectives in the **My Garden Tasks** list.
                </p>
                <p>
                  <strong className="text-tomato uppercase font-black tracking-wide block">2. Nurture with focus:</strong>
                  Select a cozy soundscape (like soft rain or campfire), start the timer, and focus single-mindedly.
                </p>
                <p>
                  <strong className="text-tomato uppercase font-black tracking-wide block">3. Sprout leaves:</strong>
                  Every completed Pomodoro grows a leaf on your visual **Tomato Vine** and adds a tomato point to your active task.
                </p>
                <p>
                  <strong className="text-tomato uppercase font-black tracking-wide block">4. Bloom flowers:</strong>
                  Reach your daily target to bloom a flower! Take cozy break intervals to stretch, sip tea, and breathe.
                </p>
              </div>

              <p className="bg-white border-2 border-creampuff-dark p-3 rounded-xl text-[11px] text-earth font-bold">
                💡 **Pro Tip**: Click any planted task to mark it as your **Active Focus**. Completed pomodoros will automatically be recorded onto that task!
              </p>
            </div>

            <div className="pt-2">
              <button
                id="btn-close-help-confirm"
                onClick={() => setShowHelpModal(false)}
                className="w-full bg-[#453C38] hover:bg-[#584D48] text-creampuff font-black py-3.5 rounded-xl transition-all duration-200 cursor-pointer text-center text-xs uppercase tracking-wider shadow-md"
              >
                Start Gardening
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
