/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  CheckCircle2, IndianRupee, MapPin, Calendar, Clock, 
  Search, Filter, Download, Trash2, Printer, ExternalLink,
  ChevronRight, Bike, Car, ArrowUpRight, ShieldCheck,
  Zap, Receipt, X, PlusCircle, RefreshCw
} from 'lucide-react';
import { OrderItem, CaptainStats } from '../types/captain';

interface AcceptedOrdersHistoryProps {
  orders: OrderItem[];
  stats: CaptainStats;
  onClearHistory: () => void;
  onDeleteOrder: (orderId: string) => void;
  onSimulateAcceptedRide: () => void;
}

export const AcceptedOrdersHistory: React.FC<AcceptedOrdersHistoryProps> = ({
  orders,
  stats,
  onClearHistory,
  onDeleteOrder,
  onSimulateAcceptedRide,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTimeFilter, setSelectedTimeFilter] = useState<'all' | 'today' | 'yesterday' | 'week'>('all');
  const [selectedVehicle, setSelectedVehicle] = useState<string>('all');
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState<OrderItem | null>(null);
  const [viewMode, setViewMode] = useState<'accepted_only' | 'all_audit'>('accepted_only');

  // Filter orders
  const acceptedOrders = useMemo(() => {
    return orders.filter((o) => o.status === 'accepted');
  }, [orders]);

  const displayedOrders = useMemo(() => {
    let list = viewMode === 'accepted_only' ? acceptedOrders : orders;

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (o) =>
          o.pickupAddress.toLowerCase().includes(q) ||
          o.dropAddress.toLowerCase().includes(q) ||
          o.vehicleType.toLowerCase().includes(q) ||
          o.id.toLowerCase().includes(q)
      );
    }

    // Vehicle filter
    if (selectedVehicle !== 'all') {
      list = list.filter((o) => o.vehicleType.toLowerCase().includes(selectedVehicle.toLowerCase()));
    }

    // Time filter
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    if (selectedTimeFilter === 'today') {
      list = list.filter((o) => now - o.timestamp < oneDay);
    } else if (selectedTimeFilter === 'yesterday') {
      list = list.filter((o) => now - o.timestamp >= oneDay && now - o.timestamp < 2 * oneDay);
    } else if (selectedTimeFilter === 'week') {
      list = list.filter((o) => now - o.timestamp < 7 * oneDay);
    }

    return list;
  }, [orders, acceptedOrders, viewMode, searchQuery, selectedVehicle, selectedTimeFilter]);

  // Aggregate stats for accepted orders
  const acceptedStats = useMemo(() => {
    const totalEarnings = acceptedOrders.reduce((acc, o) => acc + (o.fareBase + o.fareBonus), 0);
    const totalDistance = acceptedOrders.reduce((acc, o) => acc + (o.dropDistance || 0), 0);
    const totalCash = acceptedOrders
      .filter((o) => o.paymentMode === 'Cash')
      .reduce((acc, o) => acc + (o.fareBase + o.fareBonus), 0);
    const avgFare = acceptedOrders.length > 0 ? Math.round(totalEarnings / acceptedOrders.length) : 0;
    const avgPickup = acceptedOrders.length > 0
      ? (acceptedOrders.reduce((acc, o) => acc + o.pickupDistance, 0) / acceptedOrders.length).toFixed(1)
      : '0.0';

    return {
      totalEarnings,
      totalDistance: totalDistance.toFixed(1),
      totalCash,
      totalOnline: totalEarnings - totalCash,
      avgFare,
      avgPickup,
      count: acceptedOrders.length,
    };
  }, [acceptedOrders]);

  // CSV Export for accepted orders
  const exportAcceptedCSV = () => {
    if (acceptedOrders.length === 0) return;
    const header = 'Time,Ride ID,Vehicle,Base Fare (INR),Cash Bonus (INR),Total Fare (INR),Payment Mode,Pickup Km,Pickup Address,Drop Km,Drop Address,Status\n';
    const rows = acceptedOrders
      .map(
        (o) =>
          `"${new Date(o.timestamp).toLocaleString()}","${o.id}","${o.vehicleType}",${o.fareBase},${o.fareBonus},${o.fareBase + o.fareBonus},"${o.paymentMode}",${o.pickupDistance},"${o.pickupAddress.replace(/"/g, '""')}",${o.dropDistance},"${o.dropAddress.replace(/"/g, '""')}","${o.status}"`
      )
      .join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rapido_Captain_Accepted_Rides_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Main Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-100 flex items-center gap-2">
                <span>Accepted Orders History</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {acceptedOrders.length} Rides
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                All rides automatically accepted by your Assistant with earnings &amp; routes
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onSimulateAcceptedRide}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-md active:scale-95"
            title="Instantly generate & auto-accept a test ride"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Simulate Accepted Ride</span>
          </button>

          {acceptedOrders.length > 0 && (
            <>
              <button
                type="button"
                onClick={exportAcceptedCSV}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 text-xs font-semibold transition-colors"
                title="Download CSV spreadsheet"
              >
                <Download className="w-3.5 h-3.5 text-slate-400" />
                <span>Export CSV</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 text-xs font-semibold transition-colors"
                title="Print statement"
              >
                <Printer className="w-3.5 h-3.5 text-slate-400" />
                <span>Print</span>
              </button>

              <button
                type="button"
                onClick={onClearHistory}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-rose-500/10 text-rose-400 text-xs font-semibold transition-colors"
                title="Clear all order history"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* KPI Stats Strip for Accepted Orders */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-amber-400 block font-semibold">Total Accepted Earnings</span>
          <span className="text-3xl font-black text-amber-400 font-mono mt-1 block">
            ₹{acceptedStats.totalEarnings}
          </span>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
            <span className="text-emerald-400 font-bold">₹{acceptedStats.totalCash} Cash</span>
            <span>·</span>
            <span>₹{acceptedStats.totalOnline} Online</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-emerald-400 block font-semibold">Rides Auto-Accepted</span>
          <span className="text-3xl font-black text-emerald-400 font-mono mt-1 block">
            {acceptedStats.count}
          </span>
          <span className="text-[10px] text-slate-500 block mt-1">
            Avg. ₹{acceptedStats.avgFare} / ride
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-cyan-400 block font-semibold">Total Trip Distance</span>
          <span className="text-3xl font-black text-cyan-400 font-mono mt-1 block">
            {acceptedStats.totalDistance} <span className="text-base font-normal">km</span>
          </span>
          <span className="text-[10px] text-slate-500 block mt-1">
            Avg. pickup {acceptedStats.avgPickup} km
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-purple-400 block font-semibold">Auto-Accept Success</span>
          <span className="text-3xl font-black text-purple-400 font-mono mt-1 block">
            100%
          </span>
          <span className="text-[10px] text-slate-500 block mt-1">
            Instant blitz tap (&lt;300ms)
          </span>
        </div>
      </div>

      {/* View Mode Selector Tabs & Search Filter Bar */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Segmented View Mode */}
          <div className="flex items-center gap-1 p-1 bg-slate-950/80 rounded-xl border border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('accepted_only')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                viewMode === 'accepted_only'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Accepted Rides ({acceptedOrders.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all_audit')}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                viewMode === 'all_audit'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <span>All History &amp; Skipped ({orders.length})</span>
            </button>
          </div>

          {/* Search Input */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by pickup or drop location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Chips Bar (Time & Vehicle) */}
        <div className="flex items-center gap-4 flex-wrap pt-1 border-t border-slate-800/60 text-xs">
          {/* Time Filter Chips */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px] font-semibold mr-1">Time:</span>
            {[
              { id: 'all', label: 'All Time' },
              { id: 'today', label: 'Today' },
              { id: 'yesterday', label: 'Yesterday' },
              { id: 'week', label: 'Last 7 Days' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTimeFilter(t.id as typeof selectedTimeFilter)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  selectedTimeFilter === t.id
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold'
                    : 'bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <span className="text-slate-700 hidden sm:inline">|</span>

          {/* Vehicle Filter Chips */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-400 text-[11px] font-semibold mr-1">Vehicle:</span>
            {[
              { id: 'all', label: 'All' },
              { id: 'toto', label: 'Toto' },
              { id: 'bike', label: 'Bike' },
              { id: 'auto', label: 'Auto' },
              { id: 'share', label: 'Share' },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedVehicle(v.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  selectedVehicle === v.id
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-bold'
                    : 'bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {displayedOrders.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-200">No accepted orders found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery || selectedVehicle !== 'all' || selectedTimeFilter !== 'all'
                ? 'Try adjusting your search query or vehicle filters.'
                : 'Turn on the assistant and accept orders in the Rapido Simulator, or click below to add a sample accepted ride!'}
            </p>
            <button
              type="button"
              onClick={onSimulateAcceptedRide}
              className="mt-2 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition-colors"
            >
              Add Sample Accepted Order
            </button>
          </div>
        ) : (
          displayedOrders.map((ord) => {
            const isAccepted = ord.status === 'accepted';
            const totalFare = ord.fareBase + ord.fareBonus;
            const formattedDate = new Date(ord.timestamp).toLocaleDateString([], {
              month: 'short',
              day: 'numeric',
            });
            const formattedTime = new Date(ord.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={ord.id}
                className={`p-5 rounded-2xl border transition-all ${
                  isAccepted
                    ? 'bg-slate-900/90 border-slate-800 hover:border-emerald-500/50 shadow-lg'
                    : 'bg-slate-900/50 border-slate-800/80'
                }`}
              >
                {/* Top Row: Vehicle, ID, Fare, Time */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
                  <div className="flex items-center gap-3">
                    {/* Vehicle Type Icon */}
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center text-lg shadow-sm border ${
                        isAccepted
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                      }`}
                    >
                      {ord.vehicleType.toLowerCase().includes('toto') ? (
                        '🛺'
                      ) : ord.vehicleType.toLowerCase().includes('bike') ? (
                        '🛵'
                      ) : ord.vehicleType.toLowerCase().includes('auto') ? (
                        '🛺'
                      ) : (
                        '📦'
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-extrabold text-white">
                          {ord.vehicleType}
                        </span>
                        {ord.isShare && (
                          <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded font-black border border-purple-500/30">
                            SHARE
                          </span>
                        )}
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isAccepted
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          }`}
                        >
                          {isAccepted ? 'ACCEPTED' : 'SKIPPED'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 font-mono">
                        <span>{formattedDate}, {formattedTime}</span>
                        <span>·</span>
                        <span className="text-slate-500 text-[11px]">ID: {ord.id}</span>
                      </div>
                    </div>
                  </div>

                  {/* Fare Display */}
                  <div className="flex items-baseline sm:flex-col sm:items-end justify-between gap-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-black text-amber-400 font-mono">
                        ₹{totalFare}
                      </span>
                      {ord.fareBonus > 0 && (
                        <span className="text-xs text-emerald-400 font-mono font-bold">
                          (+₹{ord.fareBonus} Cash Extra)
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">
                      Payment: <strong className="text-slate-200">{ord.paymentMode}</strong>
                    </span>
                  </div>
                </div>

                {/* Routing Line (Pickup & Drop) */}
                <div className="py-3 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                  <div className="md:col-span-8 space-y-2">
                    {/* Pickup Address */}
                    <div className="flex items-start gap-2.5">
                      <div className="mt-1 w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 shadow-sm shadow-emerald-400/50" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white font-mono">{ord.pickupDistance} km</span>
                          <span className="text-[11px] text-slate-400">Pickup:</span>
                        </div>
                        <p className="text-slate-300 leading-snug line-clamp-1 mt-0.5">
                          {ord.pickupAddress}
                        </p>
                      </div>
                    </div>

                    {/* Drop Address */}
                    <div className="flex items-start gap-2.5">
                      <div className="mt-1 w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[8px] border-t-amber-400 shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white font-mono">{ord.dropDistance} km</span>
                          <span className="text-[11px] text-slate-400">Destination:</span>
                        </div>
                        <p className="text-slate-300 leading-snug line-clamp-1 mt-0.5">
                          {ord.dropAddress}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Driver Metrics & Verdict */}
                  <div className="md:col-span-4 flex flex-col justify-between bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                        Assistant Action:
                      </span>
                      <p className="text-xs text-emerald-300 font-medium mt-0.5 leading-snug">
                        {ord.decisionReason || 'Auto-accepted based on your active filter criteria'}
                      </p>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between font-mono">
                      <span>Rate: ₹{((ord.fareBase + ord.fareBonus) / (ord.dropDistance || 1)).toFixed(1)}/km</span>
                      <span className="text-emerald-400 font-bold">100% Payout</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Action Footer */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedReceiptOrder(ord)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold transition-colors"
                    >
                      <Receipt className="w-3.5 h-3.5 text-amber-400" />
                      <span>View Ride Receipt</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteOrder(ord.id)}
                    className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg transition-colors"
                    title="Delete record from history"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Ride Receipt Modal */}
      {selectedReceiptOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl text-slate-100 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                  ⚡
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">Ride Invoice &amp; Receipt</h3>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Order #{selectedReceiptOrder.id}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceiptOrder(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Vehicle & Time info */}
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-white block">
                  {selectedReceiptOrder.vehicleType}
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  {new Date(selectedReceiptOrder.timestamp).toLocaleString()}
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
                Auto-Accepted ✓
              </span>
            </div>

            {/* Route Details */}
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/80">
                <span className="text-[10px] text-emerald-400 font-bold block uppercase tracking-wide">
                  Pickup Location ({selectedReceiptOrder.pickupDistance} km)
                </span>
                <p className="text-slate-200 mt-0.5 leading-snug">
                  {selectedReceiptOrder.pickupAddress}
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950/40 border border-slate-800/80">
                <span className="text-[10px] text-amber-400 font-bold block uppercase tracking-wide">
                  Drop Location ({selectedReceiptOrder.dropDistance} km)
                </span>
                <p className="text-slate-200 mt-0.5 leading-snug">
                  {selectedReceiptOrder.dropAddress}
                </p>
              </div>
            </div>

            {/* Financial Breakdown Table */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Base Trip Fare</span>
                <span className="font-mono text-slate-200 font-semibold">
                  ₹{selectedReceiptOrder.fareBase.toFixed(2)}
                </span>
              </div>

              {selectedReceiptOrder.fareBonus > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Cash Extra / Surge Bonus</span>
                  <span className="font-mono font-semibold">
                    + ₹{selectedReceiptOrder.fareBonus.toFixed(2)}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-slate-400">
                <span>Platform Commission</span>
                <span className="font-mono text-emerald-400 font-semibold">
                  ₹0.00 (0% Promo)
                </span>
              </div>

              <div className="pt-2 border-t border-slate-800 flex justify-between items-baseline text-sm font-bold">
                <span className="text-white">Total Captain Earning</span>
                <span className="text-xl font-mono text-amber-400 font-black">
                  ₹{(selectedReceiptOrder.fareBase + selectedReceiptOrder.fareBonus).toFixed(2)}
                </span>
              </div>

              <div className="text-[11px] text-slate-400 text-right mt-0.5">
                Payment mode:{' '}
                <strong className="text-white">{selectedReceiptOrder.paymentMode}</strong>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedReceiptOrder(null)}
                className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors"
              >
                Close Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
