/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Image as ImageIcon, ExternalLink, CheckCircle } from 'lucide-react';

interface OriginalScreenshotsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OriginalScreenshotsModal: React.FC<OriginalScreenshotsModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const screenshots = [
    {
      title: '1. Incoming Ride Popup (Real Rapido Captain)',
      description: 'Incoming Toto ride card with ₹121 + ₹18 cash, 1.4 km pickup to KN Station Krishnanagar, Accept button, and reject minus countdown ring.',
      path: '/assets/aistudio/Screenshot_20261125_170835_com_rapido_rider_HomeActivity_15774d70.jpg',
      aspect: 'aspect-[9/20]',
    },
    {
      title: '2. Smart Ride Detection',
      description: 'Step 1: Ride popup appears. Step 2: Accept button detected. Step 3: Tap automatically without delay.',
      path: '/assets/aistudio/Screenshot_20261125_165926_com_android_vending_TransparentPageControllerOverlayAct_edit_182087097583506_2a307811.jpg',
      aspect: 'aspect-[9/14]',
    },
    {
      title: '3. Just 3 Simple Steps (Android Setup)',
      description: 'Accessibility Service enabled, Display Over Apps granted, and Battery Optimization turned off.',
      path: '/assets/aistudio/Screenshot_20261125_164106_com_android_vending_TransparentPageControllerOverlayAct_5ce6aab9.jpg',
      aspect: 'aspect-[9/20]',
    },
    {
      title: '4. Floating START / STOP Bubble',
      description: 'One-tap green START button and red STOP button draggable over any app on your phone.',
      path: '/assets/aistudio/Screenshot_20261125_164053_com_android_vending_TransparentPageControllerOverlayAct_379af4dc.jpg',
      aspect: 'aspect-[9/20]',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-5xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col overflow-hidden text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Your Reference Screenshots</h3>
              <p className="text-xs text-slate-400">
                The 4 original screenshots you provided and how they are implemented
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Gallery Grid */}
        <div className="flex-1 overflow-y-auto py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {screenshots.map((s, idx) => (
            <div
              key={idx}
              className="flex flex-col bg-slate-950/60 rounded-2xl border border-slate-800 overflow-hidden"
            >
              <div className="p-3 border-b border-slate-800/80">
                <span className="text-xs font-bold text-amber-400 block line-clamp-1">
                  {s.title}
                </span>
                <span className="text-[11px] text-slate-400 block mt-0.5 line-clamp-2">
                  {s.description}
                </span>
              </div>

              <div className="relative flex-1 bg-black flex items-center justify-center p-2 min-h-[340px]">
                <img
                  src={s.path}
                  alt={s.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[340px] w-auto object-contain rounded-lg shadow"
                  onError={(e) => {
                    // Fallback container if local asset URL isn't mounted directly
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>

              <div className="p-2 bg-slate-900/90 text-center border-t border-slate-800 flex items-center justify-center gap-1.5 text-[11px] text-emerald-400 font-semibold">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Implemented in App</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
