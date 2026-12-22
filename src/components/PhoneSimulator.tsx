/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Minus, Check, AlertCircle, RefreshCw, Volume2, VolumeX, Sparkles, 
  MapPin, Navigation, ArrowUpRight, Flame, Layers, Clock, Zap, Bike, Car, Shield
} from 'lucide-react';
import { FilterSettings, OrderItem } from '../types/captain';
import { evaluateOrder, PRESET_ORDERS, EvaluationResult } from '../utils/orderEvaluator';
import { captainAudio } from '../utils/audio';

interface PhoneSimulatorProps {
  settings: FilterSettings;
  isServiceRunning: boolean;
  onOrderProcessed: (order: OrderItem, result: EvaluationResult) => void;
  onToggleService: () => void;
}

export const PhoneSimulator: React.FC<PhoneSimulatorProps> = ({
  settings,
  isServiceRunning,
  onOrderProcessed,
  onToggleService,
}) => {
  const [currentOrder, setCurrentOrder] = useState<OrderItem | null>(PRESET_ORDERS[0]);
  const [countdown, setCountdown] = useState<number>(15);
  const [detectionState, setDetectionState] = useState<'idle' | 'detecting' | 'tapping' | 'accepted' | 'rejected'>('idle');
  const [lastVerdict, setLastVerdict] = useState<EvaluationResult | null>(null);
  const [showAcceptedBanner, setShowAcceptedBanner] = useState<boolean>(false);
  const [autoSimulateInterval, setAutoSimulateInterval] = useState<boolean>(false);
  const [ripplePos, setRipplePos] = useState<{ x: number; y: number } | null>(null);
  const [isPhoneSleeping, setIsPhoneSleeping] = useState<boolean>(false);
  const [wakeLockTriggered, setWakeLockTriggered] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const acceptBtnRef = useRef<HTMLButtonElement>(null);

  // Auto-evaluation and detection effect
  useEffect(() => {
    if (!currentOrder || currentOrder.status !== 'pending') return;

    if (!isServiceRunning) {
      setDetectionState('idle');
      return;
    }

    // IF PHONE IS SLEEPING: Trigger Screen Wake Engine!
    if (isPhoneSleeping) {
      if (settings.wakeScreenOnOrder) {
        setWakeLockTriggered(true);
        // Wake up screen within 500ms
        const wakeTimer = setTimeout(() => {
          setIsPhoneSleeping(false);
          setWakeLockTriggered(false);
        }, 600);
        return () => clearTimeout(wakeTimer);
      } else {
        // Wake screen is turned off by user
        return;
      }
    }

    // Play incoming order chime
    if (settings.soundAlerts) {
      captainAudio.playIncomingAlert();
    }

    // Phase 1: Smart Ride Detection (Screenshot 2: Detects button)
    setDetectionState('detecting');

    const evalResult = evaluateOrder(currentOrder, settings);
    setLastVerdict(evalResult);

    const delay = settings.autoAcceptDelayMs || 400;

    const actionTimeout = setTimeout(() => {
      if (evalResult.accept) {
        // Phase 2: Tap Automatically (Screenshot 2: Tap accept)
        setDetectionState('tapping');
        
        // Show ripple effect on Accept button
        if (acceptBtnRef.current) {
          const rect = acceptBtnRef.current.getBoundingClientRect();
          setRipplePos({ x: rect.width / 2, y: rect.height / 2 });
        }

        setTimeout(() => {
          setDetectionState('accepted');
          setShowAcceptedBanner(true);
          const acceptedOrder: OrderItem = {
            ...currentOrder,
            status: 'accepted',
            decisionReason: evalResult.reason,
          };
          setCurrentOrder(acceptedOrder);
          onOrderProcessed(acceptedOrder, evalResult);

          if (settings.soundAlerts) {
            captainAudio.playAcceptedCashChime();
            const fareAmt = settings.includeCashBonus ? acceptedOrder.fareBase + acceptedOrder.fareBonus : acceptedOrder.fareBase;
            if (settings.voiceLanguage === 'hi') {
              captainAudio.speakAnnouncement(`ऑर्डर स्वीकार किया गया। किराया ₹${fareAmt}`, 'hi');
            } else if (settings.voiceLanguage === 'bn') {
              captainAudio.speakAnnouncement(`অর্ডার গ্রহণ করা হয়েছে। ভাড়া ₹${fareAmt}`, 'bn');
            } else {
              captainAudio.speakAnnouncement(`Ride accepted! Total fare is ${fareAmt} rupees.`, 'en');
            }
          }
        }, 300);
      } else {
        // Rejected by filter
        setDetectionState('rejected');
        const rejectedOrder: OrderItem = {
          ...currentOrder,
          status: 'rejected',
          decisionReason: evalResult.reason,
        };
        setCurrentOrder(rejectedOrder);
        onOrderProcessed(rejectedOrder, evalResult);

        if (settings.soundAlerts) {
          captainAudio.playRejectedSound();
          if (settings.voiceLanguage === 'hi') {
            captainAudio.speakAnnouncement(`ऑर्डर छोड़ा गया। ${evalResult.details.pickupPass ? 'किराया कम है' : 'पिकअप बहुत दूर है'}`, 'hi');
          } else if (settings.voiceLanguage === 'bn') {
            captainAudio.speakAnnouncement(`অর্ডার বাতিল। দূরত্ব অথবা ভাড়া মেলেনি`, 'bn');
          } else {
            captainAudio.speakAnnouncement(`Order skipped. Filter not matched.`, 'en');
          }
        }
      }
    }, delay);

    return () => clearTimeout(actionTimeout);
  }, [currentOrder?.id, isServiceRunning, settings]);

  // Order countdown timer
  useEffect(() => {
    if (!currentOrder || currentOrder.status !== 'pending') return;

    setCountdown(15);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          if (currentOrder.status === 'pending') {
            setCurrentOrder((prevOrder) => prevOrder ? { ...prevOrder, status: 'timeout' } : null);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentOrder?.id]);

  // Periodic random orders if autoSimulateInterval is enabled
  useEffect(() => {
    if (!autoSimulateInterval) return;

    const interval = setInterval(() => {
      if (!currentOrder || currentOrder.status !== 'pending') {
        const randomIndex = Math.floor(Math.random() * PRESET_ORDERS.length);
        const randomPreset = {
          ...PRESET_ORDERS[randomIndex],
          id: `ord-${Date.now()}`,
          timestamp: Date.now(),
          status: 'pending' as const,
        };
        setCurrentOrder(randomPreset);
        setShowAcceptedBanner(false);
        setDetectionState('idle');
      }
    }, 9000);

    return () => clearInterval(interval);
  }, [autoSimulateInterval, currentOrder]);

  const loadPreset = (preset: OrderItem) => {
    setShowAcceptedBanner(false);
    setDetectionState('idle');
    setRipplePos(null);
    setCurrentOrder({
      ...preset,
      id: `ord-${Date.now()}`,
      timestamp: Date.now(),
      status: 'pending',
    });
  };

  const handleManualAccept = () => {
    if (!currentOrder || currentOrder.status !== 'pending') return;
    const accepted: OrderItem = {
      ...currentOrder,
      status: 'accepted',
      decisionReason: 'Accepted manually by Captain',
    };
    setCurrentOrder(accepted);
    setShowAcceptedBanner(true);
    setDetectionState('accepted');
    captainAudio.playAcceptedCashChime();
    onOrderProcessed(accepted, {
      accept: true,
      reason: 'Manual Captain Tap',
      details: { farePass: true, pickupPass: true, sharePass: true, vehiclePass: true, calculatedFare: currentOrder.fareBase + currentOrder.fareBonus }
    });
  };

  const handleManualReject = () => {
    if (!currentOrder || currentOrder.status !== 'pending') return;
    const rejected: OrderItem = {
      ...currentOrder,
      status: 'rejected',
      decisionReason: 'Rejected manually by Captain',
    };
    setCurrentOrder(rejected);
    setDetectionState('rejected');
    captainAudio.playRejectedSound();
    onOrderProcessed(rejected, {
      accept: false,
      reason: 'Manual Captain Reject',
      details: { farePass: false, pickupPass: false, sharePass: false, vehiclePass: false, calculatedFare: currentOrder.fareBase + currentOrder.fareBonus }
    });
  };

  return (
    <div className="flex flex-col items-center w-full">
      {/* Test Controls Bar */}
      <div className="w-full max-w-md mb-3 flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-900 border border-slate-800 rounded-xl">
        <div className="flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold text-slate-200">Test Simulator:</span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => loadPreset(PRESET_ORDERS[0])}
            className="text-[11px] font-medium px-2 py-1 rounded bg-slate-800 text-amber-300 hover:bg-slate-700 transition-colors"
            title="Toto ₹121+18, 1.4km pickup (From Screenshot 1)"
          >
            Screenshot 1 (Toto ₹121)
          </button>
          <button
            type="button"
            onClick={() => loadPreset(PRESET_ORDERS[1])}
            className="text-[11px] font-medium px-2 py-1 rounded bg-slate-800 text-rose-300 hover:bg-slate-700 transition-colors"
            title="₹35 Bike order (Tests < ₹40 filter)"
          >
            Low Fare (₹35)
          </button>
          <button
            type="button"
            onClick={() => loadPreset(PRESET_ORDERS[2])}
            className="text-[11px] font-medium px-2 py-1 rounded bg-slate-800 text-emerald-300 hover:bg-slate-700 transition-colors"
            title="₹58 Bike order, 0.5km pickup (Quick accept)"
          >
            Winning (₹58)
          </button>
          <button
            type="button"
            onClick={() => loadPreset(PRESET_ORDERS[3])}
            className="text-[11px] font-medium px-2 py-1 rounded bg-slate-800 text-purple-300 hover:bg-slate-700 transition-colors"
            title="Share Ride order (Tests Share toggle)"
          >
            Share Ride
          </button>
          <button
            type="button"
            onClick={() => setIsPhoneSleeping(!isPhoneSleeping)}
            className={`text-[11px] font-bold px-2 py-1 rounded transition-colors flex items-center gap-1 ${
              isPhoneSleeping
                ? 'bg-indigo-600 text-white shadow-md animate-pulse'
                : 'bg-slate-800 text-amber-400 hover:text-amber-300 border border-slate-700'
            }`}
            title="Simulate Phone in Sleep Mode (Screen Off / In Pocket)"
          >
            <span>{isPhoneSleeping ? '☀️ Phone Sleeping' : '🌙 Test Sleep Mode'}</span>
          </button>
        </div>
      </div>

      {/* Clean Dashboard Live Order Monitor Panel (Mobile Frame Removed) */}
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col overflow-hidden">
        {/* Screen Content Container */}
        <div className="relative w-full bg-slate-950/80 rounded-2xl overflow-hidden flex flex-col text-slate-100 p-4">
          
          {/* SLEEP MODE / LOCK SCREEN AMBIENT OVERLAY */}
          {isPhoneSleeping && (
            <div
              className={`absolute inset-0 z-40 bg-black text-white flex flex-col items-center justify-between p-6 select-none transition-all duration-300 ${
                wakeLockTriggered ? 'bg-slate-900/90 ring-4 ring-emerald-500 shadow-2xl' : ''
              }`}
            >
              {/* Status bar */}
              <div className="w-full flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span>JIO 4G | SLEEP MODE</span>
                <span>68% 🔋</span>
              </div>

              {/* Ambient Clock & Lock Status */}
              <div className="flex flex-col items-center my-auto text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-900/90 border border-slate-800 flex items-center justify-center text-xl text-slate-400 shadow-inner">
                  🔒
                </div>
                <div>
                  <div className="text-5xl font-extralight tracking-tight font-mono text-slate-200">
                    05:08
                  </div>
                  <div className="text-xs text-slate-400 font-medium mt-1">
                    Friday, 27 November
                  </div>
                </div>

                {/* Sleep Mode Status Tag */}
                <div className="mt-3 px-3 py-1.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center max-w-[260px]">
                  <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider block">
                    Phone in Sleep Mode (Screen Off)
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    Phone is locked in pocket or bike mount
                  </span>
                </div>

                {/* WakeLock Engine Indicator */}
                <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-bold bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-800/80">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  <span>Auto-Wake &amp; Tap Engine: ACTIVE</span>
                </div>

                {/* Wake Signal Triggered animation */}
                {wakeLockTriggered && (
                  <div className="mt-3 p-3 rounded-2xl bg-emerald-500 text-slate-950 font-black text-xs animate-bounce shadow-2xl">
                    ⚡ RIDE DETECTED! Waking Screen &amp; Auto-Tapping Accept Button...
                  </div>
                )}
              </div>

              {/* Action buttons on sleep screen */}
              <div className="w-full space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    loadPreset(PRESET_ORDERS[0]);
                  }}
                  className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-[#ffc700] hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2"
                >
                  <span>⚡ Send Order While Sleeping (Test Auto-Wake)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsPhoneSleeping(false)}
                  className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white font-semibold text-xs border border-slate-800"
                >
                  Wake Screen Manually
                </button>
              </div>
            </div>
          )}

          {/* Android Status Bar (Exact replica of Screenshot 1) */}
          <div className="relative z-20 w-full px-5 pt-2.5 pb-1 flex items-center justify-between text-[11px] font-bold text-slate-800 bg-white/70 backdrop-blur-sm">
            <div className="flex items-center gap-1.5">
              <span>JIO 4G | Jio 5:08</span>
              <span className="text-[10px]">📍</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] tracking-tight">VoLTE</span>
              <span className="text-[10px]">📶</span>
              <div className="flex items-center text-[10px] bg-slate-200 px-1 rounded font-mono font-bold">
                68%
              </div>
            </div>
          </div>

          {/* Assistant Floating HUD Indicator inside screen */}
          <div className="absolute top-10 right-3 z-30 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/90 text-white text-[10px] font-semibold backdrop-blur shadow-md border border-slate-700">
            <div className={`w-2 h-2 rounded-full ${isServiceRunning ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'}`} />
            <span>{isServiceRunning ? 'Assistant: ACTIVE' : 'Assistant: OFF'}</span>
          </div>

          {/* Top Rapido Captain Order Card (Matching Screenshot 1) */}
          <div className="relative z-20 mx-3 mt-8 bg-white rounded-3xl p-4 shadow-xl border border-slate-100">
            {currentOrder ? (
              <>
                {/* Vehicle Badge */}
                <div className="flex items-center justify-between mb-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-semibold">
                    <span>🛺</span>
                    <span>{currentOrder.vehicleType}</span>
                    {currentOrder.isShare && (
                      <span className="ml-1 text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.2 rounded font-bold">
                        SHARE
                      </span>
                    )}
                  </div>

                  {/* Countdown Timer Badge */}
                  {currentOrder.status === 'pending' && (
                    <div className="flex items-center gap-1 text-xs font-mono font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                      <Clock className="w-3.5 h-3.5 animate-spin" />
                      <span>{countdown}s</span>
                    </div>
                  )}
                </div>

                {/* Fare Section */}
                <div className="flex items-baseline gap-2 mb-3">
                  <span className="text-3xl font-extrabold tracking-tight text-slate-950 font-mono">
                    ₹{currentOrder.fareBase}
                  </span>
                  {currentOrder.fareBonus > 0 && (
                    <span className="text-2xl font-extrabold text-emerald-600 font-mono">
                      + ₹{currentOrder.fareBonus}
                    </span>
                  )}
                  <span className="text-xs font-medium text-slate-500">
                    ({currentOrder.paymentMode})
                  </span>
                </div>

                {/* Pickup and Drop Routing (Screenshot 1 Layout) */}
                <div className="space-y-3 mb-4">
                  {/* Pickup Line */}
                  <div className="flex items-start gap-2.5">
                    <div className="mt-1 w-2.5 h-2.5 rounded-full bg-slate-900 shrink-0" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-slate-900 font-mono">
                          {currentOrder.pickupDistance} km
                        </span>
                        {/* Instant Filter Verdict Tag */}
                        {currentOrder.pickupDistance <= settings.maxPickupDistance ? (
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                            ≤ {settings.maxPickupDistance}km OK
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.2 rounded">
                            &gt; {settings.maxPickupDistance}km Too Far
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 leading-tight line-clamp-1 mt-0.5">
                        {currentOrder.pickupAddress}
                      </p>
                    </div>
                  </div>

                  {/* Drop Line */}
                  <div className="flex items-start gap-2.5">
                    <div className="mt-1 w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[8px] border-t-slate-900 shrink-0" />
                    <div>
                      <span className="text-sm font-extrabold text-slate-900 font-mono">
                        {currentOrder.dropDistance} km
                      </span>
                      <p className="text-xs text-slate-600 leading-tight line-clamp-1 mt-0.5">
                        {currentOrder.dropAddress}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Row: Reject & Accept Button */}
                <div className="relative flex items-center gap-3">
                  {/* Minus / Reject Button with circular timer ring */}
                  <div className="relative w-12 h-12 shrink-0 flex items-center justify-center">
                    <svg className="absolute inset-0 w-full h-full -rotate-90">
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        stroke="#e2e8f0"
                        strokeWidth="3"
                        fill="transparent"
                      />
                      <circle
                        cx="24"
                        cy="24"
                        r="20"
                        stroke="#ef4444"
                        strokeWidth="3"
                        fill="transparent"
                        strokeDasharray={125.6}
                        strokeDashoffset={125.6 * (1 - countdown / 15)}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <button
                      type="button"
                      onClick={handleManualReject}
                      disabled={currentOrder.status !== 'pending'}
                      className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 flex items-center justify-center text-slate-700 transition-all disabled:opacity-50"
                      title="Reject Order"
                    >
                      <Minus className="w-5 h-5 font-bold" />
                    </button>
                  </div>

                  {/* Big Yellow / Gold Accept Button (The target of Auto-Accept!) */}
                  <div className="relative flex-1">
                    {/* Visual Detection Scanner Overlay (Screenshot 2: Step 2 Detect Accept Button) */}
                    {detectionState === 'detecting' && (
                      <div className="absolute -inset-1.5 rounded-3xl border-2 border-emerald-500 bg-emerald-500/10 z-20 pointer-events-none animate-pulse flex items-center justify-center">
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow">
                          Scanning: Match Found
                        </div>
                      </div>
                    )}

                    {/* Auto-Tap Ripple Finger Effect (Screenshot 2: Step 3 Tap Automatically) */}
                    {detectionState === 'tapping' && ripplePos && (
                      <div
                        className="absolute w-12 h-12 -ml-6 -mt-6 rounded-full bg-emerald-400/80 z-30 pointer-events-none animate-ping"
                        style={{ left: ripplePos.x, top: ripplePos.y }}
                      />
                    )}

                    <button
                      ref={acceptBtnRef}
                      type="button"
                      onClick={handleManualAccept}
                      disabled={currentOrder.status !== 'pending'}
                      className={`w-full py-3.5 px-6 rounded-full font-bold text-base tracking-wide shadow-md transition-all flex items-center justify-center gap-2 ${
                        currentOrder.status === 'accepted'
                          ? 'bg-emerald-500 text-white shadow-emerald-500/40'
                          : currentOrder.status === 'rejected'
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-[#ffc700] hover:bg-[#eab308] text-slate-950 active:scale-[0.98] glow-yellow'
                      }`}
                    >
                      {currentOrder.status === 'accepted' ? (
                        <>
                          <Check className="w-5 h-5 stroke-[3]" />
                          <span>Accepted!</span>
                        </>
                      ) : currentOrder.status === 'rejected' ? (
                        <span>Order Skipped</span>
                      ) : currentOrder.status === 'timeout' ? (
                        <span>Expired</span>
                      ) : (
                        <span>Accept</span>
                      )}
                    </button>
                  </div>
                </div>

                {/* Live Real-Time Verdict Explanation Under Card */}
                {lastVerdict && currentOrder.status !== 'pending' && (
                  <div
                    className={`mt-3 p-2.5 rounded-xl text-xs font-medium border flex items-start gap-2 ${
                      currentOrder.status === 'accepted'
                        ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                        : 'bg-rose-50 text-rose-900 border-rose-200'
                    }`}
                  >
                    {currentOrder.status === 'accepted' ? (
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-bold">
                        {currentOrder.status === 'accepted' ? 'Auto-Accepted by Rules:' : 'Auto-Skipped Reason:'}
                      </div>
                      <div className="text-[11px] opacity-90 mt-0.5 leading-snug">
                        {lastVerdict.reason}
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="py-8 text-center">
                <p className="text-sm font-semibold text-slate-700">Waiting for next incoming order...</p>
                <p className="text-xs text-slate-500 mt-1">Tap a preset above or enable auto-inflow</p>
                <button
                  type="button"
                  onClick={() => loadPreset(PRESET_ORDERS[0])}
                  className="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
                >
                  Generate New Order
                </button>
              </div>
            )}
          </div>

          {/* Map Simulation Background (Krishnanagar / Highway 312 as in Screenshot 1) */}
          <div className="relative flex-1 w-full bg-[#d6e9d6] overflow-hidden -mt-6">
            {/* Map Roads & Polyline Canvas */}
            <svg className="absolute inset-0 w-full h-full opacity-60">
              <path
                d="M 50 100 Q 120 180 180 140 T 320 220 T 380 340"
                fill="transparent"
                stroke="#1e293b"
                strokeWidth="4"
              />
              <path
                d="M 10 240 Q 140 200 240 280 T 370 240"
                fill="transparent"
                stroke="#64748b"
                strokeWidth="3"
                strokeDasharray="4 2"
              />
              {/* Pickup to Drop Polyline Route */}
              <path
                d="M 80 130 C 140 180, 200 210, 280 260"
                fill="transparent"
                stroke="#2563eb"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>

            {/* Map Place Markers */}
            <div className="absolute top-16 right-10 bg-white/90 border border-slate-300 rounded px-1.5 py-0.5 text-[9px] font-bold text-slate-800 shadow-sm">
              Highway 312
            </div>
            <div className="absolute top-24 right-4 bg-white/90 border border-slate-300 rounded px-1.5 py-0.5 text-[9px] font-bold text-slate-800 shadow-sm">
              Dakshinpara
            </div>
            <div className="absolute bottom-28 left-8 bg-white/90 border border-slate-300 rounded px-1.5 py-0.5 text-[9px] font-bold text-slate-800 shadow-sm">
              Itabaria Pickup
            </div>

            {/* Map Action Floating Pills (From Screenshot 1) */}
            <div className="absolute bottom-24 left-4 right-4 flex items-center justify-between pointer-events-auto">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-slate-800 text-xs font-bold shadow-md hover:bg-slate-50 border border-slate-200"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 text-rose-500" />
                  <span>Surge</span>
                </button>
                <button
                  type="button"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-slate-800 text-xs font-bold shadow-md hover:bg-slate-50 border border-slate-200"
                >
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  <span>Go to</span>
                </button>
                <button
                  type="button"
                  className="w-8 h-8 rounded-full bg-white text-slate-800 flex items-center justify-center shadow-md font-bold text-sm border border-slate-200"
                >
                  ···
                </button>
              </div>

              {/* Sound Toggle Button (Screenshot 1 Purple Sound Button) */}
              <button
                type="button"
                onClick={() => {
                  if (settings.soundAlerts) {
                    captainAudio.playIncomingAlert();
                  }
                }}
                className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg hover:bg-indigo-700 active:scale-95"
                title="Audio Notification Speaker"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Actions Scroll Wheels (From Screenshot 1) */}
          <div className="relative z-20 bg-white border-t border-slate-100 px-4 py-2 flex items-center gap-4 overflow-x-auto no-scrollbar">
            <div className="flex flex-col items-center shrink-0">
              <div className="w-11 h-11 rounded-full bg-amber-100 border-2 border-amber-500 flex items-center justify-center text-sm font-bold shadow-sm">
                🛵
              </div>
              <span className="text-[10px] font-semibold text-slate-700 mt-1">Follow</span>
            </div>
            <div className="flex flex-col items-center shrink-0">
              <div className="w-11 h-11 rounded-full bg-blue-100 border-2 border-blue-500 flex items-center justify-center text-[10px] font-extrabold text-blue-700 shadow-sm">
                ₹2000
              </div>
              <span className="text-[10px] font-semibold text-slate-700 mt-1">Refer</span>
            </div>
            <div className="flex flex-col items-center shrink-0">
              <div className="w-11 h-11 rounded-full bg-amber-100 border-2 border-amber-500 flex items-center justify-center text-sm font-bold shadow-sm">
                ⚡
              </div>
              <span className="text-[10px] font-semibold text-slate-700 mt-1">Auto Boost</span>
            </div>
            <div className="flex flex-col items-center shrink-0">
              <div className="w-11 h-11 rounded-full bg-emerald-100 border-2 border-emerald-500 flex items-center justify-center text-sm font-bold shadow-sm">
                👛
              </div>
              <span className="text-[10px] font-semibold text-slate-700 mt-1">Wallet</span>
            </div>
          </div>

          {/* Bottom Rapido Captain Tab Bar (From Screenshot 1) */}
          <div className="relative z-20 bg-white border-t border-slate-200 px-6 py-2 flex items-center justify-around">
            <button
              type="button"
              className="flex flex-col items-center text-slate-900 font-bold"
            >
              <div className="text-lg">🏠</div>
              <span className="text-[11px]">Home</span>
            </button>
            <button
              type="button"
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#ffc700] text-slate-950 font-bold shadow-sm"
            >
              <span className="w-4 h-4 rounded-full bg-slate-950 text-white text-[10px] flex items-center justify-center font-mono">
                1
              </span>
              <span className="text-xs">Orders</span>
            </button>
          </div>

          {/* Accepted Celebration Banner (Screenshot 2: Step 3) */}
          {showAcceptedBanner && (
            <div className="absolute inset-x-4 top-20 z-40 bg-white rounded-3xl p-5 shadow-2xl border-2 border-emerald-500 text-center animate-in fade-in zoom-in duration-300">
              <div className="w-14 h-14 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto mb-2 shadow-lg shadow-emerald-500/40">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>
              <h4 className="text-lg font-black text-slate-950">Ride Accepted!</h4>
              <p className="text-xs text-slate-600 mt-1">
                Enjoy your ride &amp; earn safely 🛵🎉
              </p>
              <button
                type="button"
                onClick={() => setShowAcceptedBanner(false)}
                className="mt-3 px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
              >
                Dismiss
              </button>
            </div>
          )}

        </div>
      </div>

      {/* Simulator helper controls */}
      <div className="mt-3 flex items-center gap-4 text-xs text-slate-400">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoSimulateInterval}
            onChange={(e) => setAutoSimulateInterval(e.target.checked)}
            className="rounded border-slate-700 text-amber-500 focus:ring-0"
          />
          <span>Auto-generate orders every 9s</span>
        </label>
        <span>·</span>
        <button
          type="button"
          onClick={() => {
            if (currentOrder) {
              loadPreset(currentOrder);
            }
          }}
          className="hover:text-slate-200 underline"
        >
          Re-test current order
        </button>
      </div>
    </div>
  );
};
