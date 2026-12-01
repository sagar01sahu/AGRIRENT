import React, { useMemo, useState } from 'react';
import { MapPin, Plus } from 'lucide-react';
import { Order, Product, Zone } from '../types/agrirent';
import { BarHistogram } from './Charts';

interface AdminConsoleProps {
  products: Product[];
  zones: Zone[];
  orders: Order[];
  onCreateZone: (id: string, name: string, pincodeList: string) => Promise<void>;
}

export const AdminConsole: React.FC<AdminConsoleProps> = ({
  products,
  zones,
  orders,
  onCreateZone,
}) => {
  const [zoneId, setZoneId] = useState('');
  const [zoneName, setZoneName] = useState('');
  const [pincodeList, setPincodeList] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalGmv = orders
    .filter((o) => o.status !== 'CANCELLED')
    .reduce((acc, o) => acc + o.price, 0);

  const bookingsByStatus = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of orders) {
      counts.set(o.status, (counts.get(o.status) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([label, value]) => ({ label, value }));
  }, [orders]);

  const gmvByZone = useMemo(() => {
    const sums = new Map<string, number>();
    for (const o of orders) {
      if (o.status !== 'CANCELLED') {
        const key = o.zoneId || 'unassigned';
        sums.set(key, (sums.get(key) || 0) + o.price);
      }
    }
    return Array.from(sums.entries()).map(([label, value]) => ({ label, value }));
  }, [orders]);

  const handleCreateZone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneName.trim() || !pincodeList.trim()) return;
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      const id =
        zoneId.trim() ||
        `zone_${zoneName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')}`;
      await onCreateZone(id, zoneName.trim(), pincodeList.trim());
      setZoneId('');
      setZoneName('');
      setPincodeList('');
      setMessage(`Zone ${id} saved to PostgreSQL.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create zone');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-[#1A211C]">Admin console</h1>
        <p className="text-xs text-[#555C53]">
          Manage live operational zones, pincode routing, and equipment catalog in PostgreSQL.
        </p>
      </div>

      {/* Platform KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#FFFFFF] border border-[#E6E6DF] p-5">
          <div className="text-xs text-[#70756D]">Platform GMV</div>
          <div className="text-2xl font-semibold text-[#1A211C] tabular-nums mt-1">
            ₹{totalGmv.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl bg-[#FFFFFF] border border-[#E6E6DF] p-5">
          <div className="text-xs text-[#70756D]">Database bookings</div>
          <div className="text-2xl font-semibold text-[#1A211C] tabular-nums mt-1">
            {orders.length}
          </div>
        </div>
        <div className="rounded-xl bg-[#FFFFFF] border border-[#E6E6DF] p-5">
          <div className="text-xs text-[#70756D]">Available equipment</div>
          <div className="text-2xl font-semibold text-[#2E5E35] tabular-nums mt-1">
            {products.filter((p) => p.active).length} / {products.length}
          </div>
        </div>
        <div className="rounded-xl bg-[#FFFFFF] border border-[#E6E6DF] p-5">
          <div className="text-xs text-[#70756D]">Active zones</div>
          <div className="text-2xl font-semibold text-[#1A211C] tabular-nums mt-1">
            {zones.length}
          </div>
        </div>
      </div>

      {/* Bar Graphs / Histograms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <BarHistogram
          title="Platform bookings by status (histogram)"
          bins={bookingsByStatus}
          emptyText="No bookings in database yet."
        />
        <BarHistogram
          title="GMV by zone (₹)"
          bins={gmvByZone}
          unitPrefix="₹"
          emptyText="No zone revenue recorded yet."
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
        {/* Create Zone */}
        <form
          onSubmit={handleCreateZone}
          className="lg:col-span-5 bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5 space-y-3 text-xs h-fit"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1A211C]">
            <Plus className="w-4 h-4 text-[#2E5E35]" strokeWidth={1.5} />
            Create operational zone
          </div>
          <div>
            <label className="block font-medium text-[#555C53] mb-1">Zone ID (optional)</label>
            <input
              type="text"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              placeholder="e.g. zone_punjab_central"
              className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 font-mono text-[#1A211C]"
            />
          </div>
          <div>
            <label className="block font-medium text-[#555C53] mb-1">Zone name</label>
            <input
              type="text"
              required
              value={zoneName}
              onChange={(e) => setZoneName(e.target.value)}
              placeholder="e.g. Ludhiana Central Zone"
              className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 text-[#1A211C]"
            />
          </div>
          <div>
            <label className="block font-medium text-[#555C53] mb-1">
              Pincodes (comma-separated)
            </label>
            <input
              type="text"
              required
              value={pincodeList}
              onChange={(e) => setPincodeList(e.target.value)}
              placeholder="e.g. 142026, 141101, 141109"
              className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 font-mono text-[#1A211C]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full h-9 rounded-lg bg-[#2E5E35] hover:bg-[#254D2B] text-white font-medium cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save zone to database'}
          </button>
        </form>

        {/* Zones & Equipment */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1A211C]">
              <MapPin className="w-4 h-4 text-[#555C53]" strokeWidth={1.5} />
              Live zones ({zones.length})
            </div>
            {zones.length === 0 ? (
              <div className="text-xs text-[#70756D]">No zones in database yet.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {zones.map((z) => (
                  <div
                    key={z.id}
                    className="p-3 rounded-lg bg-[#F7F7F4] border border-[#E6E6DF] text-xs space-y-1"
                  >
                    <div className="font-semibold text-[#1A211C]">{z.name}</div>
                    <div className="font-mono text-[11px] text-[#70756D]">{z.id}</div>
                    <div className="flex flex-wrap gap-1 pt-1">
                      {z.villages.map((v) => (
                        <span
                          key={v.id}
                          className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#FFFFFF] border border-[#E6E6DF] text-[#555C53]"
                        >
                          {v.pincode}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-[#1A211C]">
              Live equipment catalog ({products.length})
            </h2>
            {products.length === 0 ? (
              <div className="text-xs text-[#70756D]">No equipment registered yet.</div>
            ) : (
              <div className="divide-y divide-[#ECECE6] text-xs">
                {products.map((p) => (
                  <div key={p.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-medium text-[#1A211C]">{p.name}</div>
                      <div className="font-mono text-[11px] text-[#70756D]">
                        {p.vendorId} • {p.zoneId}
                      </div>
                    </div>
                    <div className="font-mono text-[#2E5E35] font-medium tabular-nums">
                      ₹{p.rate}/hr • {p.status}
                    </div>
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
