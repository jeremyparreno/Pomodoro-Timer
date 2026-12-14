import React, { useState } from 'react';
import { 
  Plus, 
  Check, 
  Trash2, 
  Leaf, 
  Flame, 
  CheckSquare, 
  Square,
  Sparkle,
  Bookmark
} from 'lucide-react';
import { Task } from '../types';
import { playClick } from '../lib/audio';

interface TaskTrackerProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  activeTaskId: string | null;
  setActiveTaskId: (id: string | null) => void;
  pomsCompletedToday: number;
  dailyGoal: number;
}

export default function TaskTracker({
  tasks,
  setTasks,
  activeTaskId,
  setActiveTaskId,
  pomsCompletedToday,
  dailyGoal,
}: TaskTrackerProps) {
  const [newTitle, setNewTitle] = useState('');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    playClick();
    const newTask: Task = {
      id: Math.random().toString(36).substring(2, 9),
      title: newTitle.trim(),
      completed: false,
      pomsSpent: 0,
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);
    if (!activeTaskId) {
      setActiveTaskId(newTask.id);
    }
    setNewTitle('');
  };

  const handleToggleComplete = (id: string) => {
    playClick();
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const updated = { ...t, completed: !t.completed };
          // If we completed the active task, deactivate it
          if (updated.completed && activeTaskId === id) {
            // Pick another incomplete task or set null
            const another = prev.find((x) => x.id !== id && !x.completed);
            setActiveTaskId(another ? another.id : null);
          }
          return updated;
        }
        return t;
      })
    );
  };

  const handleDeleteTask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    playClick();
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (activeTaskId === id) {
      setActiveTaskId(null);
    }
  };

  const handleSelectActiveTask = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task && !task.completed) {
      playClick();
      setActiveTaskId(id);
    }
  };

  const activeTask = tasks.find((t) => t.id === activeTaskId && !t.completed);

  // Generate SVG vine points depending on completed Pomodoros
  // Each completed Pomodoro adds a leaf in an alternate direction
  const maxLeaves = Math.max(dailyGoal, 8);
  const vineLeaves = Array.from({ length: Math.max(pomsCompletedToday, 1) }, (_, i) => {
    const isSproutOnly = pomsCompletedToday === 0;
    const side = i % 2 === 0 ? 'left' : 'right';
    // Positions along a stylized winding path
    const yPos = 130 - (i * 18);
    const xPos = 40 + Math.sin(i * 1.2) * 8;
    return {
      index: i,
      side,
      x: xPos,
      y: yPos,
      isRealLeaf: !isSproutOnly,
    };
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Left Column: Task Creator and List (Spans 2 cols on desktop) */}
      <div className="md:col-span-2 space-y-5">
        {/* Active Task Hero Card */}
        <div className="bg-white border-2 border-creampuff-dark rounded-3xl p-5 flex items-center justify-between shadow-sm transition-all duration-300">
          <div className="space-y-1">
            <div className="text-[10px] font-black text-tomato uppercase tracking-widest flex items-center gap-1.5">
              <Bookmark className="w-3.5 h-3.5 fill-tomato" /> Focusing on
            </div>
            <div className="text-lg font-extrabold text-earth leading-snug tracking-tight">
              {activeTask ? activeTask.title : 'No active task selected'}
            </div>
            {activeTask && (
              <div className="text-xs text-earth-muted flex items-center gap-1.5 pt-1">
                <span className="font-bold">Progress:</span>
                <span className="flex items-center gap-1">
                  {Array.from({ length: Math.min(activeTask.pomsSpent, 8) }).map((_, idx) => (
                    <span key={idx} className="inline-block w-3 h-3 bg-tomato rounded-full shadow-sm animate-fade-in" title="Completed Session" />
                  ))}
                  {activeTask.pomsSpent === 0 && <span className="text-earth-muted font-bold font-mono text-xs">0 tomatoes</span>}
                  {activeTask.pomsSpent > 8 && <span className="text-earth-muted font-black font-mono text-xs ml-1">({activeTask.pomsSpent})</span>}
                </span>
              </div>
            )}
          </div>
          {activeTask ? (
            <div className="flex h-10 w-10 items-center justify-center bg-tomato-light rounded-2xl text-tomato animate-pulse border border-tomato/20">
              <Leaf className="w-5 h-5 fill-tomato/20" />
            </div>
          ) : (
            <div className="text-xs text-earth-muted font-semibold italic max-w-44 text-right">
              Select an incomplete task below to start growing
            </div>
          )}
        </div>

        {/* Task List Container */}
        <div className="bg-white border-2 border-creampuff-dark rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black text-vine uppercase tracking-widest">My Garden Tasks</h3>
            <span className="text-[11px] bg-creampuff-dark text-earth font-black px-3 py-1 rounded-full uppercase tracking-wider">
              {tasks.filter((t) => !t.completed).length} remaining
            </span>
          </div>

          <form onSubmit={handleAddTask} className="flex gap-2">
            <input
              id="input-task-title"
              type="text"
              placeholder="What are you growing today?..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="flex-1 bg-creampuff border-2 border-creampuff-dark rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-tomato placeholder-earth-muted/40 text-earth transition-all"
            />
            <button
              id="btn-add-task"
              type="submit"
              className="bg-earth hover:bg-tomato text-creampuff hover:text-white font-black px-5 py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-1 cursor-pointer hover:shadow-md text-xs uppercase tracking-wider"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Plant</span>
            </button>
          </form>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {tasks.length === 0 ? (
              <div className="text-center py-10 text-earth-muted/60 space-y-3">
                <Leaf className="w-10 h-10 mx-auto stroke-[2] text-earth-muted/30" />
                <p className="text-xs font-bold uppercase tracking-wider">No tasks planted yet. Sow a seed above!</p>
              </div>
            ) : (
              tasks.map((task) => {
                const isActive = activeTaskId === task.id && !task.completed;
                return (
                  <div
                    key={task.id}
                    id={`task-item-${task.id}`}
                    onClick={() => handleSelectActiveTask(task.id)}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all cursor-pointer group ${
                      isActive
                        ? 'bg-creampuff-dark/20 border-tomato shadow-md scale-[1.01]'
                        : task.completed
                        ? 'bg-creampuff-dark/10 border-transparent opacity-50'
                        : 'bg-creampuff/50 hover:bg-creampuff-dark/20 border-creampuff-dark'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 flex-1 min-w-0">
                      <button
                        type="button"
                        id={`btn-toggle-task-${task.id}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleComplete(task.id);
                        }}
                        className="text-earth-muted hover:text-vine transition-colors cursor-pointer"
                      >
                        {task.completed ? (
                          <CheckSquare className="w-6 h-6 text-vine fill-vine-light stroke-[2.5]" />
                        ) : (
                          <Square className="w-6 h-6 hover:scale-105 transition-transform stroke-[2]" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`text-sm font-bold block truncate tracking-tight ${
                            task.completed ? 'line-through text-earth-muted font-medium' : 'text-earth'
                          }`}
                        >
                          {task.title}
                        </span>
                        {task.pomsSpent > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            <span className="text-[10px] text-earth-muted font-extrabold uppercase tracking-wider">
                              Spent:
                            </span>
                            <div className="flex gap-1">
                              {Array.from({ length: task.pomsSpent }).map((_, idx) => (
                                <span
                                  key={idx}
                                  className="w-2 h-2 bg-tomato rounded-full inline-block shadow-sm"
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isActive && (
                        <span className="text-[9px] font-black text-tomato uppercase tracking-widest bg-tomato-light px-2.5 py-1 rounded-full border border-tomato/10">
                          Focusing
                        </span>
                      )}
                      <button
                        id={`btn-delete-task-${task.id}`}
                        onClick={(e) => handleDeleteTask(task.id, e)}
                        className="p-1.5 text-earth-muted hover:text-tomato hover:bg-tomato-light rounded-xl transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                        title="Delete task"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Dynamic Vine Visualizer (Spans 1 col on desktop) */}
      <div className="bg-white border-2 border-creampuff-dark rounded-3xl p-5 shadow-sm flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-black text-vine uppercase tracking-widest flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-vine fill-vine/20" /> Tomato Vine
            </h3>
            <span className="text-[10px] font-mono font-black bg-vine-light text-vine-dark px-2.5 py-1 rounded-full uppercase tracking-wider">
              {pomsCompletedToday}/{dailyGoal} Poms
            </span>
          </div>
          <p className="text-xs text-earth-muted leading-relaxed font-medium">
            Your focus nurtures the vine. Each completed session sprouts a leaf!
          </p>
        </div>

        {/* The Vine Garden Container */}
        <div className="relative bg-creampuff border-2 border-creampuff-dark rounded-2xl p-4 flex items-center justify-center min-h-[220px] overflow-hidden">
          {/* Subtle warm backdrop glow */}
          <div className="absolute inset-0 bg-radial-gradient from-vine-light/10 via-transparent to-transparent pointer-events-none" />

          {/* Sizable Plant Pot at the bottom */}
          <div className="absolute bottom-1 w-24 h-12 bg-gradient-to-b from-earth-light to-earth rounded-t-lg shadow-md flex flex-col items-center justify-end pb-1 border-t-4 border-tomato">
            <span className="text-[9px] font-black text-creampuff/60 tracking-widest uppercase">GARDEN</span>
          </div>

          {/* SVG Vine Renderer */}
          <svg className="w-full h-[180px] z-10" viewBox="0 0 100 150" fill="none">
            {/* Seed / Sprout stage if 0 completed */}
            {pomsCompletedToday === 0 ? (
              <g className="animate-bounce">
                {/* Seed pot sprout */}
                <path d="M50 130 C50 120, 52 110, 50 105" stroke="#7A8562" strokeWidth="3" strokeLinecap="round" />
                {/* Left Sprout leaf */}
                <path d="M50 105 C43 102, 40 95, 47 95 C51 95, 50 103, 50 105" fill="#8E9775" stroke="#7A8562" strokeWidth="1" />
                {/* Right Sprout leaf */}
                <path d="M50 105 C57 102, 60 95, 53 95 C49 95, 50 103, 50 105" fill="#8E9775" stroke="#7A8562" strokeWidth="1" />
                {/* Sparkle */}
                <circle cx="50" cy="85" r="1.5" fill="#E1523D" className="animate-ping" />
              </g>
            ) : (
              <>
                {/* Main winding vine branch */}
                <path
                  d="M50 130 C52 110, 43 90, 51 70 C57 50, 48 30, 50 15"
                  stroke="#7A8562"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />

                {/* Draw the growing vine leaves */}
                {vineLeaves.map((leaf, idx) => {
                  const isLeft = leaf.side === 'left';
                  // Calculate dynamic leafy rotation
                  const leafRotation = isLeft ? -45 : 45;
                  
                  return (
                    <g key={idx} transform={`translate(${leaf.x}, ${leaf.y})`} className="animate-fade-in">
                      {/* Leaf Stem connecting to branch */}
                      <line x1="10" y1="0" x2={isLeft ? "-6" : "6"} y2="-4" stroke="#7A8562" strokeWidth="2" />
                      
                      {/* Leaf itself */}
                      <path
                        d={
                          isLeft
                            ? "M -6 -4 C -16 -12, -18 2, -6 -4" // left shape
                            : "M 6 -4 C 16 -12, 18 2, 6 -4" // right shape
                        }
                        fill={idx === pomsCompletedToday - 1 ? "#E1523D" : "#8E9775"} // Newest one is tomato colored!
                        stroke="#7A8562"
                        strokeWidth="1.2"
                        className="transition-all duration-300 hover:scale-110 cursor-help"
                        title={`Session ${idx + 1}`}
                      />
                      
                      {/* Small leaf vein line */}
                      <path
                        d={isLeft ? "M -6 -4 L -11 -6" : "M 6 -4 L 11 -6"}
                        stroke="#7A8562"
                        strokeWidth="1"
                        opacity="0.6"
                      />
                    </g>
                  );
                })}

                {/* Flowering blossom at the top if target reached! */}
                {pomsCompletedToday >= dailyGoal && (
                  <g transform="translate(50, 15)" className="animate-spin-slow origin-center">
                    {/* Flower Petals */}
                    <circle cx="0" cy="-6" r="5" fill="#FAF7F2" stroke="#C13F2B" strokeWidth="1" />
                    <circle cx="-6" cy="0" r="5" fill="#FAF7F2" stroke="#C13F2B" strokeWidth="1" />
                    <circle cx="6" cy="0" r="5" fill="#FAF7F2" stroke="#C13F2B" strokeWidth="1" />
                    <circle cx="0" cy="6" r="5" fill="#FAF7F2" stroke="#C13F2B" strokeWidth="1" />
                    {/* Flower Center (Tiny tomato) */}
                    <circle cx="0" cy="0" r="4" fill="#E1523D" />
                    <circle cx="-1" cy="-1" r="1.2" fill="#fff" opacity="0.8" />
                  </g>
                )}
              </>
            )}
          </svg>
        </div>

        {/* Micro statistics */}
        <div className="text-center py-2 bg-creampuff-dark/30 border border-creampuff-dark/40 rounded-xl">
          {pomsCompletedToday >= dailyGoal ? (
            <div className="text-[11px] text-vine-dark font-black flex items-center justify-center gap-1 uppercase tracking-wider">
              <Sparkle className="w-3.5 h-3.5 fill-vine-light text-vine animate-bounce" /> Blooming! Target completed!
            </div>
          ) : (
            <div className="text-xs text-earth-muted font-bold">
              Focus {dailyGoal - pomsCompletedToday} more sessions to bloom.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
