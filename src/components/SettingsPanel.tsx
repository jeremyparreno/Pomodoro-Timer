import React from 'react';
import { 
  Settings, 
  Clock, 
  Trophy, 
  RotateCcw,
  ToggleLeft,
  ToggleRight,
  Sparkle
} from 'lucide-react';
import { AppSettings } from '../types';
import { playClick } from '../lib/audio';

interface SettingsPanelProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  isExpanded: boolean;
  setIsExpanded: (exp: boolean) => void;
}

export default function SettingsPanel({
  settings,
  setSettings,
  isExpanded,
  setIsExpanded,
}: SettingsPanelProps) {

  const handleUpdateDuration = (field: 'workDuration' | 'shortBreakDuration' | 'longBreakDuration', value: number) => {
    playClick();
    // Clamping values reasonably
    const clamped = Math.max(1, Math.min(180, value));
    setSettings((prev) => ({
      ...prev,
      [field]: clamped,
    }));
  };

  const handleUpdateGoal = (value: number) => {
    playClick();
    const clamped = Math.max(1, Math.min(24, value));
    setSettings((prev) => ({
      ...prev,
      dailyGoal: clamped,
    }));
  };

  const handleToggle = (field: 'autoStartBreaks' | 'autoStartPomodoros') => {
    playClick();
    setSettings((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const resetToDefault = () => {
    playClick();
    setSettings((prev) => ({
      ...prev,
      workDuration: 25,
      shortBreakDuration: 5,
      longBreakDuration: 15,
      dailyGoal: 4,
      autoStartBreaks: false,
      autoStartPomodoros: false,
    }));
  };

  return (
    <div className="bg-white border-2 border-creampuff-dark rounded-3xl p-5 shadow-sm transition-all duration-300">
      <div className="flex items-center justify-between">
        <button
          id="btn-toggle-settings"
          onClick={() => { playClick(); setIsExpanded(!isExpanded); }}
          className="flex items-center gap-3 text-left text-earth font-bold hover:text-tomato transition-colors cursor-pointer"
        >
          <div className="p-2 bg-vine-light rounded-xl text-vine border border-vine-light/20">
            <Settings className="w-4 h-4" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight">Timer Settings</div>
            <div className="text-[11px] text-earth-muted font-bold">
              Adjust focus & break intervals
            </div>
          </div>
        </button>

        <button
          id="btn-settings-toggle-icon"
          onClick={() => { playClick(); setIsExpanded(!isExpanded); }}
          className="text-xs text-earth font-black hover:text-white hover:bg-earth border-2 border-creampuff-dark hover:border-earth bg-creampuff rounded-xl px-3 py-1.5 transition-all cursor-pointer uppercase tracking-wider"
        >
          {isExpanded ? 'Collapse' : 'Customize'}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-5 space-y-4 animate-fade-in">
          <hr className="border-creampuff-dark" />

          {/* Time Durations */}
          <div className="space-y-3">
            <div className="text-[10px] font-black text-vine uppercase tracking-widest flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 stroke-[2.5]" /> Intervals (Minutes)
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {/* Work Duration */}
              <div className="bg-creampuff border-2 border-creampuff-dark p-3 rounded-xl text-center space-y-1">
                <label className="block text-[10px] font-black text-tomato uppercase tracking-wider">
                  Work
                </label>
                <div className="flex items-center justify-center gap-1.5">
                  <input
                    id="input-work-duration"
                    type="number"
                    min="1"
                    max="180"
                    value={settings.workDuration}
                    onChange={(e) => handleUpdateDuration('workDuration', parseInt(e.target.value) || 25)}
                    className="w-12 text-center text-sm font-black bg-creampuff-dark/50 rounded-lg py-1 border-none focus:outline-none focus:ring-2 focus:ring-tomato text-earth"
                  />
                  <span className="text-[11px] text-earth-muted font-bold">m</span>
                </div>
              </div>

              {/* Short Break */}
              <div className="bg-creampuff border-2 border-creampuff-dark p-3 rounded-xl text-center space-y-1">
                <label className="block text-[10px] font-black text-vine uppercase tracking-wider">
                  Short Break
                </label>
                <div className="flex items-center justify-center gap-1.5">
                  <input
                    id="input-short-duration"
                    type="number"
                    min="1"
                    max="180"
                    value={settings.shortBreakDuration}
                    onChange={(e) => handleUpdateDuration('shortBreakDuration', parseInt(e.target.value) || 5)}
                    className="w-12 text-center text-sm font-black bg-creampuff-dark/50 rounded-lg py-1 border-none focus:outline-none focus:ring-2 focus:ring-vine text-earth"
                  />
                  <span className="text-[11px] text-earth-muted font-bold">m</span>
                </div>
              </div>

              {/* Long Break */}
              <div className="bg-creampuff border-2 border-creampuff-dark p-3 rounded-xl text-center space-y-1">
                <label className="block text-[10px] font-black text-earth uppercase tracking-wider">
                  Long Break
                </label>
                <div className="flex items-center justify-center gap-1.5">
                  <input
                    id="input-long-duration"
                    type="number"
                    min="1"
                    max="180"
                    value={settings.longBreakDuration}
                    onChange={(e) => handleUpdateDuration('longBreakDuration', parseInt(e.target.value) || 15)}
                    className="w-12 text-center text-sm font-black bg-creampuff-dark/50 rounded-lg py-1 border-none focus:outline-none focus:ring-2 focus:ring-earth text-earth"
                  />
                  <span className="text-[11px] text-earth-muted font-bold">m</span>
                </div>
              </div>
            </div>
          </div>

          {/* Daily Goal */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="text-[10px] font-black text-vine uppercase tracking-widest flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-500 fill-amber-500/10 stroke-[2.5]" /> Daily Tomato Goal
              </div>
              <span className="text-xs font-black text-earth bg-creampuff-dark px-2.5 py-0.5 rounded-full">{settings.dailyGoal} Tomatoes</span>
            </div>
            <div className="flex items-center gap-3">
              <input
                id="slider-daily-goal"
                type="range"
                min="1"
                max="12"
                step="1"
                value={settings.dailyGoal}
                onChange={(e) => handleUpdateGoal(parseInt(e.target.value))}
                className="flex-1 accent-tomato bg-creampuff-dark h-2 rounded-lg cursor-pointer appearance-none"
              />
            </div>
          </div>

          {/* Autoplay toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              id="btn-toggle-auto-breaks"
              onClick={() => handleToggle('autoStartBreaks')}
              className="flex items-center justify-between p-3 bg-creampuff border-2 border-creampuff-dark rounded-xl transition-all cursor-pointer text-left hover:bg-creampuff-dark/10"
            >
              <span className="text-xs font-bold text-earth-light leading-snug">
                Auto-start Breaks
              </span>
              {settings.autoStartBreaks ? (
                <ToggleRight className="w-7 h-7 text-vine fill-vine-light stroke-[1.5]" />
              ) : (
                <ToggleLeft className="w-7 h-7 text-earth-muted stroke-[1.5]" />
              )}
            </button>

            <button
              type="button"
              id="btn-toggle-auto-poms"
              onClick={() => handleToggle('autoStartPomodoros')}
              className="flex items-center justify-between p-3 bg-creampuff border-2 border-creampuff-dark rounded-xl transition-all cursor-pointer text-left hover:bg-creampuff-dark/10"
            >
              <span className="text-xs font-bold text-earth-light leading-snug">
                Auto-start Pomodoros
              </span>
              {settings.autoStartPomodoros ? (
                <ToggleRight className="w-7 h-7 text-tomato fill-tomato-light stroke-[1.5]" />
              ) : (
                <ToggleLeft className="w-7 h-7 text-earth-muted stroke-[1.5]" />
              )}
            </button>
          </div>

          {/* Reset Panel Button */}
          <div className="flex justify-end pt-1">
            <button
              type="button"
              id="btn-reset-settings"
              onClick={resetToDefault}
              className="text-[10px] font-black text-earth-muted hover:text-tomato flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-transparent hover:border-creampuff-dark transition-all cursor-pointer uppercase tracking-wider"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset to standard pomodoro (25/5/15)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
