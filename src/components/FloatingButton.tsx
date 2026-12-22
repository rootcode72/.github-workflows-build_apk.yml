/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Play, Square, Settings, Volume2, VolumeX, ShieldCheck, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { FilterSettings } from '../types/captain';

interface FloatingButtonProps {
  isRunning: boolean;
  onToggleRunning: () => void;
  settings: FilterSettings;
  onUpdateSettings: (settings: FilterSettings) => void;
  acceptedCount: number;
  totalEarnings: number;
}

export const FloatingButton: React.FC<FloatingButtonProps> = ({
  isRunning,
  onToggleRunning,
  settings,
  onUpdateSettings,
  acceptedCount,
  totalEarnings,
}) => {
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 30, y: 180 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isExpanded, setIsExpanded] = useState(false);
  const buttonRef = useRef<HTMLDivElement>(null);

  // Drag handling
  const handlePointerDown = (e: React.PointerEvent) => {
    // Only drag if clicking the drag handle or outer ring
    if ((e.target as HTMLElement).closest('.no-drag')) return;
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const maxX = window.innerWidth - 180;
    const maxY = window.innerHeight - 200;
    const newX = Math.max(10, Math.min(maxX, e.clientX - dragOffset.x));
    const newY = Math.max(60, Math.min(maxY, e.clientY - dragOffset.y));
    setPosition({ x: newX, y: newY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // pointer capture release
      }
    }
  };

  return (
    <div
      ref={buttonRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        touchAction: 'none',
      }}
      className={`fixed top-0 left-0 z-50 transition-shadow select-none ${
        isDragging ? 'cursor-grabbing opacity-90 scale-105' : 'cursor-grab'
      }`}
    >
      <div className="relative group flex flex-col items-center">
        {/* Main Floating Button - Circular HUD */}
        <div
          className={`relative flex items-center gap-3 p-2 pr-4 rounded-full shadow-2xl border backdrop-blur-xl transition-all duration-300 ${
            isRunning
              ? 'bg-slate-900/95 border-emerald-500/70 shadow-emerald-500/30'
              : 'bg-slate-900/95 border-red-500/60 shadow-red-500/20'
          }`}
        >
          {/* Circular Action Button (START / STOP) */}
          <button
            type="button"
            onClick={onToggleRunning}
            className={`no-drag relative w-16 h-16 rounded-full flex flex-col items-center justify-center font-bold text-white shadow-lg transform active:scale-95 transition-all duration-200 ${
              isRunning
                ? 'bg-gradient-to-b from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-red-600/40 glow-active'
                : 'bg-gradient-to-b from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 shadow-emerald-600/40'
            }`}
          >
            {isRunning ? (
              <>
                <Square className="w-6 h-6 fill-white text-white drop-shadow" />
                <span className="text-[10px] tracking-wider font-extrabold mt-0.5">STOP</span>
              </>
            ) : (
              <>
                <Play className="w-6 h-6 fill-white text-white translate-x-0.5 drop-shadow" />
                <span className="text-[10px] tracking-wider font-extrabold mt-0.5">START</span>
              </>
            )}

            {/* Glowing live indicator ring */}
            <span
              className={`absolute -inset-1 rounded-full border-2 pointer-events-none transition-all ${
                isRunning
                  ? 'border-red-400/80 animate-ping opacity-60'
                  : 'border-emerald-400/40 opacity-30'
              }`}
            />
          </button>

          {/* Floating Widget Info & Quick Toggles */}
          <div className="flex flex-col text-left pr-1">
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold uppercase tracking-wider ${
                  isRunning ? 'text-emerald-400' : 'text-slate-400'
                }`}
              >
                {isRunning ? 'Auto-Accept ON' : 'Paused'}
              </span>
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="no-drag text-slate-400 hover:text-white p-0.5 rounded"
                title="Toggle details"
              >
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="text-[11px] text-slate-300 font-mono flex items-center gap-1.5 mt-0.5">
              <span className="text-amber-400 font-bold">≥₹{settings.minFare}</span>
              <span className="text-slate-500">·</span>
              <span className="text-cyan-400 font-bold">≤{settings.maxPickupDistance}km</span>
              <span className="text-slate-500">·</span>
              <span
                className={`font-semibold ${
                  settings.allowShareRide ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {settings.allowShareRide ? 'Share:ON' : 'Share:OFF'}
              </span>
            </div>

            <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
              <span>{acceptedCount} rides accepted</span>
              <span className="text-emerald-400 font-mono font-bold ml-2">₹{totalEarnings}</span>
            </div>
          </div>
        </div>

        {/* Drag Helper Tip */}
        <span className="text-[9px] text-slate-400 font-medium bg-slate-900/90 px-2 py-0.5 rounded-full border border-slate-700/50 mt-1 backdrop-blur-sm pointer-events-none shadow-sm">
          ⠿ Drag to move anywhere
        </span>

        {/* Expanded Quick Controller Menu */}
        {isExpanded && (
          <div className="no-drag mt-2 w-64 p-3 bg-slate-900/95 border border-slate-700 rounded-2xl shadow-2xl backdrop-blur-xl text-white animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
              <span className="text-xs font-bold text-slate-300">Quick Rules</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    soundAlerts: !settings.soundAlerts,
                  })
                }
                className="p-1 rounded bg-slate-800 text-slate-300 hover:text-white"
                title="Toggle Voice Alerts"
              >
                {settings.soundAlerts ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
              </button>
            </div>

            {/* Quick Share Ride Switch */}
            <div className="flex items-center justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-xs text-slate-300">Accept Share Rides</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    allowShareRide: !settings.allowShareRide,
                  })
                }
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
                  settings.allowShareRide ? 'bg-emerald-500' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                    settings.allowShareRide ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Quick Fare Threshold */}
            <div className="flex items-center justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-xs text-slate-300">Min Fare</span>
              <div className="flex items-center gap-1">
                {[30, 40, 50, 70].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, minFare: amt })}
                    className={`px-1.5 py-0.5 text-[10px] rounded font-bold font-mono ${
                      settings.minFare === amt
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    ₹{amt}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Pickup Distance */}
            <div className="flex items-center justify-between py-1.5">
              <span className="text-xs text-slate-300">Max Pickup</span>
              <div className="flex items-center gap-1">
                {[0.5, 1.0, 1.5, 2.0].map((km) => (
                  <button
                    key={km}
                    type="button"
                    onClick={() => onUpdateSettings({ ...settings, maxPickupDistance: km })}
                    className={`px-1.5 py-0.5 text-[10px] rounded font-bold font-mono ${
                      settings.maxPickupDistance === km
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {km}k
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
