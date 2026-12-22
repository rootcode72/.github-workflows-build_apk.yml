/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  CheckCircle2, ArrowRight, Shield, Layers, BatteryCharging, 
  Smartphone, ExternalLink, HelpCircle, Check
} from 'lucide-react';
import { PermissionState } from '../types/captain';

interface PermissionsGuideProps {
  permissions: PermissionState;
  onTogglePermission: (key: keyof PermissionState) => void;
  onGrantAll?: () => void;
  onAllDone: () => void;
}

export const PermissionsGuide: React.FC<PermissionsGuideProps> = ({
  permissions,
  onTogglePermission,
  onGrantAll,
  onAllDone,
}) => {
  const allGranted =
    permissions.accessibilityService &&
    permissions.displayOverApps &&
    permissions.batteryOptimizationIgnored;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Title Header (Matching Screenshot 3) */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black text-slate-100 tracking-tight">
          JUST 3 SIMPLE STEPS
        </h2>
        <p className="text-sm font-semibold text-emerald-400">
          Complete these 3 settings and you&apos;re ready to go!
        </p>
        <button
          type="button"
          onClick={() => {
            if (onGrantAll) {
              onGrantAll();
            } else {
              onTogglePermission('accessibilityService');
              onTogglePermission('displayOverApps');
              onTogglePermission('batteryOptimizationIgnored');
            }
          }}
          className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black text-xs shadow-lg hover:from-emerald-400 hover:to-teal-400 transition-all active:scale-95"
        >
          <span>⚡ Grant All 3 Permissions Instantly</span>
        </button>
      </div>

      {/* 3 Step Cards */}
      <div className="space-y-4">
        {/* STEP 1: ACCESSIBILITY SERVICE */}
        <div className={`p-5 rounded-2xl border transition-all ${
          permissions.accessibilityService
            ? 'bg-slate-900/90 border-emerald-500/40 shadow-emerald-500/10'
            : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-black text-lg text-emerald-400 shrink-0">
                1
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-100 uppercase tracking-wide">
                    Accessibility Service
                  </h3>
                  {permissions.accessibilityService && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      ENABLED
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Enable to detect incoming ride popups &amp; click Accept
                </p>
              </div>
            </div>

            {/* Toggle Switch */}
            <button
              type="button"
              onClick={() => onTogglePermission('accessibilityService')}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors shrink-0 ${
                permissions.accessibilityService ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${
                  permissions.accessibilityService ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Android: Settings → Accessibility → Installed Apps → Rapido Auto-Accept</span>
            <span className="text-slate-500">Required</span>
          </div>
        </div>

        {/* STEP 2: DISPLAY OVER APPS */}
        <div className={`p-5 rounded-2xl border transition-all ${
          permissions.displayOverApps
            ? 'bg-slate-900/90 border-emerald-500/40 shadow-emerald-500/10'
            : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-black text-lg text-emerald-400 shrink-0">
                2
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-100 uppercase tracking-wide">
                    Display Over Other Apps
                  </h3>
                  {permissions.displayOverApps && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      ENABLED
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Allow app to show floating START / STOP button over Rapido &amp; Maps
                </p>
              </div>
            </div>

            {/* Toggle Switch */}
            <button
              type="button"
              onClick={() => onTogglePermission('displayOverApps')}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors shrink-0 ${
                permissions.displayOverApps ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${
                  permissions.displayOverApps ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Android: Settings → Apps → Special App Access → Display Over Other Apps</span>
            <span className="text-slate-500">Required</span>
          </div>
        </div>

        {/* STEP 3: BATTERY OPTIMIZATION */}
        <div className={`p-5 rounded-2xl border transition-all ${
          permissions.batteryOptimizationIgnored
            ? 'bg-slate-900/90 border-emerald-500/40 shadow-emerald-500/10'
            : 'bg-slate-900 border-slate-800'
        }`}>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center font-black text-lg text-emerald-400 shrink-0">
                3
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-100 uppercase tracking-wide">
                    Battery Optimization
                  </h3>
                  {permissions.batteryOptimizationIgnored && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      OPTIMIZATION OFF
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Allow app to run in background without Android putting it to sleep
                </p>
              </div>
            </div>

            {/* Toggle Switch */}
            <button
              type="button"
              onClick={() => onTogglePermission('batteryOptimizationIgnored')}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors shrink-0 ${
                permissions.batteryOptimizationIgnored ? 'bg-emerald-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${
                  permissions.batteryOptimizationIgnored ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Android: Settings → Battery → Unrestricted / Don&apos;t Optimize</span>
            <span className="text-slate-500">Required</span>
          </div>
        </div>
      </div>

      {/* Completion Banner (Matching Screenshot 3 Bottom Section) */}
      <div className={`p-6 rounded-2xl border text-center transition-all ${
        allGranted
          ? 'bg-emerald-950/40 border-emerald-500/60 shadow-xl shadow-emerald-500/10'
          : 'bg-slate-900/60 border-slate-800'
      }`}>
        <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-2 ${
          allGranted ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-slate-800 text-slate-500'
        }`}>
          <Check className="w-8 h-8 stroke-[3]" />
        </div>
        <h4 className="text-xl font-black text-slate-100">
          {allGranted ? "DONE! YOU'RE READY TO GO." : 'Pending Permissions'}
        </h4>
        <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
          {allGranted
            ? 'Start the service and get more rides automatically without touching the phone!'
            : 'Turn on all 3 switches above to enable automated background ride acceptance.'}
        </p>

        <button
          type="button"
          onClick={onAllDone}
          className={`mt-4 px-6 py-2.5 rounded-xl font-bold text-sm tracking-wide transition-all ${
            allGranted
              ? 'bg-emerald-500 hover:bg-emerald-600 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
          }`}
        >
          {allGranted ? 'Launch Assistant Simulator →' : 'Grant All & Continue'}
        </button>
      </div>

      {/* Phone Brand Specific Tips & Sleep Mode Fix */}
      <div className="p-5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 text-xs text-slate-300 space-y-3">
        <div className="font-bold text-amber-400 flex items-center gap-2 text-sm">
          <span>⚡</span>
          <span>How Sleep Mode &amp; Black Screen Auto-Accept Works on Android</span>
        </div>
        <p className="leading-relaxed text-slate-300">
          When your phone screen turns off (black screen / sleep mode) while you are riding, Android normally suspends background tasks. To guarantee that the <strong>yellow Accept button is clicked without you touching your phone</strong>:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <strong className="text-emerald-400 block mb-1">1. Hardware WakeLock Engine</strong>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              When Rapido broadcasts an incoming ride, our <code className="text-amber-300">WakeLockManager</code> immediately turns on the physical display backlight and brings Rapido forward.
            </p>
          </div>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
            <strong className="text-cyan-400 block mb-1">2. Lock Screen / Keyguard Dismissal</strong>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Uses <code className="text-cyan-300">requestDismissKeyguard</code> so the yellow Accept button is exposed immediately without waiting for fingerprint/PIN.
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-indigo-900/40 text-[11px] text-slate-400">
          <strong className="text-amber-300">Brand-Specific Lock (MIUI, Realme, Vivo, Samsung):</strong> In your phone&apos;s recent apps menu, long-press this app and click the <strong>Padlock (Lock)</strong> icon. This stops the Android system from ever killing the background auto-accept process while the screen is asleep.
        </div>
      </div>
    </div>
  );
};
