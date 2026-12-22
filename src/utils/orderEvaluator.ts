/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FilterSettings, OrderItem } from '../types/captain';

export interface EvaluationResult {
  accept: boolean;
  reason: string;
  details: {
    farePass: boolean;
    pickupPass: boolean;
    sharePass: boolean;
    vehiclePass: boolean;
    calculatedFare: number;
  };
}

export function evaluateOrder(order: OrderItem, settings: FilterSettings): EvaluationResult {
  // 1. Calculate fare
  const calculatedFare = settings.includeCashBonus 
    ? order.fareBase + order.fareBonus 
    : order.fareBase;

  const farePass = calculatedFare >= settings.minFare;
  const pickupPass = order.pickupDistance <= settings.maxPickupDistance;
  
  // 2. Share ride rule
  // If order is share and share is turned OFF, reject
  const sharePass = !order.isShare || settings.allowShareRide;

  // 3. Vehicle type check
  const vTypeLower = order.vehicleType.toLowerCase();
  let vehiclePass = true;
  if (vTypeLower.includes('toto') && !settings.vehicleTypes.toto) vehiclePass = false;
  if (vTypeLower.includes('bike') && !settings.vehicleTypes.bike) vehiclePass = false;
  if (vTypeLower.includes('auto') && !settings.vehicleTypes.auto) vehiclePass = false;
  if (vTypeLower.includes('parcel') && !settings.vehicleTypes.parcel) vehiclePass = false;

  // Determine overall outcome and clear descriptive reason
  if (!sharePass) {
    return {
      accept: false,
      reason: `Share Ride switch is OFF (Order is a Share ride)`,
      details: { farePass, pickupPass, sharePass, vehiclePass, calculatedFare }
    };
  }

  if (!farePass) {
    return {
      accept: false,
      reason: `Fare ₹${calculatedFare} is below your ₹${settings.minFare} minimum filter`,
      details: { farePass, pickupPass, sharePass, vehiclePass, calculatedFare }
    };
  }

  if (!pickupPass) {
    return {
      accept: false,
      reason: `Pickup distance ${order.pickupDistance} km exceeds your ${settings.maxPickupDistance} km limit`,
      details: { farePass, pickupPass, sharePass, vehiclePass, calculatedFare }
    };
  }

  if (!vehiclePass) {
    return {
      accept: false,
      reason: `${order.vehicleType} is disabled in vehicle preferences`,
      details: { farePass, pickupPass, sharePass, vehiclePass, calculatedFare }
    };
  }

  return {
    accept: true,
    reason: `All filters PASSED! Fare ₹${calculatedFare} >= ₹${settings.minFare}, Pickup ${order.pickupDistance} km <= ${settings.maxPickupDistance} km`,
    details: { farePass, pickupPass, sharePass, vehiclePass, calculatedFare }
  };
}

// Preset orders for simulation
export const PRESET_ORDERS: OrderItem[] = [
  {
    id: 'ord-screen-1',
    vehicleType: 'Toto (e rick)',
    fareBase: 121,
    fareBonus: 18,
    paymentMode: 'Cash',
    pickupDistance: 1.4,
    pickupAddress: 'Itabaria - Mahishnengra, West Bengal 741103, India',
    dropDistance: 10.5,
    dropAddress: 'KN Station - Krishnanagar Railway Station, Krishnanagar, West Bengal, India',
    isShare: false,
    status: 'pending',
    timestamp: Date.now(),
  },
  {
    id: 'ord-low-fare',
    vehicleType: 'Bike',
    fareBase: 35,
    fareBonus: 0,
    paymentMode: 'Cash',
    pickupDistance: 0.8,
    pickupAddress: 'Sector 5 Metro Station, Salt Lake, Kolkata',
    dropDistance: 3.2,
    dropAddress: 'College More, Salt Lake, Kolkata',
    isShare: false,
    status: 'pending',
    timestamp: Date.now(),
  },
  {
    id: 'ord-high-quick',
    vehicleType: 'Bike',
    fareBase: 58,
    fareBonus: 10,
    paymentMode: 'Cash',
    pickupDistance: 0.5,
    pickupAddress: 'DLF Cyber City Gateway, Tower B',
    dropDistance: 4.8,
    dropAddress: 'City Centre Mall, North Gate',
    isShare: false,
    status: 'pending',
    timestamp: Date.now(),
  },
  {
    id: 'ord-share-ride',
    vehicleType: 'Share Ride',
    fareBase: 44,
    fareBonus: 5,
    paymentMode: 'Cash',
    pickupDistance: 0.9,
    pickupAddress: 'Ruby General Hospital, EM Bypass',
    dropDistance: 5.6,
    dropAddress: 'Gariahat Market Crossing',
    isShare: true,
    status: 'pending',
    timestamp: Date.now(),
  },
  {
    id: 'ord-far-pickup',
    vehicleType: 'Auto',
    fareBase: 145,
    fareBonus: 15,
    paymentMode: 'Cash',
    pickupDistance: 2.2,
    pickupAddress: 'Airport Gate 2, VIP Road',
    dropDistance: 12.0,
    dropAddress: 'Howrah Station Platform 1',
    isShare: false,
    status: 'pending',
    timestamp: Date.now(),
  }
];
