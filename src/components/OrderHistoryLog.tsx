/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  History, CheckCircle2, XCircle, Clock, Trash2, Download, 
  TrendingUp, IndianRupee, MapPin, Filter 
} from 'lucide-react';
import { OrderItem, CaptainStats } from '../types/captain';

interface OrderHistoryLogProps {
  orders: OrderItem[];
  stats: CaptainStats;
  onClearHistory: () => void;
}

export const OrderHistoryLog: React.FC<OrderHistoryLogProps> = ({
  orders,
  stats,
  onClearHistory,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'accepted' | 'rejected'>('all');

  const filteredOrders = orders.filter((ord) => {
    if (filterType === 'accepted') return ord.status === 'accepted';
    if (filterType === 'rejected') return ord.status === 'rejected';
    return true;
  });

  const exportCSV = () => {
    if (orders.length === 0) return;
    const header = 'Time,ID,Vehicle,Fare,Pickup Km,Drop Km,Status,Reason\n';
    const rows = orders
      .map(
        (o) =>
          `"${new Date(o.timestamp).toLocaleTimeString()}","${o.id}","${o.vehicleType}",${o.fareBase + o.fareBonus},${o.pickupDistance},${o.dropDistance},"${o.status}","${o.decisionReason?.replace(/"/g, '""') || ''}"`
      )
      .join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rapido_Captain_Orders_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-slate-400 block font-medium">Total Screen Orders</span>
          <span className="text-2xl font-black text-slate-100 font-mono mt-1 block">
            {stats.totalOrders}
          </span>
          <span className="text-[10px] text-slate-500">Detected on phone</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-emerald-400 block font-medium">Accepted Rides</span>
          <span className="text-2xl font-black text-emerald-400 font-mono mt-1 block">
            {stats.acceptedOrders}
          </span>
          <span className="text-[10px] text-slate-500">
            {stats.totalOrders > 0
              ? `${Math.round((stats.acceptedOrders / stats.totalOrders) * 100)}% match rate`
              : '0% match rate'}
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-rose-400 block font-medium">Filtered Out</span>
          <span className="text-2xl font-black text-rose-400 font-mono mt-1 block">
            {stats.rejectedOrders}
          </span>
          <span className="text-[10px] text-slate-500">Below fare / far pickup</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-amber-400 block font-medium">Total Earned</span>
          <span className="text-2xl font-black text-amber-400 font-mono mt-1 block">
            ₹{stats.totalEarnings}
          </span>
          <span className="text-[10px] text-slate-500">Estimated payout</span>
        </div>
      </div>

      {/* Filter and Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Filter Segmented Control */}
        <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              filterType === 'all'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            All ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterType('accepted')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              filterType === 'accepted'
                ? 'bg-emerald-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Accepted ({stats.acceptedOrders})
          </button>
          <button
            type="button"
            onClick={() => setFilterType('rejected')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              filterType === 'rejected'
                ? 'bg-rose-500 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Filtered Out ({stats.rejectedOrders})
          </button>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {orders.length > 0 && (
            <>
              <button
                type="button"
                onClick={exportCSV}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={onClearHistory}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-rose-400 hover:bg-rose-500/10 text-xs font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-slate-900 border border-slate-800 text-slate-400">
            <History className="w-8 h-8 mx-auto mb-2 text-slate-600" />
            <p className="text-sm font-semibold text-slate-300">No orders logged yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Start the Assistant and simulate incoming rides in the Rapido Simulator tab!
            </p>
          </div>
        ) : (
          filteredOrders.map((ord) => {
            const totalFare = ord.fareBase + ord.fareBonus;
            const isAccepted = ord.status === 'accepted';

            return (
              <div
                key={ord.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isAccepted
                    ? 'bg-slate-900/90 border-emerald-500/30 shadow-sm'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs ${
                        isAccepted
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {isAccepted ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    </span>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {ord.vehicleType}
                        </span>
                        {ord.isShare && (
                          <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.2 rounded font-bold border border-purple-500/30">
                            SHARE
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {new Date(ord.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-lg font-black text-amber-400 font-mono">
                        ₹{totalFare}
                      </span>
                      {ord.fareBonus > 0 && (
                        <span className="text-[10px] text-emerald-400 block font-mono">
                          (₹{ord.fareBase} + ₹{ord.fareBonus})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Routing info & filter evaluation explanation */}
                <div className="mt-2.5 pt-1 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                  <div>
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
                      <span className="font-bold text-slate-100 font-mono">{ord.pickupDistance} km:</span>
                      <span className="truncate">{ord.pickupAddress}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400 mt-1">
                      <span className="w-2 h-2 rounded-sm bg-slate-600 shrink-0" />
                      <span className="font-bold text-slate-200 font-mono">{ord.dropDistance} km:</span>
                      <span className="truncate">{ord.dropAddress}</span>
                    </div>
                  </div>

                  {/* Decision rationale */}
                  <div
                    className={`p-2 rounded-xl text-[11px] font-medium ${
                      isAccepted
                        ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-800/40'
                        : 'bg-rose-950/40 text-rose-300 border border-rose-800/40'
                    }`}
                  >
                    <span className="font-bold block uppercase tracking-wide text-[10px] opacity-80">
                      {isAccepted ? '✓ Auto-Accepted:' : '✕ Filtered Out:'}
                    </span>
                    <span className="mt-0.5 block">{ord.decisionReason}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
