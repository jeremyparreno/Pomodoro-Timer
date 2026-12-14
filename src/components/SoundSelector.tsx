import React, { useState } from 'react';
import { 
  Volume2, 
  VolumeX, 
  CloudRain, 
  Flame, 
  Trees, 
  Music, 
  Sparkles 
} from 'lucide-react';
import { AmbientSoundType } from '../types';
import { startAmbient, setAmbientVolume, setSoundVolume, playClick } from '../lib/audio';

interface SoundSelectorProps {
  ambientSound: AmbientSoundType;
  setAmbientSound: (sound: AmbientSoundType) => void;
  soundVol: number;
  setSoundVol: (vol: number) => void;
  ambientVol: number;
  setAmbientVol: (vol: number) => void;
}

export default function SoundSelector({
  ambientSound,
  setAmbientSound,
  soundVol,
  setSoundVol,
  ambientVol,
  setAmbientVol,
}: SoundSelectorProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const ambientOptions: { type: AmbientSoundType; label: string; icon: any; color: string }[] = [
    { type: 'none', label: 'Silent', icon: VolumeX, color: 'hover:bg-earth-light/10 text-earth-muted' },
    { type: 'rain', label: 'Rain shower', icon: CloudRain, color: 'hover:bg-blue-50 text-blue-500' },
    { type: 'campfire', label: 'Woodfire', icon: Flame, color: 'hover:bg-orange-50 text-orange-500' },
    { type: 'forest', label: 'Forest wind', icon: Trees, color: 'hover:bg-emerald-50 text-emerald-600' },
    { type: 'lofi-hum', label: 'Tape hum', icon: Music, color: 'hover:bg-amber-50 text-amber-600' },
  ];

  const handleSelectAmbient = (type: AmbientSoundType) => {
    playClick();
    setAmbientSound(type);
    startAmbient(type);
  };

  const handleSoundVolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setSoundVol(vol);
    setSoundVolume(vol);
  };

  const handleAmbientVolChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setAmbientVol(vol);
    setAmbientVolume(vol);
  };

  return (
    <div className="bg-white border-2 border-creampuff-dark rounded-3xl p-5 shadow-sm transition-all duration-300">
      <div className="flex items-center justify-between">
        <button 
          id="btn-toggle-ambiance"
          onClick={() => { playClick(); setIsExpanded(!isExpanded); }}
          className="flex items-center gap-3 text-left text-earth font-bold hover:text-tomato transition-colors cursor-pointer"
        >
          <div className="p-2 bg-tomato-light rounded-xl text-tomato border border-tomato/10">
            <Sparkles className="w-4 h-4 fill-tomato/10" />
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight">Cozy Ambiance</div>
            <div className="text-[11px] text-earth-muted font-bold">
              {ambientOptions.find(o => o.type === ambientSound)?.label || 'None'} active
            </div>
          </div>
        </button>
        
        <div className="flex items-center gap-2">
          {ambientSound !== 'none' && (
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-vine opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-vine"></span>
            </span>
          )}
          <button
            id="btn-quick-mute"
            onClick={() => {
              playClick();
              if (ambientSound !== 'none') {
                handleSelectAmbient('none');
              } else {
                handleSelectAmbient('rain');
              }
            }}
            className="p-2 hover:bg-creampuff rounded-xl transition-all border-2 border-transparent hover:border-creampuff-dark cursor-pointer text-earth-muted hover:text-earth"
            title={ambientSound !== 'none' ? 'Mute' : 'Unmute'}
          >
            {ambientSound === 'none' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Sound Settings */}
      <div className={`overflow-hidden transition-all duration-300 ${isExpanded ? 'mt-5 max-h-80 opacity-100' : 'max-h-0 opacity-0'}`}>
        <hr className="border-creampuff-dark mb-4" />
        
        {/* Ambient Loops */}
        <div className="space-y-2.5">
          <div className="text-[10px] font-black text-vine uppercase tracking-widest">Select Soundscape</div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {ambientOptions.map((opt) => {
              const Icon = opt.icon;
              const isActive = ambientSound === opt.type;
              return (
                <button
                  key={opt.type}
                  id={`btn-ambient-${opt.type}`}
                  onClick={() => handleSelectAmbient(opt.type)}
                  className={`flex flex-col items-center justify-center py-3 px-1.5 rounded-xl border-2 text-center transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-earth text-creampuff border-earth shadow-md scale-[1.02]' 
                      : `bg-creampuff border-creampuff-dark text-earth ${opt.color}`
                  }`}
                >
                  <Icon className={`w-4 h-4 mb-1.5 ${isActive ? 'text-creampuff' : ''}`} />
                  <span className="text-[11px] font-bold leading-none">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Volume Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 mt-1">
          {/* Sounds Effects Volume */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-earth-muted flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5" /> Sound Alerts
              </span>
              <span className="text-xs font-black text-earth">{Math.round(soundVol * 100)}%</span>
            </div>
            <input
              id="slider-sound-volume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={soundVol}
              onChange={handleSoundVolChange}
              className="w-full accent-tomato bg-creampuff-dark h-2 rounded-lg cursor-pointer appearance-none"
            />
          </div>

          {/* Ambient Sound Volume */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-earth-muted flex items-center gap-1">
                <Music className="w-3.5 h-3.5" /> Ambient Volume
              </span>
              <span className="text-xs font-black text-earth">{Math.round(ambientVol * 100)}%</span>
            </div>
            <input
              id="slider-ambient-volume"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={ambientVol}
              onChange={handleAmbientVolChange}
              disabled={ambientSound === 'none'}
              className="w-full accent-vine bg-creampuff-dark h-2 rounded-lg cursor-pointer appearance-none disabled:opacity-40"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
