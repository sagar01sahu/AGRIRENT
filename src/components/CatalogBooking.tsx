import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Droplets,
  FlaskConical,
  MapPin,
  Navigation,
  Plane,
  Tractor,
  Wheat,
} from 'lucide-react';
import { Order, Product, Zone } from '../types/agrirent';
import { backendApi } from '../services/api';
import { locateMeByIp } from '../services/weatherGeo';

interface CatalogBookingProps {
  farmerId: string;
  products: Product[];
  zones: Zone[];
  onBookOrder: (payload: {
    farmerId: string;
    vendorId: string;
    equipmentId: string;
    serviceType: string;
    landAcres: number;
    bookingDate: string;
    slotId: string;
    estimatedCost: number;
    zoneId: string;
    notes: string;
  }) => Promise<Order>;
}

const SLOTS = [
  { id: 'SLOT_06_10', label: 'Morning (06:00 - 10:00)' },
  { id: 'SLOT_10_14', label: 'Midday (10:00 - 14:00)' },
  { id: 'SLOT_14_18', label: 'Afternoon (14:00 - 18:00)' },
];

export const CatalogBooking: React.FC<CatalogBookingProps> = ({
  farmerId,
  products,
  zones,
  onBookOrder,
}) => {
  const [pincode, setPincode] = useState('');
  const [resolvedZone, setResolvedZone] = useState<Zone | null>(null);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string>('');
  const [landSize, setLandSize] = useState(5);
  const [slotId, setSlotId] = useState('SLOT_06_10');
  const [bookingDate, setBookingDate] = useState(() =>
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [plotNotes, setPlotNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookedOrderId, setBookedOrderId] = useState<string | null>(null);

  const handleLocateMe = async () => {
    setLocating(true);
    setError(null);
    try {
      const geo = await locateMeByIp();
      if (geo.zip) {
        setPincode(geo.zip);
      } else {
        setError(`Detected ${geo.city || 'location'}, but no postal code returned.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to locate');
    } finally {
      setLocating(false);
    }
  };

  // Resolve zone in real time from backend when pincode is 6 digits
  useEffect(() => {
    const trimmed = pincode.trim();
    if (trimmed.length === 6) {
      backendApi.resolveZone(trimmed).then((z) => {
        if (z) setResolvedZone(z);
        else {
          const localMatch = zones.find((zn) =>
            zn.villages.some((v) => v.pincode === trimmed)
          );
          setResolvedZone(localMatch || null);
        }
      });
    } else {
      setResolvedZone(null);
    }
  }, [pincode, zones]);

  // Real-time matching: only AVAILABLE equipment in the matched zone (or all available if no pincode entered yet)
  const availableEquipment = useMemo(() => {
    const active = products.filter((p) => p.active);
    if (!resolvedZone) return active;
    return active.filter((p) => !p.zoneId || p.zoneId === resolvedZone.id);
  }, [products, resolvedZone]);

  const currentProduct =
    availableEquipment.find((p) => p.id === selectedEquipmentId) || availableEquipment[0];

  const estimate = useMemo(() => {
    if (!currentProduct) return { duration: 0, price: 0 };
    const duration = Number((landSize / currentProduct.throughputPerHour).toFixed(2));
    const price = Math.round(duration * currentProduct.rate);
    return { duration, price };
  }, [currentProduct, landSize]);

  const getProductIcon = (icon: string) => {
    switch (icon) {
      case 'drone':
        return <Plane className="w-4 h-4" strokeWidth={1.5} />;
      case 'wheat':
        return <Wheat className="w-4 h-4" strokeWidth={1.5} />;
      case 'flask':
        return <FlaskConical className="w-4 h-4" strokeWidth={1.5} />;
      case 'droplets':
        return <Droplets className="w-4 h-4" strokeWidth={1.5} />;
      default:
        return <Tractor className="w-4 h-4" strokeWidth={1.5} />;
    }
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProduct) return;
    setError(null);
    setBookedOrderId(null);
    setSubmitting(true);
    try {
      const created = await onBookOrder({
        farmerId,
        vendorId: currentProduct.vendorId || 'ven_default',
        equipmentId: currentProduct.id,
        serviceType: currentProduct.name,
        landAcres: landSize,
        bookingDate,
        slotId,
        estimatedCost: estimate.price,
        zoneId: resolvedZone?.id || currentProduct.zoneId || zones[0]?.id || '',
        notes: plotNotes.trim() || `${landSize} acres`,
      });
      setBookedOrderId(created.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-[#1A211C]">Book available equipment</h1>
          <p className="text-xs text-[#555C53]">
            Matched in real time against available vendor equipment in PostgreSQL.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 h-9 text-xs">
            <MapPin className="w-4 h-4 text-[#2E5E35]" strokeWidth={1.5} />
            <span className="text-[#555C53]">Pincode:</span>
            <input
              type="text"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder="e.g. 142026"
              className="w-24 font-mono text-[#1A211C] placeholder-[#70756D] focus:outline-none"
              maxLength={6}
            />
            {resolvedZone && (
              <span className="px-2 py-0.5 rounded bg-[#F0F3EC] text-[#2E5E35] font-medium">
                {resolvedZone.name}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => void handleLocateMe()}
            disabled={locating}
            className="h-9 px-3 rounded-lg bg-[#2E5E35] hover:bg-[#254D2B] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Navigation className="w-3.5 h-3.5" strokeWidth={1.5} />
            {locating ? 'Locating...' : 'Locate me'}
          </button>
        </div>
      </div>

      {bookedOrderId && (
        <div className="bg-[#F0F3EC] border border-[#D5DEC9] rounded-xl p-3.5 flex items-center justify-between text-xs text-[#2E5E35]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
            <span>
              Booking <span className="font-mono font-semibold">{bookedOrderId}</span> done.
            </span>
          </div>
          <button
            onClick={() => setBookedOrderId(null)}
            className="font-medium hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="bg-[#F9EFEF] border border-[#EAD4D2] rounded-xl p-3.5 text-xs text-[#8C3A32]">
          {error}
        </div>
      )}

      {availableEquipment.length === 0 ? (
        <div className="bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-8 text-center space-y-2">
          <h2 className="text-sm font-semibold text-[#1A211C]">
            No available equipment matched{resolvedZone ? ` in ${resolvedZone.name}` : ''}
          </h2>
          <p className="text-xs text-[#70756D]">
            Register equipment with status AVAILABLE in the Vendor Portal (or clear the pincode filter) to see live machines.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Matched Available Equipment */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {availableEquipment.map((p) => {
              const isSelected = currentProduct?.id === p.id;
              return (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setSelectedEquipmentId(p.id)}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between ${isSelected
                      ? 'bg-[#FFFFFF] border-[#2E5E35] ring-1 ring-[#2E5E35]/30'
                      : 'bg-[#FFFFFF] border-[#E6E6DF] hover:border-[#C9CEC2]'
                    }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center ${isSelected
                            ? 'bg-[#2E5E35] text-white'
                            : 'bg-[#F7F7F4] text-[#555C53] border border-[#E6E6DF]'
                          }`}
                      >
                        {getProductIcon(p.icon)}
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded bg-[#F0F3EC] text-[#2E5E35]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2E5E35]" />
                        {p.status || 'AVAILABLE'}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#1A211C]">{p.name}</h3>
                    <p className="text-xs text-[#555C53] mt-1">{p.description}</p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#ECECE6] flex items-center justify-between text-xs">
                    <span className="font-mono font-medium text-[#2E5E35] tabular-nums">
                      {p.pricingLabel}
                    </span>
                    <span className="font-mono text-[11px] text-[#70756D]">
                      {p.throughputPerHour} ac/hr
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Booking Form */}
          <form
            onSubmit={handleBook}
            className="lg:col-span-5 bg-[#FFFFFF] rounded-xl border border-[#E6E6DF] p-5 space-y-4 h-fit"
          >
            <div className="border-b border-[#ECECE6] pb-3">
              <div className="text-xs font-medium text-[#2E5E35]">Live slot booking</div>
              <h2 className="text-base font-semibold text-[#1A211C] mt-0.5">
                {currentProduct?.name}
              </h2>
              <div className="text-[11px] font-mono text-[#70756D] mt-0.5">
                Vendor: {currentProduct?.vendorId || 'Unassigned'} • Zone: {currentProduct?.zoneId || 'Any'}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="block font-medium text-[#555C53] mb-1">Plot / field notes</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. North plot near canal"
                  value={plotNotes}
                  onChange={(e) => setPlotNotes(e.target.value)}
                  className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 text-[#1A211C] focus:outline-none focus:border-[#2E5E35]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#555C53] mb-1">Land size (acres)</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={landSize}
                  onChange={(e) => setLandSize(Number(e.target.value) || 1)}
                  className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 font-mono tabular-nums text-[#1A211C] focus:outline-none focus:border-[#2E5E35]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#555C53] mb-1">
                  <Calendar className="w-3.5 h-3.5 inline mr-1" strokeWidth={1.5} />
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 font-mono text-[#1A211C] focus:outline-none focus:border-[#2E5E35]"
                />
              </div>

              <div className="col-span-2">
                <label className="block font-medium text-[#555C53] mb-1">
                  <Clock className="w-3.5 h-3.5 inline mr-1" strokeWidth={1.5} />
                  Time slot
                </label>
                <select
                  value={slotId}
                  onChange={(e) => setSlotId(e.target.value)}
                  className="w-full h-9 bg-[#FFFFFF] border border-[#E6E6DF] rounded-lg px-3 text-[#1A211C] focus:outline-none focus:border-[#2E5E35]"
                >
                  {SLOTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-[#F7F7F4] border border-[#E6E6DF] rounded-xl p-3.5 flex items-center justify-between">
              <div>
                <div className="text-[11px] text-[#70756D]">Estimated duration</div>
                <div className="text-sm font-mono font-semibold text-[#1A211C] tabular-nums">
                  {estimate.duration} hrs
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-[#70756D]">Estimated total</div>
                <div className="text-lg font-mono font-semibold text-[#2E5E35] tabular-nums">
                  ₹{estimate.price.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 rounded-lg bg-[#2E5E35] hover:bg-[#254D2B] text-white font-medium text-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Booking...' : 'Confirm booking'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
