/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FilterSettings {
  minFare: number; // e.g. 40 rupees
  maxPickupDistance: number; // e.g. 1.0 km
  allowShareRide: boolean; // toggle for share/pool rides
  includeCashBonus: boolean; // include cash tips/incentives in min fare check
  autoAcceptDelayMs: number; // delay before auto-tapping Accept (0ms, 300ms, etc.)
  vehicleTypes: {
    bike: boolean;
    toto: boolean;
    auto: boolean;
    parcel: boolean;
  };
  soundAlerts: boolean;
  voiceLanguage: 'en' | 'hi' | 'bn'; // English, Hindi, Bengali
  wakeScreenOnOrder: boolean; // Auto-wake phone screen if asleep/locked
  keepScreenAwake: boolean; // Prevent screen timeout while assistant is active
  bypassLockScreen: boolean; // Dismiss keyguard/lock screen for instant accept
}

export type OrderDecision = 'accepted' | 'rejected' | 'pending' | 'timeout';

export interface OrderItem {
  id: string;
  vehicleType: string;
  fareBase: number;
  fareBonus: number;
  paymentMode: 'Cash' | 'Online';
  pickupDistance: number; // km
  pickupAddress: string;
  dropDistance: number; // km
  dropAddress: string;
  isShare: boolean;
  status: OrderDecision;
  decisionReason?: string;
  timestamp: number;
  customerName?: string;
  durationMinutes?: number;
  netPayout?: number;
}

export interface CaptainStats {
  totalOrders: number;
  acceptedOrders: number;
  rejectedOrders: number;
  totalEarnings: number;
  timeSavedSeconds: number;
}

export interface PermissionState {
  accessibilityService: boolean;
  displayOverApps: boolean;
  batteryOptimizationIgnored: boolean;
  wakeLockPermission: boolean;
  drawOverLockScreen: boolean;
}
