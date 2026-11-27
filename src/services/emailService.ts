export interface EmailActionResult {
  success: boolean;
  message?: string;
  error?: string;
  code?: string;
}

export interface OrderEmailData {
  orderNumber: string;
  customer: {
    fullName: string;
    productionCompany: string;
    abn: string;
    email: string;
    phone: string;
    address: string;
    suburb: string;
    state: string;
    postcode: string;
    deliveryMethod: string;
    paymentMethod: string;
  };
  items: Array<{
    id: string;
    name: string;
    denomination: string;
    stackSize: string;
    notesCount: number;
    quantity: number;
    pricePerUnit: number;
    totalPrice: number;
  }>;
  pricing: {
    subtotal: number;
    shippingCost: number;
    gst: number;
    grandTotal: number;
    deliveryMethod: string;
    paymentMethod: string;
  };
}

export interface QuoteEmailData {
  studioName: string;
  abn?: string;
  email: string;
  presetTitle: string;
  productName: string;
  stacksCount: number;
  totalNotes: number;
  singleBrickPrice: number;
  discountTier: number;
  finalSubtotal: number;
  gstAmount: number;
  totalIncGst: number;
}

export interface InquiryEmailData {
  name: string;
  email: string;
  phone?: string;
  message: string;
  subject?: string;
}

export interface ConciergeEmailData {
  projectName: string;
  email: string;
  phone?: string;
  requirements: string;
}

export const SUPPORT_EMAIL = 'sales@propmoneyaustralia.com.au';

export function buildMailtoHref(subject: string, body: string): string {
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

async function postEmailApi(payload: Record<string, unknown>): Promise<EmailActionResult> {
  try {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data?.success) {
      return { success: true, message: data.message };
    }
    return {
      success: false,
      code: data?.code || 'EMAIL_FAILED',
      error: data?.error || `Email service returned status ${res.status}.`,
    };
  } catch (err: any) {
    console.error('Failed to dispatch email:', err);
    return {
      success: false,
      code: 'NETWORK_ERROR',
      error: err?.message || 'Network error reaching email server.',
    };
  }
}

export async function sendOrderConfirmation(data: OrderEmailData): Promise<EmailActionResult> {
  return postEmailApi({
    formType: 'order',
    orderNumber: data.orderNumber,
    customer: data.customer,
    items: data.items,
    pricing: data.pricing,
  });
}

export async function sendQuoteRequest(data: QuoteEmailData): Promise<EmailActionResult> {
  return postEmailApi({
    formType: 'quote',
    studioQuote: data,
  });
}

export async function sendStudioInquiry(data: InquiryEmailData): Promise<EmailActionResult> {
  return postEmailApi({
    formType: 'inquiry',
    inquiry: data,
  });
}

export async function sendContactMessage(data: InquiryEmailData): Promise<EmailActionResult> {
  return postEmailApi({
    formType: 'contact',
    inquiry: data,
  });
}

export async function sendConciergeInquiry(data: ConciergeEmailData): Promise<EmailActionResult> {
  return postEmailApi({
    formType: 'concierge',
    concierge: data,
  });
}

export async function sendNewsletterSubscription(email: string): Promise<EmailActionResult> {
  return postEmailApi({
    formType: 'newsletter',
    newsletter: { email },
  });
}
