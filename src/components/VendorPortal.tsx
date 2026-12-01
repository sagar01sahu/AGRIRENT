import React, { useMemo, useState } from 'react';
import { CheckCircle2, Play, Plus, Wrench } from 'lucide-react';
import { Order, OrderStatus, Product, Zone } from '../types/agrirent';
import { BarHistogram } from './Charts';

interface VendorPortalProps {
  vendorId: string;
  onChangeVendorId: (id: string) => void;
  orders: Order[];
  products: Product[];
  zones: Zone[];
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus, note: string) => Promise<void>;
  onRegisterEquipment: (eq: {
    id: string;
    vendorId: string;
    modelName: string;
    type: string;
    baseHourlyRate: number;
    acreageFactor: number;
    zoneId: string;
    status: string;
  }) => Promise<void>;
}

export const VendorPortal: React.FC<VendorPortalProps> = ({
  vendorId,
  onChangeVendorId,
  orders,
  products,
  zones,
  onUpdateOrderStatus,
  onRegisterEquipment,
}) => {
  const [modelName, setModelName] = useState('');
  const [type, setType] = useState('TRACTOR');
  const [rate, setRate] = useState(800);
  const [acreageFactor, setAcreageFactor] = useState(2.5);
  const [zoneId, setZoneId] = useState(zones[0]?.id || '');
  const [saving, setSaving] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const vendorOrders = orders.filter((o) => !vendorId || o.vendorId === vendorId);
  const vendorEquipment = products.filter((p) => !vendorId || p.vendorId === vendorId);

  const completedRevenue = vendorOrders
    .filter((o) => o.status === 'COMPLETED' || o.status === 'CLOSED')
    .reduce((acc, o) => acc + o.price, 0);

  const statusHistogram = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of vendorOrders) {
      counts.set(o.status, (counts.get(o.status) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([label, value]) => ({ label, value }));
  }, [vendorOrders]);

  const equipmentRevenueHistogram = useMemo(() => {
    const sums = new Map<string, number>();
    for (const o of vendorOrders) {
      if (o.status !== 'CANCELLED') {
        sums.set(o.productName, (sums.get(o.productName) || 0) + o.price);
      }
    }
    return Array.from(sums.entries()).map(([label, value]) => ({ label, value }));
  }, [vendorOrders]);

  const handleStatusAction = async (orderId: string, nextStatus: OrderStatus, note: string) => {
    setError(null);
    setMessage(null);
    setBusyOrderId(orderId);
    try {
      await onUpdateOrderStatus(orderId, nextStatus, note);
      setMessage(`Order ${orderId} updated to ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order status');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelName.trim()) return;
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      const id = `eq_${Date.now().toString().slice(-6)}`;
      await onRegisterEquipment({
        id,
        vendorId: vendorId.trim() || 'ven_101',
        modelName: modelName.trim(),
        type,
        baseHourlyRate: rate,
        acreageFactor,
        zoneId: zoneId.trim() || zones[0]?.id || 'default_zone',
        status: 'AVAILABLE',
      });
      setModelName('');
      setMessage(`Registered ${id} as AVAILABLE in PostgreSQL.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register equipment');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-[#1A211C]">Vendor portal</h1>
          <p className="text-xs text-[#555C53]">
            Register available equipment in your zone and manage real-time bookings.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 h-9 text-xs">
          <span className="text-[#555C53]">Vendor ID:</span>
          <input
            type="text"
            value={vendorId}
            onChange={(e) => onChangeVendorId(e.target.value)}
            placeholder="e.g. ven_101"
            className="w-32 font-mono text-[#1A211C] focus:outline-none"
          />
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#FFFFFF] border border-[#E6E6DF] p-5">
          <div className="text-xs text-[#70756D]">Assigned bookings</div>
          <div className="text-2xl font-semibold text-[#1A211C] tabular-nums mt-1">
            {vendorOrders.length}
          </div>
        </div>
        <div className="rounded-xl bg-[#FFFFFF] border border-[#E6E6DF] p-5">
          <div className="text-xs text-[#70756D]">Completed revenue</div>
          <div className="text-2xl font-semibold text-[#2E5E35] tabular-nums mt-1">
            ₹{completedRevenue.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl bg-[#FFFFFF] border border-[#E6E6DF] p-5">
          <div className="text-xs text-[#70756D]">Registered equipment</div>
          <div className="text-2xl font-semibold text-[#1A211C] tabular-nums mt-1">
            {vendorEquipment.length}
          </div>
        </div>
      </div>

      {/* Bar Graphs / Histograms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <BarHistogram
          title="Bookings by status (histogram)"
          bins={statusHistogram}
          emptyText="No vendor bookings to chart yet."
        />
        <BarHistogram
          title="Order value by equipment (₹)"
          bins={equipmentRevenueHistogram}
          unitPrefix="₹"
          emptyText="No equipment revenue data yet."
        />
      </div>

      {message && (
        <div className="bg-[#F0F3EC] border border-[#D5DEC9] rounded-xl p-3 text-xs text-[#2E5E35]">
          {message}
        </div>
      )}
      {error && (
        <div className="bg-[#F9EFEF] border border-[#EAD4D2] rounded-xl p-3 text-xs text-[#8C3A32]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Live Bookings */}
        <div className="lg:col-span-7 bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#1A211C]">Live job queue</h2>
          {vendorOrders.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#70756D]">
              No bookings for vendor <span className="font-mono">{vendorId}</span> yet.
            </div>
          ) : (
            <div className="space-y-3">
              {vendorOrders.map((order) => {
                const isBusy = busyOrderId === order.id;
                return (
                  <div
                    key={order.id}
                    className="p-4 rounded-xl border border-[#E6E6DF] bg-[#F7F7F4] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#1A211C]">
                            {order.id}
                          </span>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#FFFFFF] border border-[#E6E6DF] text-[#555C53]">
                            {order.status}
                          </span>
                        </div>
                        <div className="text-xs font-medium text-[#1A211C] mt-1">
                          {order.productName} • {order.landSizeAcres} acres • {order.scheduledDate} ({order.slot})
                        </div>
                        <div className="text-[11px] text-[#70756D] mt-0.5">
                          Farmer: {order.farmerId} • {order.farmerPlot}
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-sm font-semibold text-[#2E5E35]">
                          ₹{order.price.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(order.status === 'CONFIRMED' || order.status === 'ASSIGNED') && (
                        <button
                          disabled={isBusy}
                          onClick={() =>
                            void handleStatusAction(order.id, 'IN_PROGRESS', 'Started by vendor')
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#2E5E35] hover:bg-[#254D2B] text-white text-xs font-medium flex items-center gap-1 cursor-pointer disabled:opacity-60"
                        >
                          <Play className="w-3.5 h-3.5" strokeWidth={1.5} />
                          {isBusy ? 'Updating...' : 'Start job'}
                        </button>
                      )}
                      {order.status === 'IN_PROGRESS' && (
                        <button
                          disabled={isBusy}
                          onClick={() =>
                            void handleStatusAction(order.id, 'COMPLETED', 'Completed by vendor')
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#2E5E35] hover:bg-[#254D2B] text-white text-xs font-medium flex items-center gap-1 cursor-pointer disabled:opacity-60"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          {isBusy ? 'Updating...' : 'Mark completed'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Register Equipment + Live Fleet */}
        <div className="lg:col-span-5 space-y-4">
          <form
            onSubmit={handleAddEquipment}
            className="bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5 space-y-3 text-xs"
          >
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1A211C]">
              <Plus className="w-4 h-4 text-[#2E5E35]" strokeWidth={1.5} />
              Register equipment
            </div>

            <div>
              <label className="block font-medium text-[#555C53] mb-1">Model / service name</label>
              <input
                type="text"
                required
                placeholder="e.g. DJI Agras T30 Drone"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 text-[#1A211C] focus:outline-none focus:border-[#2E5E35]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#555C53] mb-1">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-2.5 text-[#1A211C]"
                >
                  <option value="TRACTOR">TRACTOR</option>
                  <option value="DRONE">DRONE</option>
                  <option value="HARVESTER">HARVESTER</option>
                  <option value="ROTAVATOR">ROTAVATOR</option>
                  <option value="SOIL_TEST">SOIL_TEST</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-[#555C53] mb-1">Zone</label>
                {zones.length > 0 ? (
                  <select
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-2.5 text-[#1A211C]"
                  >
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Zone ID"
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-2.5 font-mono text-[#1A211C]"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#555C53] mb-1">Hourly rate (₹)</label>
                <input
                  type="number"
                  min={100}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value) || 0)}
                  className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 font-mono tabular-nums text-[#1A211C]"
                />
              </div>
              <div>
                <label className="block font-medium text-[#555C53] mb-1">Acres / hour</label>
                <input
                  type="number"
                  step="0.5"
                  min={0.5}
                  value={acreageFactor}
                  onChange={(e) => setAcreageFactor(Number(e.target.value) || 1)}
                  className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 font-mono tabular-nums text-[#1A211C]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full h-9 rounded-lg bg-[#2E5E35] hover:bg-[#254D2B] text-white font-medium cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving to database...' : 'Publish available equipment'}
            </button>
          </form>

          <div className="bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1A211C]">
              <Wrench className="w-4 h-4 text-[#555C53]" strokeWidth={1.5} />
              My live equipment ({vendorEquipment.length})
            </div>
            {vendorEquipment.length === 0 ? (
              <div className="text-xs text-[#70756D]">No equipment registered yet.</div>
            ) : (
              <div className="divide-y divide-[#ECECE6]">
                {vendorEquipment.map((p) => (
                  <div key={p.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-medium text-[#1A211C] truncate">{p.name}</div>
                      <div className="font-mono text-[11px] text-[#70756D]">
                        {p.zoneId || 'No zone'} • ₹{p.rate}/hr
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-[#2E5E35] shrink-0">
                      {p.status || 'AVAILABLE'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
