/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Play, Square, Sliders, Smartphone, CheckSquare, History, 
  Code2, Image as ImageIcon, Volume2, VolumeX, Shield, Zap,
  CheckCircle2, AlertTriangle, ExternalLink, IndianRupee, MapPin, Users
} from 'lucide-react';
import { FilterSettings, OrderItem, CaptainStats, PermissionState } from './types/captain';
import { PRESET_ORDERS, EvaluationResult } from './utils/orderEvaluator';
import { PhoneSimulator } from './components/PhoneSimulator';
import { FilterSettingsView } from './components/FilterSettings';
import { PermissionsGuide } from './components/PermissionsGuide';
import { AndroidCodeExporter } from './components/AndroidCodeExporter';
import { AcceptedOrdersHistory } from './components/AcceptedOrdersHistory';
import { FloatingButton } from './components/FloatingButton';
import { OriginalScreenshotsModal } from './components/OriginalScreenshotsModal';
import { captainAudio } from './utils/audio';

const DEFAULT_SETTINGS: FilterSettings = {
  minFare: 40, // 40 rupees as requested
  maxPickupDistance: 1.0, // 1.0 km as requested
  allowShareRide: false, // share ride switch toggle
  includeCashBonus: true, // count cash bonus
  autoAcceptDelayMs: 250, // fast automated tap
  vehicleTypes: {
    bike: true,
    toto: true,
    auto: true,
    parcel: true,
  },
  soundAlerts: true,
  voiceLanguage: 'en', // Voice Assistant in English as requested
  wakeScreenOnOrder: true, // Auto wake screen in sleep mode
  keepScreenAwake: true, // Keep screen awake on bike mount
  bypassLockScreen: true, // Dismiss keyguard/lock screen
};

const DEFAULT_STATS: CaptainStats = {
  totalOrders: 6,
  acceptedOrders: 4,
  rejectedOrders: 2,
  totalEarnings: 428,
  timeSavedSeconds: 210,
};

const DEFAULT_PERMISSIONS: PermissionState = {
  accessibilityService: true,
  displayOverApps: true,
  batteryOptimizationIgnored: true,
  wakeLockPermission: true,
  drawOverLockScreen: true,
};

export default function App() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'simulator' | 'filters' | 'permissions' | 'history' | 'code'>('simulator');

  // Assistant State
  const [isServiceRunning, setIsServiceRunning] = useState<boolean>(true);
  const [showFloatingBubble, setShowFloatingBubble] = useState<boolean>(true);
  const [showScreenshotsModal, setShowScreenshotsModal] = useState<boolean>(false);

  // Settings
  const [settings, setSettings] = useState<FilterSettings>(() => {
    try {
      const saved = localStorage.getItem('rapido_filters');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          voiceLanguage: 'en',
          wakeScreenOnOrder: true,
          keepScreenAwake: true,
          bypassLockScreen: true,
        };
      }
      return DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Permissions
  const [permissions, setPermissions] = useState<PermissionState>(() => {
    try {
      const saved = localStorage.getItem('rapido_permissions');
      return saved ? JSON.parse(saved) : DEFAULT_PERMISSIONS;
    } catch {
      return DEFAULT_PERMISSIONS;
    }
  });

  // Stats
  const [stats, setStats] = useState<CaptainStats>(() => {
    try {
      const saved = localStorage.getItem('rapido_stats');
      return saved ? JSON.parse(saved) : DEFAULT_STATS;
    } catch {
      return DEFAULT_STATS;
    }
  });

  // Order history seeded with realistic accepted rides (including Screenshot 1)
  const [orderHistory, setOrderHistory] = useState<OrderItem[]>(() => [
    {
      id: 'RAP-90821',
      vehicleType: 'Auto',
      fareBase: 121,
      fareBonus: 18,
      paymentMode: 'Cash',
      pickupDistance: 0.9,
      pickupAddress: 'Itabaria - Mahishnengra, West Bengal 741103, India',
      dropDistance: 10.5,
      dropAddress: 'KN Station - Krishnanagar Railway Station, Krishnanagar, West Bengal',
      isShare: false,
      status: 'accepted',
      decisionReason: 'Auto-Accepted: Fare ₹139 (≥ ₹40) and Pickup 0.9 km (≤ 1.0 km)',
      timestamp: Date.now() - 1000 * 60 * 18,
    },
    {
      id: 'RAP-90764',
      vehicleType: 'Bike',
      fareBase: 58,
      fareBonus: 10,
      paymentMode: 'Cash',
      pickupDistance: 0.5,
      pickupAddress: 'DLF Cyber City Gateway, Tower B',
      dropDistance: 4.8,
      dropAddress: 'City Centre Mall, North Gate, Salt Lake',
      isShare: false,
      status: 'accepted',
      decisionReason: 'Auto-Accepted: Fare ₹68 (≥ ₹40) and Pickup 0.5 km (≤ 1.0 km)',
      timestamp: Date.now() - 1000 * 60 * 55,
    },
    {
      id: 'RAP-90612',
      vehicleType: 'Auto',
      fareBase: 145,
      fareBonus: 20,
      paymentMode: 'Online',
      pickupDistance: 0.8,
      pickupAddress: 'Karunamoyee Bus Terminus, Salt Lake',
      dropDistance: 8.2,
      dropAddress: 'Howrah Station Platform 1 Cab Bay',
      isShare: false,
      status: 'accepted',
      decisionReason: 'Auto-Accepted: Fare ₹165 (≥ ₹40) and Pickup 0.8 km (≤ 1.0 km)',
      timestamp: Date.now() - 1000 * 60 * 120,
    },
    {
      id: 'RAP-90544',
      vehicleType: 'Auto',
      fareBase: 66,
      fareBonus: 0,
      paymentMode: 'Cash',
      pickupDistance: 0.6,
      pickupAddress: 'Krishnanagar Post Office, High Street',
      dropDistance: 4.2,
      dropAddress: 'Bethuadahari Bus Stand Crossing',
      isShare: false,
      status: 'accepted',
      decisionReason: 'Auto-Accepted: Fare ₹66 (≥ ₹40) and Pickup 0.6 km (≤ 1.0 km)',
      timestamp: Date.now() - 1000 * 60 * 240,
    },
    {
      id: 'RAP-90410',
      vehicleType: 'Bike',
      fareBase: 35,
      fareBonus: 0,
      paymentMode: 'Cash',
      pickupDistance: 0.7,
      pickupAddress: 'Sector 5 Metro Gate 2',
      dropDistance: 2.1,
      dropAddress: 'College More, Salt Lake',
      isShare: false,
      status: 'rejected',
      decisionReason: 'Skipped: Fare ₹35 is below your ₹40 minimum filter',
      timestamp: Date.now() - 1000 * 60 * 290,
    },
  ]);

  // Sync settings to localStorage
  useEffect(() => {
    localStorage.setItem('rapido_filters', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('rapido_permissions', JSON.stringify(permissions));
  }, [permissions]);

  useEffect(() => {
    localStorage.setItem('rapido_stats', JSON.stringify(stats));
  }, [stats]);

  // Handle order processing from simulator
  const handleOrderProcessed = (order: OrderItem, result: EvaluationResult) => {
    setOrderHistory((prev) => [order, ...prev.slice(0, 49)]);

    setStats((prev) => {
      const isAccepted = result.accept;
      const fareToAdd = isAccepted
        ? settings.includeCashBonus
          ? order.fareBase + order.fareBonus
          : order.fareBase
        : 0;

      return {
        totalOrders: prev.totalOrders + 1,
        acceptedOrders: prev.acceptedOrders + (isAccepted ? 1 : 0),
        rejectedOrders: prev.rejectedOrders + (isAccepted ? 0 : 1),
        totalEarnings: prev.totalEarnings + fareToAdd,
        timeSavedSeconds: prev.timeSavedSeconds + 20,
      };
    });
  };

  const handleToggleRunning = () => {
    setIsServiceRunning((prev) => !prev);
  };

  const handleTogglePermission = (key: keyof PermissionState) => {
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleGrantAllPermissions = () => {
    setPermissions((prev) => ({
      ...prev,
      accessibilityService: true,
      displayOverApps: true,
      batteryOptimizationIgnored: true,
      wakeLockPermission: true,
      drawOverLockScreen: true,
    }));
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrderHistory((prev) => {
      const target = prev.find((o) => o.id === orderId);
      if (target && target.status === 'accepted') {
        const fareToSub = settings.includeCashBonus ? target.fareBase + target.fareBonus : target.fareBase;
        setStats((s) => ({
          ...s,
          acceptedOrders: Math.max(0, s.acceptedOrders - 1),
          totalEarnings: Math.max(0, s.totalEarnings - fareToSub),
        }));
      }
      return prev.filter((o) => o.id !== orderId);
    });
  };

  const handleSimulateAcceptedRide = () => {
    const sampleDestinations = [
      {
        vehicle: 'Auto',
        pickup: 'Krishnanagar Ghurni Chowrasta, West Bengal',
        drop: 'Bethuadahari Railway Station, Nadia',
        fareBase: 95,
        fareBonus: 15,
        pickupKm: 0.6,
        dropKm: 7.4,
      },
      {
        vehicle: 'Bike',
        pickup: 'Shantipur Station Road, West Bengal',
        drop: 'Ranaghat Court More, Nadia',
        fareBase: 65,
        fareBonus: 10,
        pickupKm: 0.4,
        dropKm: 5.1,
      },
      {
        vehicle: 'Auto',
        pickup: 'Salt Lake Karunamoyee Bus Bay, Kolkata',
        drop: 'Sealdah Railway Station Main Gate, Kolkata',
        fareBase: 135,
        fareBonus: 20,
        pickupKm: 0.8,
        dropKm: 9.2,
      },
      {
        vehicle: 'Auto',
        pickup: 'Itabaria Market, West Bengal',
        drop: 'Krishnanagar Government College Gate',
        fareBase: 80,
        fareBonus: 12,
        pickupKm: 0.7,
        dropKm: 6.0,
      },
    ];

    const pick = sampleDestinations[Math.floor(Math.random() * sampleDestinations.length)];
    const totalFare = pick.fareBase + pick.fareBonus;
    const newRide: OrderItem = {
      id: `RAP-${Math.floor(10000 + Math.random() * 90000)}`,
      vehicleType: pick.vehicle,
      fareBase: pick.fareBase,
      fareBonus: pick.fareBonus,
      paymentMode: Math.random() > 0.3 ? 'Cash' : 'Online',
      pickupDistance: pick.pickupKm,
      pickupAddress: pick.pickup,
      dropDistance: pick.dropKm,
      dropAddress: pick.drop,
      isShare: false,
      status: 'accepted',
      decisionReason: `Auto-Accepted: Fare ₹${totalFare} (≥ ₹${settings.minFare}) and Pickup ${pick.pickupKm} km (≤ ${settings.maxPickupDistance} km)`,
      timestamp: Date.now(),
    };

    setOrderHistory((prev) => [newRide, ...prev]);
    setStats((prev) => ({
      ...prev,
      totalOrders: prev.totalOrders + 1,
      acceptedOrders: prev.acceptedOrders + 1,
      totalEarnings: prev.totalEarnings + totalFare,
      timeSavedSeconds: prev.timeSavedSeconds + 25,
    }));

    if (settings.soundAlerts) {
      captainAudio.playAcceptedCashChime();
      if (settings.voiceLanguage === 'hi') {
        captainAudio.speakAnnouncement(`नया ऑर्डर स्वीकार किया गया। किराया ₹${totalFare}`, 'hi');
      } else if (settings.voiceLanguage === 'bn') {
        captainAudio.speakAnnouncement(`নতুন অর্ডার গ্রহণ করা হয়েছে। ভাড়া ₹${totalFare}`, 'bn');
      } else {
        captainAudio.speakAnnouncement(`New ride accepted. Fare ₹${totalFare}`, 'en');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Floating START / STOP Controller (Screenshot 4) */}
      {showFloatingBubble && (
        <FloatingButton
          isRunning={isServiceRunning}
          onToggleRunning={handleToggleRunning}
          settings={settings}
          onUpdateSettings={setSettings}
          acceptedCount={stats.acceptedOrders}
          totalEarnings={stats.totalEarnings}
        />
      )}

      {/* TOP BAR CONTRACT: Brand — 5 Nav Links — 1 Primary Action */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Title (Single line, display text) */}
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#ffc700] text-slate-950 font-black text-sm flex items-center justify-center shadow-md">
              ⚡
            </div>
            <div className="flex flex-col">
              <span className="text-base font-extrabold tracking-tight text-white leading-tight">
                Rapido Auto-Accept
              </span>
              <span className="text-[10px] text-amber-400 font-semibold leading-none">
                Captain Assistant
              </span>
            </div>
          </div>

          {/* Zone 2: Clean 5 Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-300">
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeTab === 'simulator' ? 'border-amber-400 text-amber-400' : 'border-transparent'
              }`}
            >
              Rapido Simulator
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('filters')}
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeTab === 'filters' ? 'border-amber-400 text-amber-400' : 'border-transparent'
              }`}
            >
              Filter Rules
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('permissions')}
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeTab === 'permissions' ? 'border-amber-400 text-amber-400' : 'border-transparent'
              }`}
            >
              3-Step Setup
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 flex items-center gap-1.5 ${
                activeTab === 'history' ? 'border-amber-400 text-amber-400' : 'border-transparent'
              }`}
            >
              <span>Accepted History</span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
                {stats.acceptedOrders}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                activeTab === 'code' ? 'border-amber-400 text-amber-400' : 'border-transparent'
              }`}
            >
              Android Code
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action (Reference Photos / Gallery) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setShowScreenshotsModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Reference Photos</span>
              <span className="sm:hidden">Photos</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Bar below header */}
        <div className="md:hidden flex items-center justify-around border-t border-slate-800/80 px-2 py-1.5 text-[11px] font-semibold text-slate-400 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className={`px-2.5 py-1 rounded-lg ${activeTab === 'simulator' ? 'bg-amber-500/20 text-amber-400' : ''}`}
          >
            Simulator
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('filters')}
            className={`px-2.5 py-1 rounded-lg ${activeTab === 'filters' ? 'bg-amber-500/20 text-amber-400' : ''}`}
          >
            Filters
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('permissions')}
            className={`px-2.5 py-1 rounded-lg ${activeTab === 'permissions' ? 'bg-amber-500/20 text-amber-400' : ''}`}
          >
            3 Steps
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-2.5 py-1 rounded-lg flex items-center gap-1 ${activeTab === 'history' ? 'bg-amber-500/20 text-amber-400 font-bold' : ''}`}
          >
            <span>History</span>
            <span className="text-[9px] font-mono bg-emerald-500/20 text-emerald-400 px-1 rounded-full font-bold">
              {stats.acceptedOrders}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className={`px-2.5 py-1 rounded-lg ${activeTab === 'code' ? 'bg-amber-500/20 text-amber-400' : ''}`}
          >
            APK Code
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {/* Floating Bubble Quick Toggle and Service Banner */}
        <div className="mb-6 p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleRunning}
              className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-white transition-all shadow-md ${
                isServiceRunning
                  ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30 glow-active'
                  : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/30'
              }`}
              title={isServiceRunning ? 'Tap to Pause Service' : 'Tap to Start Service'}
            >
              {isServiceRunning ? <Square className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white translate-x-0.5" />}
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">
                  Assistant Service is {isServiceRunning ? 'RUNNING' : 'STOPPED'}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isServiceRunning
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isServiceRunning ? 'Active Screen Monitor' : 'Paused'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Active Rule:{' '}
                <strong className="text-amber-400">Min Fare ≥ ₹{settings.minFare}</strong> ·{' '}
                <strong className="text-cyan-400">Max Pickup ≤ {settings.maxPickupDistance} km</strong> ·{' '}
                <strong className={settings.allowShareRide ? 'text-emerald-400' : 'text-rose-400'}>
                  Share Ride: {settings.allowShareRide ? 'ON' : 'OFF'}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowFloatingBubble(!showFloatingBubble)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition-colors ${
                showFloatingBubble
                  ? 'bg-slate-800 border-slate-700 text-slate-200'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              Floating Bubble: {showFloatingBubble ? 'Visible' : 'Hidden'}
            </button>
          </div>
        </div>

        {/* Tab 1: Simulator View */}
        {activeTab === 'simulator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Phone Screen Mockup */}
            <div className="lg:col-span-6 flex justify-center">
              <PhoneSimulator
                settings={settings}
                isServiceRunning={isServiceRunning}
                onOrderProcessed={handleOrderProcessed}
                onToggleService={handleToggleRunning}
              />
            </div>

            {/* Right Column: Live Telemetry, Quick Settings & Decision Rules */}
            <div className="lg:col-span-6 space-y-6">
              {/* How it works banner (Screenshot 2 summary) */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Smart Ride Detection Workflow
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] font-black text-amber-400 block">STEP 1</span>
                    <span className="text-xs font-bold text-slate-200 block mt-1">Ride Popup</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Order appears</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] font-black text-cyan-400 block">STEP 2</span>
                    <span className="text-xs font-bold text-slate-200 block mt-1">Scan &amp; Filter</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Check fare &amp; km</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] font-black text-emerald-400 block">STEP 3</span>
                    <span className="text-xs font-bold text-slate-200 block mt-1">Instant Tap</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Auto-click Accept</span>
                  </div>
                </div>
              </div>

              {/* Active Filter Criteria Card */}
              <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-amber-400" />
                    <span>Your Active Filter Rules</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('filters')}
                    className="text-xs text-amber-400 hover:underline font-semibold"
                  >
                    Edit All Filters →
                  </button>
                </div>

                <div className="space-y-2.5">
                  {/* Fare Rule */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <IndianRupee className="w-4 h-4 text-amber-400" />
                      <div>
                        <span className="text-xs font-bold text-slate-200">Minimum Ride Fare</span>
                        <span className="text-[11px] text-slate-400 block">
                          ₹{settings.minFare} or higher accepted, ₹{settings.minFare - 1} skipped
                        </span>
                      </div>
                    </div>
                    <span className="text-base font-black text-amber-400 font-mono">
                      ≥ ₹{settings.minFare}
                    </span>
                  </div>

                  {/* Pickup Distance Rule */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-cyan-400" />
                      <div>
                        <span className="text-xs font-bold text-slate-200">Max Pickup Distance</span>
                        <span className="text-[11px] text-slate-400 block">
                          ≤ {settings.maxPickupDistance} km accepted, {(settings.maxPickupDistance + 0.2).toFixed(1)} km skipped
                        </span>
                      </div>
                    </div>
                    <span className="text-base font-black text-cyan-400 font-mono">
                      ≤ {settings.maxPickupDistance} km
                    </span>
                  </div>

                  {/* Share Ride Rule */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <Users className="w-4 h-4 text-purple-400" />
                      <div>
                        <span className="text-xs font-bold text-slate-200">Share / Pool Rides</span>
                        <span className="text-[11px] text-slate-400 block">
                          {settings.allowShareRide ? 'Share rides will be accepted' : 'Share rides will be ignored'}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold px-2 py-1 rounded-lg ${
                        settings.allowShareRide
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {settings.allowShareRide ? 'ON' : 'OFF'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Real-Time Session Statistics Strip */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                  <span className="text-xs text-slate-400 block">Accepted Rides Today</span>
                  <span className="text-2xl font-black text-emerald-400 font-mono mt-1 block">
                    {stats.acceptedOrders}
                  </span>
                  <span className="text-[10px] text-slate-500">Auto-tapped without delay</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                  <span className="text-xs text-slate-400 block">Estimated Earnings</span>
                  <span className="text-2xl font-black text-amber-400 font-mono mt-1 block">
                    ₹{stats.totalEarnings}
                  </span>
                  <span className="text-[10px] text-slate-500">From accepted rides</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Filter Settings */}
        {activeTab === 'filters' && (
          <FilterSettingsView
            settings={settings}
            onChange={setSettings}
            onResetDefaults={() => setSettings(DEFAULT_SETTINGS)}
          />
        )}

        {/* Tab 3: Permissions 3-Step Setup */}
        {activeTab === 'permissions' && (
          <PermissionsGuide
            permissions={permissions}
            onTogglePermission={handleTogglePermission}
            onGrantAll={handleGrantAllPermissions}
            onAllDone={() => setActiveTab('simulator')}
          />
        )}

        {/* Tab 4: Accepted Orders History */}
        {activeTab === 'history' && (
          <AcceptedOrdersHistory
            orders={orderHistory}
            stats={stats}
            onClearHistory={() => setOrderHistory([])}
            onDeleteOrder={handleDeleteOrder}
            onSimulateAcceptedRide={handleSimulateAcceptedRide}
          />
        )}

        {/* Tab 5: Android Source Code */}
        {activeTab === 'code' && <AndroidCodeExporter />}
      </main>

      {/* Modal for 4 reference screenshots */}
      <OriginalScreenshotsModal
        isOpen={showScreenshotsModal}
        onClose={() => setShowScreenshotsModal(false)}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 py-4 px-6 text-center text-xs text-slate-500">
        Rapido Captain Auto-Accept Assistant · Built for Indian Bike, Toto &amp; Auto Captains · All rights reserved
      </footer>
    </div>
  );
}
