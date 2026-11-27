import React, { useState, useEffect } from 'react';
import { Breadcrumbs } from '../Breadcrumbs';
import { PageId } from '../../types';
import { sendConciergeInquiry, buildMailtoHref } from '../../services/emailService';
import { TrackOrder } from '../TrackOrder';
import {
  User,
  Building,
  Receipt,
  Download,
  Search,
  CheckCircle2,
  Send,
  Truck,
  Loader2,
  AlertTriangle,
  Mail
} from 'lucide-react';

interface StudioPortalPageProps {
  onNavigate: (page: PageId) => void;
}

const resolveStudioTabFromLocation = (): 'invoice' | 'tracking' | 'concierge' => {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash.toLowerCase();
    const params = new URLSearchParams(window.location.search);
    if (hash.includes('track') || params.get('tab') === 'tracking' || params.get('tab') === 'track') {
      return 'tracking';
    }
    if (hash.includes('concierge') || params.get('tab') === 'concierge') {
      return 'concierge';
    }
  }
  return 'invoice';
};

export const StudioPortalPage: React.FC<StudioPortalPageProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'invoice' | 'tracking' | 'concierge'>(resolveStudioTabFromLocation);

  useEffect(() => {
    const handleHashSync = () => setActiveTab(resolveStudioTabFromLocation());
    window.addEventListener('hashchange', handleHashSync);
    window.addEventListener('popstate', handleHashSync);
    return () => {
      window.removeEventListener('hashchange', handleHashSync);
      window.removeEventListener('popstate', handleHashSync);
    };
  }, []);
  const [abnInput, setAbnInput] = useState('74 123 456 789');
  const [orderNumber, setOrderNumber] = useState('APC-92418-SYD');
  const [searched, setSearched] = useState(false);
  const [invoiceDownloaded, setInvoiceDownloaded] = useState(false);

  // Concierge Form
  const [conciergeProject, setConciergeProject] = useState('');
  const [conciergeEmail, setConciergeEmail] = useState('');
  const [conciergePhone, setConciergePhone] = useState('');
  const [conciergeMsg, setConciergeMsg] = useState('');
  const [conciergeSent, setConciergeSent] = useState(false);
  const [conciergeError, setConciergeError] = useState<string | null>(null);
  const [isSubmittingConcierge, setIsSubmittingConcierge] = useState(false);

  const handleConciergeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingConcierge(true);
    setConciergeError(null);

    const res = await sendConciergeInquiry({
      projectName: conciergeProject || 'Studio Project',
      email: conciergeEmail,
      phone: conciergePhone,
      requirements: conciergeMsg,
    });

    setIsSubmittingConcierge(false);

    if (res.success) {
      setConciergeSent(true);
    } else {
      setConciergeError(res.error || 'Automated form email failed to send. Use the direct email option below.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[{ label: 'Studio Portal & Production Accounting' }]}
        onNavigate={onNavigate}
      />

      {/* Page Header */}
      <div className="space-y-4 max-w-3xl">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-amber-400 uppercase tracking-widest px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
          <User className="w-3.5 h-3.5" />
          <span>Production Company Concierge</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight font-mono">
          Studio Account & Tax Invoice Portal
        </h1>
        <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
          Manage your film production company invoices, obtain itemized GST receipts with registered Australian Business Numbers (ABN), verify stage delivery tracking, or submit custom shooting requirements directly to our prop master team.
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-neutral-800 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('invoice')}
          className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'invoice'
              ? 'bg-amber-400 text-neutral-950 shadow-md shadow-amber-400/20'
              : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>GST Tax Invoices & ABN Lookup</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tracking')}
          className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'tracking'
              ? 'bg-amber-400 text-neutral-950 shadow-md shadow-amber-400/20'
              : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          <span>Track Order & Delivery Status</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('concierge')}
          className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'concierge'
              ? 'bg-amber-400 text-neutral-950 shadow-md shadow-amber-400/20'
              : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          <span>Prop Master Concierge</span>
        </button>
      </div>

      {/* Tab 1: Tax Invoices */}
      {activeTab === 'invoice' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
            <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
              <Search className="w-4 h-4 text-amber-400" />
              <span>Lookup Studio Invoice</span>
            </h3>
            <p className="text-xs text-neutral-400">
              Enter your Order Number or Production Company ABN to pull your official Australian Tax Invoice.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                  Order Number
                </label>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg p-2 text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                  Production ABN
                </label>
                <input
                  type="text"
                  value={abnInput}
                  onChange={(e) => setAbnInput(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg p-2 text-xs text-white font-mono"
                />
              </div>

              <button
                type="button"
                onClick={() => setSearched(true)}
                className="w-full py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs font-mono cursor-pointer transition-colors"
              >
                Fetch Verified Tax Invoice
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded">
                  TAX INVOICE (GST REGISTERED)
                </span>
                <h4 className="text-lg font-bold text-white font-mono mt-1">
                  Invoice #APC-INV-2026-819
                </h4>
              </div>

              <button
                type="button"
                onClick={() => {
                  setInvoiceDownloaded(true);
                  setTimeout(() => setInvoiceDownloaded(false), 3000);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-400 text-xs font-mono cursor-pointer border border-neutral-700"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{invoiceDownloaded ? 'Downloaded!' : 'Download PDF'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-mono text-neutral-300">
              <div>
                <span className="text-neutral-500 text-[10px] block">ISSUER</span>
                <strong>AUS PROP CASH PTY LTD</strong><br />
                ABN: 51 824 753 190<br />
                113 Parkes Road, MELBOURNE, Victoria 3000
              </div>
              <div>
                <span className="text-neutral-500 text-[10px] block">BILLED TO</span>
                <strong>Sydney Pictures Production Co</strong><br />
                ABN: {abnInput}<br />
                Fox Studios Stage 2, Moore Park NSW
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono text-neutral-300 border border-neutral-800">
                <thead className="bg-neutral-950 text-neutral-500">
                  <tr>
                    <th className="p-2.5">Item Description</th>
                    <th className="p-2.5 text-right">Qty</th>
                    <th className="p-2.5 text-right">Price (AUD)</th>
                    <th className="p-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  <tr>
                    <td className="p-2.5">The High-Roller Pack (100 Notes: $50 & $100 Stacks)</td>
                    <td className="p-2.5 text-right">2</td>
                    <td className="p-2.5 text-right">$99.95</td>
                    <td className="p-2.5 text-right">$199.90</td>
                  </tr>
                  <tr>
                    <td className="p-2.5">$50 AUD Gold Prop Note Brick (100 Notes)</td>
                    <td className="p-2.5 text-right">1</td>
                    <td className="p-2.5 text-right">$71.91</td>
                    <td className="p-2.5 text-right">$71.91</td>
                  </tr>
                  <tr>
                    <td className="p-2.5">StarTrack Express Priority Courier (Same-Day Hub)</td>
                    <td className="p-2.5 text-right">1</td>
                    <td className="p-2.5 text-right">$0.00</td>
                    <td className="p-2.5 text-right">$0.00</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-2">
              <div className="w-64 space-y-1 text-xs font-mono">
                <div className="flex justify-between text-neutral-400">
                  <span>Subtotal (excl. GST):</span>
                  <span>$247.10 AUD</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>GST (10%):</span>
                  <span>$24.71 AUD</span>
                </div>
                <div className="flex justify-between text-base font-bold text-white border-t border-neutral-800 pt-1">
                  <span>Total Paid (inc. GST):</span>
                  <span className="text-amber-400">$271.81 AUD</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Tracking */}
      {activeTab === 'tracking' && (
        <TrackOrder
          initialOrderNumber={orderNumber || 'APC-92418-SYD'}
          initialEmail="production@foxstudios.com.au"
          onContactConcierge={() => setActiveTab('concierge')}
        />
      )}

      {/* Tab 3: Concierge */}
      {activeTab === 'concierge' && (
        <div className="p-8 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-6 max-w-2xl">
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-white font-mono flex items-center gap-2">
              <Building className="w-5 h-5 text-amber-400" />
              <span>Dedicated Art Department Concierge</span>
            </h3>
            <p className="text-xs text-neutral-400">
              Need custom currency band labels (e.g. fictitious bank name for your screenplay), specific weathering/aging, or multi-case quotes? Message our production liaison directly.
            </p>
          </div>

          {conciergeSent ? (
            <div className="p-6 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <div className="text-sm font-bold text-white font-mono">
                Message Received by Melbourne Production Desk
              </div>
              <p className="text-xs text-neutral-300">
                Logged to <strong>sales@propmoneyaustralia.com.au</strong>. A member of our film props department will call or email <strong>{conciergeEmail || 'you'}</strong> back within 45 minutes during standard studio hours (7am – 7pm AEST).
              </p>
            </div>
          ) : (
            <form onSubmit={handleConciergeSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">
                  Production / Project Name *
                </label>
                <input
                  type="text"
                  required
                  value={conciergeProject}
                  onChange={(e) => setConciergeProject(e.target.value)}
                  placeholder="e.g. Stan Original Series 'Underbelly 2026'"
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg p-2.5 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Contact Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={conciergeEmail}
                    onChange={(e) => setConciergeEmail(e.target.value)}
                    placeholder="production@studio.com.au"
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-lg p-2.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-neutral-400 mb-1">
                    Direct Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={conciergePhone}
                    onChange={(e) => setConciergePhone(e.target.value)}
                    placeholder="0400 000 000"
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-lg p-2.5 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-neutral-400 mb-1">
                  Specific Set Requirements & Shoot Dates *
                </label>
                <textarea
                  rows={4}
                  required
                  value={conciergeMsg}
                  onChange={(e) => setConciergeMsg(e.target.value)}
                  placeholder="e.g. Need 40 stacks of $100s delivered to Docklands Studios Melbourne for scene shooting Thursday 18th..."
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg p-2.5 text-xs text-white"
                />
              </div>

              {conciergeError && (
                <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 space-y-2.5 text-xs font-mono text-amber-200">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{conciergeError}</span>
                  </div>
                  <a
                    href={buildMailtoHref(
                      `[ART DEPT CONCIERGE] ${conciergeProject || 'Studio Project'}`,
                      `Project: ${conciergeProject}\nEmail: ${conciergeEmail}\nPhone: ${conciergePhone || 'N/A'}\n\nRequirements:\n${conciergeMsg}`
                    )}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Request via Email App</span>
                  </a>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmittingConcierge}
                className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 text-neutral-950 font-bold text-xs font-mono cursor-pointer flex items-center gap-2"
              >
                {isSubmittingConcierge ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Transmitting to Art Department Desk...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Direct Studio Inquiry</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
