import React, { useState } from 'react';
import {
  Search,
  Truck,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Package,
  Copy,
  Check,
  Printer,
  AlertCircle,
  Loader2,
  ArrowRight,
  ExternalLink,
  RotateCcw,
  Sparkles,
  FileCheck2,
  Building2
} from 'lucide-react';
import {
  fetchOrderStatus,
  OrderTrackingResult,
  OrderStatus
} from '../services/trackingService';

interface TrackOrderProps {
  initialOrderNumber?: string;
  initialEmail?: string;
  onContactConcierge?: () => void;
}

export const TrackOrder: React.FC<TrackOrderProps> = ({
  initialOrderNumber = 'APC-92418-SYD',
  initialEmail = 'production@foxstudios.com.au',
  onContactConcierge,
}) => {
  const [orderNumber, setOrderNumber] = useState<string>(initialOrderNumber);
  const [email, setEmail] = useState<string>(initialEmail);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [trackingResult, setTrackingResult] = useState<OrderTrackingResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [copiedSeal, setCopiedSeal] = useState<boolean>(false);

  // Quick fill demo presets for fast evaluation
  const demoOrders = [
    {
      id: 'APC-92418-SYD',
      email: 'production@foxstudios.com.au',
      label: 'Sydney (Fox Studios)',
      status: 'Out for Delivery',
    },
    {
      id: 'APC-88219-MEL',
      email: 'art@docklandsstudios.com.au',
      label: 'Melbourne (Docklands)',
      status: 'Delivered',
    },
    {
      id: 'APC-10492-QLD',
      email: 'props@village-roadshow.com.au',
      label: 'Gold Coast (Village Roadshow)',
      status: 'In Transit',
    },
  ];

  const handleTrackSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!orderNumber.trim()) {
      setError('Please provide your Order Number (e.g. APC-92418-SYD).');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid production or billing email address.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const data = await fetchOrderStatus(orderNumber, email);
      setTrackingResult(data);
    } catch (err: any) {
      setError(err?.message || 'Unable to retrieve consignment details. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const selectDemo = (demo: typeof demoOrders[0]) => {
    setOrderNumber(demo.id);
    setEmail(demo.email);
    setError(null);
  };

  const handleCopy = (text: string, isSeal = false) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(text);
    }
    if (isSeal) {
      setCopiedSeal(true);
      setTimeout(() => setCopiedSeal(false), 2000);
    } else {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const resetSearch = () => {
    setTrackingResult(null);
    setError(null);
  };

  // Determine stage active step for the progress stepper
  const getStageIndex = (status: OrderStatus): number => {
    switch (status) {
      case 'processing':
        return 0;
      case 'compliance_check':
        return 1;
      case 'dispatched':
        return 2;
      case 'in_transit':
        return 3;
      case 'out_for_delivery':
        return 4;
      case 'delivered':
        return 5;
      default:
        return 2;
    }
  };

  const currentStep = trackingResult ? getStageIndex(trackingResult.status) : 0;

  const milestoneSteps = [
    { title: 'Order Verified', desc: 'ABN & Tax Invoice' },
    { title: 'RBA Compliance', desc: 'Specs Sealed' },
    { title: 'Dispatched', desc: '113 Parkes Rd Melb' },
    { title: 'In Transit', desc: 'Express Air Freight' },
    { title: 'Stage Delivery', desc: 'Signed at Studio' },
  ];

  return (
    <div className="space-y-8">
      {/* Search Input Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-neutral-900 border border-neutral-800 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-800">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 mb-2">
              <Truck className="w-3 h-3" />
              <span>Real-Time Express Logistics</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">
              Track Production Consignment
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-1">
              Enter your Order ID and authorized production email to monitor vault dispatch, courier scans, and stage door delivery.
            </p>
          </div>

          {/* Quick Demo Selector */}
          <div className="flex flex-col sm:items-end">
            <span className="text-[10px] font-mono uppercase text-neutral-500 tracking-wider mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Quick Demo Test Orders:</span>
            </span>
            <div className="flex flex-wrap gap-1.5">
              {demoOrders.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => selectDemo(demo)}
                  className={`text-[11px] font-mono px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                    orderNumber === demo.id
                      ? 'bg-amber-400/20 border-amber-400/50 text-amber-300 font-bold'
                      : 'bg-neutral-950/80 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                  }`}
                  title={`${demo.label} - ${demo.status}`}
                >
                  {demo.id.replace('APC-', '')} ({demo.label.split(' ')[0]})
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleTrackSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="tracking-order-number"
                className="block text-xs font-mono font-bold text-neutral-300 mb-1.5 flex items-center justify-between"
              >
                <span>Order Number / Consignment #</span>
                <span className="text-[10px] text-neutral-500 font-normal">Format: APC-XXXXX-XXX</span>
              </label>
              <div className="relative">
                <input
                  id="tracking-order-number"
                  type="text"
                  required
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. APC-92418-SYD"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-xs sm:text-sm text-white font-mono placeholder:text-neutral-600 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="tracking-email"
                className="block text-xs font-mono font-bold text-neutral-300 mb-1.5 flex items-center justify-between"
              >
                <span>Production / Billing Email</span>
                <span className="text-[10px] text-neutral-500 font-normal">Associated with Order</span>
              </label>
              <div className="relative">
                <input
                  id="tracking-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. production@foxstudios.com.au"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3 text-xs sm:text-sm text-white font-mono placeholder:text-neutral-600 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-colors"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-xs font-mono flex items-center gap-2.5 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-neutral-950 font-bold text-xs sm:text-sm font-mono cursor-pointer flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-400/10 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-neutral-950" />
                  <span>Scanning Express Logistics Network...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 text-neutral-950" />
                  <span>Fetch Shipping Status</span>
                </>
              )}
            </button>

            {trackingResult && (
              <button
                type="button"
                onClick={resetSearch}
                className="w-full sm:w-auto px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700 text-xs font-mono cursor-pointer flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Search Another Order</span>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tracking Result View */}
      {trackingResult && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
          
          {/* Main Status Banner Card */}
          <div className="p-6 sm:p-8 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-neutral-800 pb-6">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">
                    Order #{trackingResult.orderNumber}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-mono font-bold px-3 py-1 rounded-full border ${
                      trackingResult.status === 'delivered'
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                        : trackingResult.status === 'out_for_delivery'
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                    <span>{trackingResult.statusBadge}</span>
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-neutral-300">
                  {trackingResult.statusDescription}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(trackingResult.trackingNumber)}
                  className="px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white text-xs font-mono flex items-center gap-2 cursor-pointer transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400 font-bold">Consignment Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Copy Courier Consignment</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white text-xs font-mono flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Printer className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Print Slip</span>
                </button>
              </div>
            </div>

            {/* Core Logistics Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800/80 space-y-1">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider block">
                  Carrier / Service
                </span>
                <span className="text-sm font-bold text-white font-mono block">
                  {trackingResult.carrier}
                </span>
                <span className="text-[11px] text-amber-400/90 font-mono flex items-center gap-1">
                  <span>Track #: {trackingResult.trackingNumber}</span>
                </span>
              </div>

              <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800/80 space-y-1">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider block">
                  Estimated Arrival
                </span>
                <span className="text-sm font-bold text-emerald-400 font-mono block">
                  {trackingResult.estimatedDelivery}
                </span>
                <span className="text-[11px] text-neutral-400 font-mono">
                  Priority Dispatch Guarantee
                </span>
              </div>

              <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800/80 space-y-1">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider block">
                  Fulfillment Hub (Origin)
                </span>
                <span className="text-sm font-bold text-white font-mono block">
                  {trackingResult.dispatchFacility.address}
                </span>
                <span className="text-[11px] text-neutral-400 font-mono">
                  {trackingResult.dispatchFacility.city}, {trackingResult.dispatchFacility.state} {trackingResult.dispatchFacility.postcode}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-neutral-950/80 border border-neutral-800/80 space-y-1">
                <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider block">
                  Production Destination
                </span>
                <span className="text-sm font-bold text-white font-mono block truncate" title={trackingResult.deliveryAddress.facility}>
                  {trackingResult.deliveryAddress.facility}
                </span>
                <span className="text-[11px] text-neutral-400 font-mono">
                  {trackingResult.deliveryAddress.suburb}, {trackingResult.deliveryAddress.state} {trackingResult.deliveryAddress.postcode}
                </span>
              </div>
            </div>

            {/* Stepper Progress Bar */}
            <div className="pt-4">
              <div className="text-xs font-mono font-bold text-neutral-400 mb-4 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Consignment Lifecycle Milestones</span>
              </div>

              <div className="relative">
                {/* Horizontal Progress Track */}
                <div className="hidden sm:block absolute top-4 left-6 right-6 h-0.5 bg-neutral-800 -z-0">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (currentStep / (milestoneSteps.length - 1)) * 100)}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 relative z-10">
                  {milestoneSteps.map((step, idx) => {
                    const isCompleted = idx <= currentStep;
                    const isCurrent = idx === currentStep;

                    return (
                      <div
                        key={step.title}
                        className={`flex flex-col items-start sm:items-center text-left sm:text-center p-3 rounded-xl sm:p-0 transition-all ${
                          isCurrent
                            ? 'bg-neutral-950/90 sm:bg-transparent border border-amber-500/40 sm:border-none'
                            : 'bg-neutral-950/40 sm:bg-transparent border border-neutral-800/40 sm:border-none'
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold transition-all sm:mb-2 ${
                            isCompleted
                              ? 'bg-amber-400 text-neutral-950 shadow-md shadow-amber-400/20'
                              : 'bg-neutral-800 text-neutral-500'
                          } ${isCurrent ? 'ring-4 ring-amber-400/20 animate-pulse' : ''}`}
                        >
                          {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                        </div>
                        <span
                          className={`text-xs font-mono font-bold block ${
                            isCompleted ? 'text-white' : 'text-neutral-500'
                          }`}
                        >
                          {step.title}
                        </span>
                        <span className="text-[10px] text-neutral-400 block font-mono">
                          {step.desc}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Details 2-Column: Timeline & Parcel Manifest */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Timeline Column */}
            <div className="lg:col-span-2 p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-6">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-400" />
                  <h3 className="text-base font-bold text-white font-mono">
                    Official Scan Activity Log
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-neutral-500">
                  Updated Live (AEST)
                </span>
              </div>

              <div className="space-y-6 relative pl-2 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-neutral-800">
                {trackingResult.timeline.map((event, idx) => (
                  <div key={event.id || idx} className="relative pl-7 group">
                    {/* Event Dot */}
                    <div
                      className={`absolute left-0 top-1.5 w-4 h-4 rounded-full border-2 transition-all ${
                        idx === 0
                          ? 'bg-amber-400 border-neutral-950 ring-4 ring-amber-400/20'
                          : 'bg-neutral-900 border-neutral-600'
                      }`}
                    />

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-xs font-bold text-white font-mono">
                          {event.title}
                        </span>
                        <span className="text-[11px] font-mono text-neutral-400">
                          {event.date} at {event.time}
                        </span>
                      </div>

                      <div className="text-[11px] font-mono text-amber-400/90 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-neutral-500" />
                        <span>{event.location}</span>
                      </div>

                      <p className="text-xs text-neutral-300 leading-relaxed pt-0.5">
                        {event.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Parcel Manifest & Compliance Dossier */}
            <div className="space-y-6">
              {/* Manifest Card */}
              <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
                <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
                  <Package className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-bold text-white font-mono">
                    Consignment Manifest Items
                  </h3>
                </div>

                <div className="space-y-3">
                  {trackingResult.items.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-neutral-950/80 border border-neutral-800/80 space-y-1.5 text-xs font-mono"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white truncate max-w-[190px]">
                          {item.name}
                        </span>
                        <span className="text-amber-400 font-bold shrink-0">
                          Qty: {item.quantity}
                        </span>
                      </div>
                      <div className="text-[10px] text-neutral-400 flex flex-wrap gap-x-3 gap-y-0.5">
                        <span>Notes: {item.notesCount * item.quantity}</span>
                        <span>Batch: {item.securityBatch}</span>
                        <span>Prefix: {item.serialPrefix}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tamper Seal & Compliance Box */}
                <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400 text-[10px] uppercase tracking-wider">
                      Tamper-Evident Bag Seal
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(trackingResult.tamperSealId, true)}
                      className="text-amber-400 hover:text-amber-300 text-[10px] cursor-pointer flex items-center gap-1"
                    >
                      {copiedSeal ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <div className="text-white font-bold text-[11px] truncate">
                    {trackingResult.tamperSealId}
                  </div>
                  <div className="text-[10px] text-neutral-400 pt-1 border-t border-amber-500/10">
                    Prop Master Signed Seal attached at 113 Parkes Road Melbourne.
                  </div>
                </div>

                {/* RBA Compliance Reference */}
                <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2 text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>RBA Legal Certificate Attached</span>
                  </div>
                  <div className="text-[10px] text-neutral-400">
                    Reference ID: <strong className="text-white">{trackingResult.rbaComplianceRef}</strong>
                  </div>
                  <p className="text-[10px] text-neutral-500 leading-tight">
                    Explicitly certifies authorization under Crimes (Currency) Act 1981 Section 22 for film, TV, and theatrical stage use.
                  </p>
                </div>
              </div>

              {/* Need help or rush re-routing? */}
              <div className="p-5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3 text-xs font-mono">
                <div className="font-bold text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-amber-400" />
                  <span>Urgent Stage Re-routing?</span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Need to redirect courier to another soundstage or hold for prop master pickup at depot?
                </p>
                <div className="pt-1 flex flex-col gap-2">
                  <a
                    href="tel:+61480812592"
                    className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-amber-400 font-bold border border-neutral-800 transition-colors"
                  >
                    <span>Direct Dispatch: +61 480 812 592</span>
                  </a>
                  {onContactConcierge && (
                    <button
                      type="button"
                      onClick={onContactConcierge}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors cursor-pointer text-[11px]"
                    >
                      <span>Open Prop Master Concierge Desk</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
