export type TimerMode = 'work' | 'shortBreak' | 'longBreak';

export type TimerStatus = 'idle' | 'running' | 'paused';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  pomsSpent: number;
  createdAt: string;
}

export interface AppSettings {
  workDuration: number; // in minutes
  shortBreakDuration: number; // in minutes
  longBreakDuration: number; // in minutes
  dailyGoal: number; // number of tomatoes
  soundVolume: number; // 0 to 1
  ambientVolume: number; // 0 to 1
  selectedAmbient: AmbientSoundType;
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
}

export type AmbientSoundType = 'none' | 'rain' | 'campfire' | 'forest' | 'lofi-hum';
