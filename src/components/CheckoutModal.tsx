import React, { useState } from 'react';
import { CartItem } from '../types';
import {
  sendOrderConfirmation,
  buildMailtoHref,
  SUPPORT_EMAIL
} from '../services/emailService';
import {
  X,
  ShieldCheck,
  CheckCircle,
  Lock,
  Loader2,
  Mail,
  AlertTriangle,
  Copy,
  Check,
  Phone
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onOrderSuccess: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  onOrderSuccess,
}) => {
  const [step, setStep] = useState<'details' | 'success' | 'fallback'>('details');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderNumber] = useState(() => `APC-2026-${Math.floor(100000 + Math.random() * 900000)}`);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    productionCompany: '',
    abn: '',
    email: '',
    phone: '',
    address: '',
    suburb: '',
    state: 'VIC',
    postcode: '',
    deliveryMethod: 'express',
    paymentMethod: 'invoice_link',
  });

  if (!isOpen) return null;

  const rawSubtotal = cartItems.reduce((sum, item) => sum + item.pricePerUnit * item.quantity, 0);
  const isFreeShipping = rawSubtotal >= 99.0;
  const shippingCost = isFreeShipping ? 0 : formData.deliveryMethod === 'express' ? 14.95 : 9.95;
  const grandTotal = rawSubtotal + shippingCost;
  const gst = grandTotal / 11;

  const formatOrderText = () => {
    const lines = [
      `Order Reference: #${orderNumber}`,
      `Name: ${formData.fullName}`,
      `Company / Studio: ${formData.productionCompany || 'N/A'}`,
      `ABN: ${formData.abn || 'N/A'}`,
      `Email: ${formData.email}`,
      `Phone: ${formData.phone}`,
      `Shipping Address: ${formData.address}, ${formData.suburb} ${formData.state} ${formData.postcode}`,
      `Delivery Method: ${formData.deliveryMethod === 'express' ? 'Express StarTrack / AusPost' : 'Standard Tracked Parcel'}`,
      `Settlement Method: ${formData.paymentMethod}`,
      '',
      'Items:',
      ...cartItems.map(
        (item) =>
          `- ${item.name} (${item.stackSize} stack) x ${item.quantity} = $${(item.pricePerUnit * item.quantity).toFixed(2)} AUD`
      ),
      '',
      `Subtotal: $${rawSubtotal.toFixed(2)} AUD`,
      `Shipping: ${shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)} AUD`}`,
      `Included GST: $${gst.toFixed(2)} AUD`,
      `Total Payable: $${grandTotal.toFixed(2)} AUD`,
    ];
    return lines.join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setIsSubmitting(true);
    setSubmitError(null);

    const res = await sendOrderConfirmation({
      orderNumber,
      customer: formData,
      items: cartItems.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        denomination: item.product.denomination,
        stackSize: item.stackSize,
        notesCount: item.notesCount,
        quantity: item.quantity,
        pricePerUnit: item.pricePerUnit,
        totalPrice: item.pricePerUnit * item.quantity,
      })),
      pricing: {
        subtotal: rawSubtotal,
        shippingCost,
        gst,
        grandTotal,
        deliveryMethod: formData.deliveryMethod,
        paymentMethod: formData.paymentMethod,
      },
    });

    setIsSubmitting(false);

    if (res.success) {
      setStep('success');
    } else {
      setSubmitError(
        res.error || 'Could not reach the automated email dispatch server.'
      );
      setStep('fallback');
    }
  };

  const handleCopySummary = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(formatOrderText());
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    }
  };

  const handleFinish = () => {
    onOrderSuccess();
    onClose();
  };

  const mailtoHref = buildMailtoHref(
    `[ORDER] #${orderNumber} - $${grandTotal.toFixed(2)} AUD (${formData.fullName})`,
    formatOrderText()
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative max-w-2xl w-full bg-neutral-950 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">

        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            <h3 className="text-base font-bold text-white font-mono">
              {step === 'details'
                ? 'Australian Studio Checkout & Invoice Request'
                : step === 'success'
                ? 'Order Logged • Payment Link & Invoice Sent'
                : 'Action Required • Send Order Directly'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout modal"
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 sm:p-6 overflow-y-auto">
          {step === 'details' && (
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Production Contact Information */}
              <div className="space-y-3">
                <div className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                  1. Contact &amp; Billing Details
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                      Full Name / Contact Person *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jordan Taylor"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full bg-neutral-900 text-xs text-white px-3 py-2 rounded-lg border border-neutral-800 focus:border-amber-400 focus:outline-hidden font-mono placeholder:text-neutral-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                      Production Company / Studio (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Melbourne Film Unit Pty Ltd"
                      value={formData.productionCompany}
                      onChange={(e) => setFormData({ ...formData, productionCompany: e.target.value })}
                      className="w-full bg-neutral-900 text-xs text-white px-3 py-2 rounded-lg border border-neutral-800 focus:border-amber-400 focus:outline-hidden font-mono placeholder:text-neutral-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                      Customer Email (for invoice &amp; tracking) *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@domain.com.au"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-neutral-900 text-xs text-white px-3 py-2 rounded-lg border border-neutral-800 focus:border-amber-400 focus:outline-hidden font-mono placeholder:text-neutral-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                      Mobile / Studio Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="0400 000 000"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-neutral-900 text-xs text-white px-3 py-2 rounded-lg border border-neutral-800 focus:border-amber-400 focus:outline-hidden font-mono placeholder:text-neutral-600"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-mono text-neutral-400 mb-1">
                      Buyer ABN (Optional — for GST Tax Invoice)
                    </label>
                    <input
                      type="text"
                      placeholder="XX XXX XXX XXX"
                      value={formData.abn}
                      onChange={(e) => setFormData({ ...formData, abn: e.target.value })}
                      className="w-full bg-neutral-900 text-xs text-white px-3 py-2 rounded-lg border border-neutral-800 focus:border-amber-400 focus:outline-hidden font-mono placeholder:text-neutral-600"
                    />
                  </div>
                </div>
              </div>

              {/* Australian Shipping Address */}
              <div className="space-y-3 pt-3 border-t border-neutral-800">
                <div className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                  2. Australian Delivery Address
                </div>
                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Street Address or Sound Stage"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full bg-neutral-900 text-xs text-white px-3 py-2 rounded-lg border border-neutral-800 focus:border-amber-400 focus:outline-hidden font-mono placeholder:text-neutral-600"
                  />
                  <div className="grid grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Suburb"
                      value={formData.suburb}
                      onChange={(e) => setFormData({ ...formData, suburb: e.target.value })}
                      className="bg-neutral-900 text-xs text-white px-3 py-2 rounded-lg border border-neutral-800 focus:border-amber-400 focus:outline-hidden font-mono placeholder:text-neutral-600"
                    />
                    <select
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="bg-neutral-900 text-xs text-white px-3 py-2 rounded-lg border border-neutral-800 focus:border-amber-400 focus:outline-hidden font-mono cursor-pointer"
                    >
                      <option value="VIC">VIC (Melbourne Metro)</option>
                      <option value="NSW">NSW (Sydney Metro)</option>
                      <option value="QLD">QLD (Brisbane / Gold Coast)</option>
                      <option value="WA">WA (Perth Metro)</option>
                      <option value="SA">SA (Adelaide Metro)</option>
                      <option value="ACT">ACT (Canberra)</option>
                      <option value="TAS">TAS (Hobart)</option>
                      <option value="NT">NT (Darwin)</option>
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Postcode"
                      value={formData.postcode}
                      onChange={(e) => setFormData({ ...formData, postcode: e.target.value })}
                      className="bg-neutral-900 text-xs text-white px-3 py-2 rounded-lg border border-neutral-800 focus:border-amber-400 focus:outline-hidden font-mono placeholder:text-neutral-600"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Option */}
              <div className="space-y-2 pt-3 border-t border-neutral-800">
                <div className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                  3. Australian Dispatch Speed
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  <label
                    className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer ${
                      formData.deliveryMethod === 'express'
                        ? 'bg-neutral-900 border-amber-400'
                        : 'bg-neutral-950 border-neutral-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="delivery"
                        checked={formData.deliveryMethod === 'express'}
                        onChange={() => setFormData({ ...formData, deliveryMethod: 'express' })}
                        className="accent-amber-400"
                      />
                      <div>
                        <div className="font-bold text-white">Express StarTrack / AusPost</div>
                        <div className="text-[10px] text-neutral-400">Next Business Day Metro</div>
                      </div>
                    </div>
                    <span className="font-bold text-emerald-400">
                      {isFreeShipping ? 'FREE' : '$14.95 AUD'}
                    </span>
                  </label>

                  <label
                    className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer ${
                      formData.deliveryMethod === 'standard'
                        ? 'bg-neutral-900 border-amber-400'
                        : 'bg-neutral-950 border-neutral-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="delivery"
                        checked={formData.deliveryMethod === 'standard'}
                        onChange={() => setFormData({ ...formData, deliveryMethod: 'standard' })}
                        className="accent-amber-400"
                      />
                      <div>
                        <div className="font-bold text-white">Standard Tracked Parcel</div>
                        <div className="text-[10px] text-neutral-400">2-4 Business Days Transit</div>
                      </div>
                    </div>
                    <span className="font-bold text-neutral-300">
                      {isFreeShipping ? 'FREE' : '$9.95 AUD'}
                    </span>
                  </label>
                </div>
              </div>

              {/* Settlement Method */}
              <div className="space-y-2 pt-3 border-t border-neutral-800">
                <div className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                  4. Preferred Payment / Invoice Method
                </div>
                <p className="text-[11px] text-neutral-400 font-mono">
                  No card details are collected here. We email your secure payment link or GST Tax Invoice immediately so you can finalize settlement before dispatch.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono text-center">
                  {[
                    { id: 'invoice_link', label: 'Card / Apple Pay / PayID Link' },
                    { id: 'bank_transfer', label: 'Bank Transfer / EFT' },
                    { id: 'po', label: 'Studio 30-Day PO (ABN)' },
                  ].map((pay) => (
                    <button
                      key={pay.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, paymentMethod: pay.id })}
                      className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                        formData.paymentMethod === pay.id
                          ? 'bg-amber-500 text-neutral-950 font-bold border-amber-400'
                          : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-neutral-700'
                      }`}
                    >
                      {pay.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Summary Bar */}
              <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2 text-xs font-mono">
                <div className="flex justify-between text-neutral-400">
                  <span>Order Items ({cartItems.reduce((acc, i) => acc + i.quantity, 0)} items):</span>
                  <span>${rawSubtotal.toFixed(2)} AUD</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Delivery ({formData.deliveryMethod === 'express' ? 'Express' : 'Standard'}):</span>
                  <span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)} AUD`}</span>
                </div>
                <div className="flex justify-between text-neutral-400">
                  <span>Included Australian GST (10%):</span>
                  <span>${gst.toFixed(2)} AUD</span>
                </div>
                <div className="pt-2 border-t border-neutral-800 flex justify-between items-baseline text-sm font-bold text-white">
                  <span>Total Payable:</span>
                  <span className="text-xl text-amber-400 font-black">${grandTotal.toFixed(2)} AUD</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || cartItems.length === 0}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-70 text-neutral-950 font-black font-mono tracking-wider uppercase text-sm shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-neutral-950" />
                    <span>Submitting Order &amp; Generating Invoice...</span>
                  </>
                ) : (
                  <span>Submit Order &amp; Request Invoice (${grandTotal.toFixed(2)} AUD)</span>
                )}
              </button>
            </form>
          )}

          {step === 'success' && (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle className="w-10 h-10" />
              </div>

              <div className="space-y-1">
                <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-widest">
                  Order #{orderNumber}
                </span>
                <h3 className="text-2xl font-black font-mono text-white">
                  Order Logged &amp; Confirmation Sent!
                </h3>
                <p className="text-xs text-neutral-300 max-w-md mx-auto">
                  Thank you, <strong>{formData.fullName}</strong>. Your order details and GST tax invoice have been emailed to <strong>{formData.email}</strong> and routed to our Melbourne dispatch desk ({SUPPORT_EMAIL}).
                </p>
              </div>

              <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 text-left space-y-3 text-xs font-mono">
                <div className="flex items-center justify-between text-emerald-400 font-bold border-b border-neutral-800 pb-2">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>RBA Legal Clearance Dossier Included</span>
                  </span>
                  <span>ABN: 51 824 753 190</span>
                </div>
                <div className="text-neutral-300 space-y-1 text-[11px]">
                  <div>• Payment link / settlement instructions sent to: <strong>{formData.email}</strong></div>
                  <div>• Dispatched from: <strong>113 Parkes Road, Melbourne VIC 3000</strong></div>
                  <div>• Track your order anytime in the Studio Portal using <strong>#{orderNumber}</strong></div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleFinish}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs font-mono transition-colors cursor-pointer"
                >
                  Return to Store Catalog
                </button>
              </div>
            </div>
          )}

          {step === 'fallback' && (
            <div className="space-y-5 py-2 font-mono text-xs">
              <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-sm font-bold text-white">
                    Automated Email Dispatch Is Currently Offline
                  </div>
                  <p className="text-neutral-300 leading-relaxed">
                    {submitError || 'The automated mail server could not deliver your order email.'} Your order <strong>#{orderNumber}</strong> has <strong>not</strong> been emailed yet—please send it directly using one of the instant options below so we can dispatch your order right away.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2 text-[11px] text-neutral-300 whitespace-pre-wrap max-h-48 overflow-y-auto">
                {formatOrderText()}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={mailtoHref}
                  className="py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send Order via Email App</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="py-3 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold flex items-center justify-center gap-2 border border-neutral-700 cursor-pointer transition-colors"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Order Summary Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy Order Summary</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-neutral-800">
                <a
                  href="tel:+61480812592"
                  className="inline-flex items-center gap-2 text-amber-400 hover:underline font-bold"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Direct Dispatch: +61 480 812 592</span>
                </a>

                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="px-4 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 cursor-pointer"
                >
                  Back to Order Form
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
