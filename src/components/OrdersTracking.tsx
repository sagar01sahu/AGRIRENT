import React from 'react';
import { CheckCircle2, CreditCard, XCircle } from 'lucide-react';
import { Order, OrderStatus } from '../types/agrirent';

interface OrdersTrackingProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus, note: string) => void;
  onCapturePayment: (orderId: string) => void;
}

const STATUS_BADGE: Record<OrderStatus, string> = {
  PENDING: 'bg-slate-100 text-slate-700',
  CONFIRMED: 'bg-sky-100 text-sky-700',
  MATCHED: 'bg-sky-100 text-sky-700',
  ASSIGNED: 'bg-indigo-100 text-indigo-700',
  IN_PROGRESS: 'bg-amber-100 text-amber-800',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  CLOSED: 'bg-slate-200 text-slate-700',
  CANCELLED: 'bg-rose-100 text-rose-700',
};

const FSM_STEPS: OrderStatus[] = ['CONFIRMED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED'];

export const OrdersTracking: React.FC<OrdersTrackingProps> = ({
  orders,
  onUpdateOrderStatus,
  onCapturePayment,
}) => {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold text-slate-800">My Orders & Live State Machine</h1>
        <p className="text-xs text-slate-500">
          Real-time order lifecycle (<code>PENDING → MATCHED → ASSIGNED → IN_PROGRESS → COMPLETED → CLOSED</code>) & UPI/Razorpay capture.
        </p>
      </div>

      <div className="space-y-3">
        {orders.map((order) => {
          const currentIdx = FSM_STEPS.indexOf(order.status);
          const canCancel = ['PENDING', 'CONFIRMED', 'MATCHED', 'ASSIGNED'].includes(order.status);

          return (
            <div
              key={order.id}
              className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-800">{order.id}</span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${STATUS_BADGE[order.status]}`}>
                      {order.status}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                        order.paymentStatus === 'CAPTURED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      Payment: {order.paymentStatus}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    <strong>{order.productName}</strong> • {order.farmerPlot} • {order.scheduledDate} ({order.slot})
                  </div>
                  {order.vendorName && (
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Vendor: <strong>{order.vendorName}</strong>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right mr-2">
                    <div className="text-base font-extrabold text-slate-800">
                      ₹{order.price.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[11px] text-slate-400">{order.durationHours} hrs est.</div>
                  </div>

                  {order.status === 'COMPLETED' && order.paymentStatus === 'UNPAID' && (
                    <button
                      onClick={() => onCapturePayment(order.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#8CC63F] hover:bg-[#7ab332] text-white text-xs font-bold cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Pay via UPI
                    </button>
                  )}

                  {canCancel && (
                    <button
                      onClick={() =>
                        onUpdateOrderStatus(order.id, 'CANCELLED', 'Cancelled by farmer before execution')
                      }
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {/* FSM Progress Bar */}
              {order.status !== 'CANCELLED' && (
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  {FSM_STEPS.map((step, i) => {
                    const done = i <= currentIdx;
                    return (
                      <div key={step} className="space-y-1">
                        <div
                          className={`h-1.5 rounded-full ${
                            done ? 'bg-[#8CC63F]' : 'bg-slate-200'
                          }`}
                        />
                        <div className={`text-[10px] font-semibold truncate ${done ? 'text-slate-700' : 'text-slate-400'}`}>
                          {step}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* History */}
              <div className="bg-slate-50 rounded-lg p-2.5 flex flex-wrap gap-3 text-[11px] text-slate-600">
                {order.history.map((h, idx) => (
                  <span key={idx} className="flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-[#8CC63F]" />
                    <strong>{h.status}</strong> ({h.timestamp}): {h.note}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
