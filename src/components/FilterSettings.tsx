/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  IndianRupee, MapPin, Users, Sliders, Volume2, ShieldCheck, 
  Sparkles, CheckCircle2, AlertCircle, Info, Zap, Flame, Bike
} from 'lucide-react';
import { FilterSettings } from '../types/captain';
import { captainAudio } from '../utils/audio';

interface FilterSettingsProps {
  settings: FilterSettings;
  onChange: (newSettings: FilterSettings) => void;
  onResetDefaults: () => void;
}

export const FilterSettingsView: React.FC<FilterSettingsProps> = ({
  settings,
  onChange,
  onResetDefaults,
}) => {
  const handleTestVoice = () => {
    captainAudio.playAcceptedCashChime();
    if (settings.voiceLanguage === 'hi') {
      captainAudio.speakAnnouncement(`ऑर्डर स्वीकार किया गया। किराया ₹${settings.minFare}`, 'hi');
    } else if (settings.voiceLanguage === 'bn') {
      captainAudio.speakAnnouncement(`অর্ডার গ্রহণ করা হয়েছে। ভাড়া ₹${settings.minFare}`, 'bn');
    } else {
      captainAudio.speakAnnouncement(`Ride accepted! Total fare is ${settings.minFare} rupees.`, 'en');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Title and Reset */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-400" />
            <span>Auto-Accept Rules &amp; Filters</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Set your exact ride fare, pickup distance, and share ride preferences
          </p>
        </div>
        <button
          type="button"
          onClick={onResetDefaults}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
        >
          Reset Defaults
        </button>
      </div>

      {/* FILTER 1: MINIMUM FARE */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <IndianRupee className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">Minimum Ride Fare</h3>
              <p className="text-xs text-slate-400">Never accept cheap rides below your threshold</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black text-amber-400 font-mono">
              ₹{settings.minFare}
            </span>
            <span className="text-xs text-slate-400 block">or above</span>
          </div>
        </div>

        {/* Slider */}
        <div className="space-y-2">
          <input
            type="range"
            min={20}
            max={200}
            step={5}
            value={settings.minFare}
            onChange={(e) => onChange({ ...settings, minFare: Number(e.target.value) })}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
          <div className="flex justify-between text-[11px] text-slate-500 font-mono">
            <span>₹20</span>
            <span>₹50</span>
            <span>₹100</span>
            <span>₹150</span>
            <span>₹200</span>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-400 mr-1">Quick Select:</span>
          {[30, 40, 50, 60, 80, 100].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => onChange({ ...settings, minFare: amt })}
              className={`px-3 py-1 rounded-lg text-xs font-bold font-mono transition-all ${
                settings.minFare === amt
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 scale-105'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              ₹{amt} {amt === 40 && '(Your Rule)'}
            </button>
          ))}
        </div>

        {/* User scenario explainer banner */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
          <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-amber-400">Rule in action:</strong> An incoming ride for{' '}
            <span className="font-mono font-bold text-white">₹{settings.minFare}</span> or higher is
            accepted immediately. If an order arrives for{' '}
            <span className="font-mono font-bold text-rose-400">₹{settings.minFare - 1}</span>, it is
            automatically ignored.
          </div>
        </div>

        {/* Cash Bonus Checkbox */}
        <label className="flex items-center gap-2.5 pt-1 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.includeCashBonus}
            onChange={(e) => onChange({ ...settings, includeCashBonus: e.target.checked })}
            className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-amber-500 focus:ring-0"
          />
          <span>Include Cash Extra / Incentive (e.g. ₹121 + ₹18 cash) towards minimum fare</span>
        </label>
      </div>

      {/* FILTER 2: MAXIMUM PICKUP DISTANCE */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100">Maximum Pickup Distance</h3>
              <p className="text-xs text-slate-400">Save petrol &amp; avoid driving far to reach passengers</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black text-cyan-400 font-mono">
              {settings.maxPickupDistance} km
            </span>
            <span className="text-xs text-slate-400 block">maximum</span>
          </div>
        </div>

        {/* Slider */}
        <div className="space-y-2">
          <input
            type="range"
            min={0.3}
            max={3.5}
            step={0.1}
            value={settings.maxPickupDistance}
            onChange={(e) => onChange({ ...settings, maxPickupDistance: Number(e.target.value) })}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
          <div className="flex justify-between text-[11px] text-slate-500 font-mono">
            <span>0.3 km</span>
            <span>1.0 km</span>
            <span>2.0 km</span>
            <span>3.0 km</span>
            <span>3.5 km</span>
          </div>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-slate-400 mr-1">Quick Select:</span>
          {[0.5, 0.8, 1.0, 1.2, 1.5, 2.0].map((km) => (
            <button
              key={km}
              type="button"
              onClick={() => onChange({ ...settings, maxPickupDistance: km })}
              className={`px-3 py-1 rounded-lg text-xs font-bold font-mono transition-all ${
                settings.maxPickupDistance === km
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 scale-105'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {km} km {km === 1.0 && '(Your Rule)'}
            </button>
          ))}
        </div>

        {/* User scenario explainer banner */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300 flex items-start gap-2">
          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-cyan-400">Rule in action:</strong> If passenger is within{' '}
            <span className="font-mono font-bold text-white">{settings.maxPickupDistance} km</span>,
            order is accepted. If pickup is{' '}
            <span className="font-mono font-bold text-rose-400">
              {(settings.maxPickupDistance + 0.2).toFixed(1)} km
            </span>{' '}
            or further, it is automatically skipped.
          </div>
        </div>
      </div>

      {/* FILTER 3: SHARE RIDE SWITCH */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
              settings.allowShareRide 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
            }`}>
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-100">Accept Share / Pool Rides</h3>
                <span
                  className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                    settings.allowShareRide
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {settings.allowShareRide ? 'ENABLED (ACCEPT)' : 'DISABLED (DO NOT ACCEPT)'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {settings.allowShareRide
                  ? 'Share rides will be accepted if fare & distance pass'
                  : 'Share ride requests will be rejected automatically'}
              </p>
            </div>
          </div>

          {/* Toggle Switch */}
          <button
            type="button"
            onClick={() => onChange({ ...settings, allowShareRide: !settings.allowShareRide })}
            className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${
              settings.allowShareRide ? 'bg-emerald-500' : 'bg-slate-700'
            }`}
          >
            <div
              className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${
                settings.allowShareRide ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* VEHICLE PREFERENCES */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-3">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <span>Allowed Vehicle Categories</span>
        </h3>
        <p className="text-xs text-slate-400">
          Select which Rapido service types the assistant should accept
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
          {[
            { key: 'toto' as const, label: 'Toto (e rick)', icon: '🛺' },
            { key: 'bike' as const, label: 'Bike Ride', icon: '🛵' },
            { key: 'auto' as const, label: 'Auto', icon: '🛺' },
            { key: 'parcel' as const, label: 'Delivery/Parcel', icon: '📦' },
          ].map((v) => (
            <button
              key={v.key}
              type="button"
              onClick={() =>
                onChange({
                  ...settings,
                  vehicleTypes: {
                    ...settings.vehicleTypes,
                    [v.key]: !settings.vehicleTypes[v.key],
                  },
                })
              }
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                settings.vehicleTypes[v.key]
                  ? 'bg-slate-800 border-amber-500/50 text-white shadow-sm'
                  : 'bg-slate-950/40 border-slate-800 text-slate-500'
              }`}
            >
              <span className="text-xl">{v.icon}</span>
              <span>{v.label}</span>
              <span
                className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                  settings.vehicleTypes[v.key] ? 'text-amber-400 bg-amber-500/10' : 'text-slate-600'
                }`}
              >
                {settings.vehicleTypes[v.key] ? 'Active' : 'Off'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* SLEEP MODE & SCREEN WAKE ENGINE (CRITICAL FOR CAPTAIN) */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950/40 border-2 border-indigo-500/40 shadow-xl space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-lg border border-indigo-500/40">
            ⚡
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-white uppercase tracking-wider">
                Sleep Mode &amp; Screen Wake Engine
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                CRITICAL FOR DRIVERS
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Guarantees the yellow Accept button is clicked even if your phone is asleep or locked
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {/* Toggle 1: Auto Wake Screen */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">Auto-Wake Screen on Incoming Ride</span>
                <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 rounded">
                  WAKELOCK ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                If your phone screen is black/asleep, this immediately turns the physical display ON with full brightness
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChange({ ...settings, wakeScreenOnOrder: !settings.wakeScreenOnOrder })}
              className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors shrink-0 ${
                settings.wakeScreenOnOrder ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                  settings.wakeScreenOnOrder ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Toggle 2: Keep Screen Awake on Bike */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-white">Keep Screen Awake while Online (Bike Mount)</span>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Prevents your phone display from turning off or going to sleep at red lights while waiting for rides
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChange({ ...settings, keepScreenAwake: !settings.keepScreenAwake })}
              className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors shrink-0 ${
                settings.keepScreenAwake ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                  settings.keepScreenAwake ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Toggle 3: Dismiss Lock Screen */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-white">Dismiss Lock Screen &amp; Keyguard</span>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Reveals Rapido&apos;s yellow Accept button over the lock screen so automated tap can click it instantly
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChange({ ...settings, bypassLockScreen: !settings.bypassLockScreen })}
              className={`w-12 h-7 flex items-center rounded-full p-1 transition-colors shrink-0 ${
                settings.bypassLockScreen ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${
                  settings.bypassLockScreen ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* AUTO-ACCEPT SPEED & VOICE ALERTS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Speed */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Auto-Accept Tap Speed</span>
          </h4>
          <p className="text-[11px] text-slate-400">Delay before automated touch triggers</p>

          <div className="grid grid-cols-3 gap-2 pt-1">
            {[
              { ms: 100, label: 'Instant Blitz (100ms)' },
              { ms: 400, label: 'Standard (400ms)' },
              { ms: 1000, label: 'Humanized (1s)' },
            ].map((s) => (
              <button
                key={s.ms}
                type="button"
                onClick={() => onChange({ ...settings, autoAcceptDelayMs: s.ms })}
                className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  settings.autoAcceptDelayMs === s.ms
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Voice & Sound Alerts */}
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-emerald-400" />
              <span>Voice &amp; Audio Feedback</span>
            </h4>
            <button
              type="button"
              onClick={handleTestVoice}
              className="text-[10px] font-bold px-2 py-1 rounded bg-slate-800 text-emerald-400 hover:bg-slate-700"
            >
              Test Voice 📢
            </button>
          </div>
          <p className="text-[11px] text-slate-400">Speaks out loud through captain's helmet/earphones</p>

          <div className="grid grid-cols-3 gap-2 pt-1">
            {[
              { code: 'en' as const, label: 'English' },
              { code: 'hi' as const, label: 'हिन्दी (Hindi)' },
              { code: 'bn' as const, label: 'বাংলা (Bengali)' },
            ].map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChange({ ...settings, voiceLanguage: lang.code })}
                className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  settings.voiceLanguage === lang.code
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
