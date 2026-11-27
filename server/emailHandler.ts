import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

export interface EmailPayload {
  formType: 'order' | 'quote' | 'inquiry' | 'concierge' | 'newsletter' | 'contact';
  orderNumber?: string;
  customer?: {
    fullName?: string;
    productionCompany?: string;
    abn?: string;
    email: string;
    phone?: string;
    address?: string;
    suburb?: string;
    state?: string;
    postcode?: string;
    deliveryMethod?: string;
    paymentMethod?: string;
  };
  items?: Array<{
    id: string;
    name: string;
    denomination: string;
    stackSize: string;
    notesCount: number;
    quantity: number;
    pricePerUnit: number;
    totalPrice: number;
  }>;
  pricing?: {
    subtotal: number;
    shippingCost: number;
    gst: number;
    grandTotal: number;
    deliveryMethod?: string;
    paymentMethod?: string;
  };
  studioQuote?: {
    studioName: string;
    abn?: string;
    email: string;
    presetTitle?: string;
    productName?: string;
    stacksCount: number;
    totalNotes: number;
    singleBrickPrice: number;
    discountTier: number;
    finalSubtotal: number;
    gstAmount: number;
    totalIncGst: number;
  };
  inquiry?: {
    name: string;
    email: string;
    phone?: string;
    message: string;
    subject?: string;
  };
  concierge?: {
    projectName: string;
    email: string;
    phone?: string;
    requirements: string;
  };
  newsletter?: {
    email: string;
  };
}

function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function getSmtpConfig() {
  const host = process.env.SMTP_HOST || 'smtp.zoho.com';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);
  const secure = process.env.SMTP_SECURE !== 'false';
  const user = process.env.SMTP_USER || 'sales@propmoneyaustralia.com.au';
  const pass = process.env.SMTP_PASS || '';
  const from = process.env.EMAIL_FROM || user;
  const adminEmail = process.env.EMAIL_TO || from || 'sales@propmoneyaustralia.com.au';

  return { host, port, secure, user, pass, from, adminEmail };
}

export function createTransporter() {
  const config = getSmtpConfig();
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
    tls: {
      rejectUnauthorized: true,
    },
  });
}

function getBaseEmailLayout(title: string, bodyContent: string): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0a0a0a; color: #f5f5f5; margin: 0; padding: 24px; }
    .container { max-width: 600px; margin: 0 auto; background-color: #171717; border-radius: 12px; border: 1px solid #333333; overflow: hidden; }
    .header { background: linear-gradient(135deg, #d97706, #b45309); padding: 24px; text-align: center; }
    .header h1 { margin: 0; font-size: 22px; color: #0a0a0a; font-weight: 800; letter-spacing: 1px; }
    .header p { margin: 4px 0 0 0; font-size: 12px; color: #1c1917; font-weight: 600; text-transform: uppercase; letter-spacing: 1.5px; }
    .content { padding: 24px; color: #d4d4d4; font-size: 14px; line-height: 1.6; }
    .card { background-color: #262626; border-radius: 8px; border: 1px solid #404040; padding: 16px; margin: 16px 0; }
    .table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    .table th { text-align: left; padding: 8px; border-bottom: 1px solid #404040; color: #fbbf24; font-weight: 600; }
    .table td { padding: 8px; border-bottom: 1px solid #333333; color: #e5e5e5; }
    .total-row td { font-weight: bold; border-top: 2px solid #525252; color: #fbbf24; font-size: 15px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 9999px; font-size: 11px; font-weight: 700; text-transform: uppercase; background-color: #064e3b; color: #34d399; border: 1px solid #059669; }
    .badge-amber { background-color: #78350f; color: #fde68a; border: 1px solid #d97706; }
    .footer { padding: 20px 24px; text-align: center; font-size: 11px; color: #737373; border-top: 1px solid #262626; }
    .footer a { color: #f59e0b; text-decoration: none; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>AUS PROP CASH</h1>
      <p>Australian Motion Picture Money • RBA Compliant</p>
    </div>
    <div class="content">
      ${bodyContent}
    </div>
    <div class="footer">
      <p><strong>AUS PROP CASH AUSTRALIA</strong> • 113 Parkes Road, MELBOURNE, Victoria 3000</p>
      <p>ABN: 51 824 753 190 • Crimes (Currency) Act 1981 Section 22 Compliant</p>
      <p>Official Admin & Sales: <a href="mailto:sales@propmoneyaustralia.com.au">sales@propmoneyaustralia.com.au</a> • +61 480 812 592</p>
    </div>
  </div>
</body>
</html>
  `;
}

export async function processEmail(
  payload: EmailPayload
): Promise<{ success: boolean; message: string; code?: string }> {
  const config = getSmtpConfig();

  if (!config.pass) {
    return {
      success: false,
      code: 'SMTP_NOT_CONFIGURED',
      message: 'Email dispatch is not configured on the server yet (SMTP_PASS secret is missing).',
    };
  }

  const transporter = createTransporter();

  try {
    if (payload.formType === 'order') {
      const orderNum = escapeHtml(payload.orderNumber || `APC-${Date.now()}`);
      const cust = payload.customer || { email: 'unknown@customer.com' };
      const pricing = payload.pricing || { subtotal: 0, shippingCost: 0, gst: 0, grandTotal: 0 };
      const items = payload.items || [];

      const itemsHtml = items
        .map(
          (item) => `
        <tr>
          <td><strong>${escapeHtml(item.name)}</strong><br><span style="font-size: 11px; color: #a3a3a3;">${escapeHtml(item.stackSize)} Note Stack (${Number(item.notesCount) || 0} bills)</span></td>
          <td style="text-align: center;">${Number(item.quantity) || 1}</td>
          <td style="text-align: right;">$${Number(item.pricePerUnit || 0).toFixed(2)} AUD</td>
          <td style="text-align: right;"><strong>$${(Number(item.pricePerUnit || 0) * Number(item.quantity || 1)).toFixed(2)} AUD</strong></td>
        </tr>
      `
        )
        .join('');

      const adminBody = `
        <h2 style="color: #ffffff; margin-top: 0;">New Studio Order Request Received</h2>
        <div style="margin-bottom: 16px;">
          <span class="badge badge-amber">Order #${orderNum}</span>
          <span class="badge">Settlement: ${escapeHtml((cust.paymentMethod || 'invoice_link').toUpperCase())}</span>
        </div>
        <div class="card">
          <h3 style="margin-top: 0; color: #fbbf24; font-size: 14px;">Production & Dispatch Details</h3>
          <p style="margin: 4px 0;"><strong>Customer Name:</strong> ${escapeHtml(cust.fullName || 'N/A')}</p>
          <p style="margin: 4px 0;"><strong>Studio / Company:</strong> ${escapeHtml(cust.productionCompany || 'Independent')}</p>
          <p style="margin: 4px 0;"><strong>ABN:</strong> ${escapeHtml(cust.abn || 'Not Provided')}</p>
          <p style="margin: 4px 0;"><strong>Email:</strong> ${escapeHtml(cust.email)}</p>
          <p style="margin: 4px 0;"><strong>Phone:</strong> ${escapeHtml(cust.phone || 'N/A')}</p>
          <p style="margin: 4px 0;"><strong>Shipping Address:</strong> ${escapeHtml(cust.address || '')}, ${escapeHtml(cust.suburb || '')} ${escapeHtml(cust.state || '')} ${escapeHtml(cust.postcode || '')}</p>
          <p style="margin: 4px 0;"><strong>Courier Method:</strong> ${cust.deliveryMethod === 'express' ? 'Express StarTrack / AusPost' : 'Standard Tracked Parcel'}</p>
        </div>

        <div class="card">
          <h3 style="margin-top: 0; color: #fbbf24; font-size: 14px;">Ordered Prop Currency</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Item</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Price</th>
                <th style="text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
              <tr>
                <td colspan="3" style="text-align: right;">Subtotal:</td>
                <td style="text-align: right;">$${Number(pricing.subtotal || 0).toFixed(2)} AUD</td>
              </tr>
              <tr>
                <td colspan="3" style="text-align: right;">Shipping:</td>
                <td style="text-align: right;">${Number(pricing.shippingCost) === 0 ? 'FREE' : `$${Number(pricing.shippingCost || 0).toFixed(2)} AUD`}</td>
              </tr>
              <tr>
                <td colspan="3" style="text-align: right;">Included GST (10%):</td>
                <td style="text-align: right;">$${Number(pricing.gst || 0).toFixed(2)} AUD</td>
              </tr>
              <tr class="total-row">
                <td colspan="3" style="text-align: right;">Grand Total:</td>
                <td style="text-align: right; color: #fbbf24;">$${Number(pricing.grandTotal || 0).toFixed(2)} AUD</td>
              </tr>
            </tbody>
          </table>
        </div>
      `;

      const customerBody = `
        <h2 style="color: #ffffff; margin-top: 0;">Order Registered • Invoice & Payment Link</h2>
        <p>Dear <strong>${escapeHtml(cust.fullName || 'Valued Customer')}</strong>,</p>
        <p>Thank you for your order with <strong>AUS PROP CASH</strong>. Your request has been logged with our Melbourne fulfillment facility (113 Parkes Road, Melbourne VIC 3000). Our team will issue your payment link / GST tax invoice for settlement prior to same-day dispatch.</p>
        
        <div class="card">
          <p style="margin: 0; color: #fbbf24; font-weight: bold;">Order Reference: #${orderNum}</p>
          <p style="margin: 4px 0 0 0; font-size: 12px; color: #a3a3a3;">Destination: ${escapeHtml(cust.suburb || '')}, ${escapeHtml(cust.state || '')} ${escapeHtml(cust.postcode || '')}</p>
          <p style="margin: 4px 0 0 0; font-size: 12px; color: #a3a3a3;">Shipping: ${cust.deliveryMethod === 'express' ? 'Express StarTrack / AusPost (Next Business Day Metro)' : 'Standard Tracked Parcel'}</p>
        </div>

        <div class="card">
          <h3 style="margin-top: 0; color: #fbbf24; font-size: 14px;">Summary of Items</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Item</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
              <tr class="total-row">
                <td colspan="2" style="text-align: right;">Total Payable (Inc GST):</td>
                <td style="text-align: right; color: #fbbf24;">$${Number(pricing.grandTotal || 0).toFixed(2)} AUD</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p style="font-size: 12px; color: #a3a3a3;">
          Tracking numbers are uploaded upon courier carrier collection at 4:00 PM AEST. For rush call-sheet support, contact our Melbourne logistics desk at <a href="mailto:sales@propmoneyaustralia.com.au" style="color: #fbbf24;">sales@propmoneyaustralia.com.au</a> or +61 480 812 592.
        </p>
      `;

      await transporter.sendMail({
        from: `"AUS PROP CASH Orders" <${config.from}>`,
        to: config.adminEmail,
        replyTo: cust.email,
        subject: `[NEW ORDER] #${orderNum} - $${Number(pricing.grandTotal || 0).toFixed(2)} AUD (${cust.fullName || cust.email})`,
        html: getBaseEmailLayout(`New Order #${orderNum}`, adminBody),
      });

      if (cust.email) {
        try {
          await transporter.sendMail({
            from: `"AUS PROP CASH" <${config.from}>`,
            to: cust.email,
            subject: `[AUS PROP CASH] Order Receipt & RBA Clearance Permit #${orderNum}`,
            html: getBaseEmailLayout(`Order Confirmation #${orderNum}`, customerBody),
          });
        } catch (cErr) {
          console.warn('Customer copy email send warning:', cErr);
        }
      }

      return { success: true, message: `Order #${orderNum} registered and confirmation emailed.` };
    } else if (payload.formType === 'quote') {
      const q = payload.studioQuote;
      if (!q) {
        return { success: false, code: 'INVALID_PAYLOAD', message: 'Quote details missing.' };
      }

      const quoteHtml = `
        <h2 style="color: #ffffff; margin-top: 0;">Studio Bulk PO / Quote Request</h2>
        <div class="card">
          <p><strong>Studio / Production Name:</strong> ${escapeHtml(q.studioName)}</p>
          <p><strong>ABN:</strong> ${escapeHtml(q.abn || 'Not provided')}</p>
          <p><strong>Accounts Email:</strong> ${escapeHtml(q.email)}</p>
          <p><strong>Scene Preset / Configuration:</strong> ${escapeHtml(q.presetTitle || 'Custom Production Order')}</p>
          <p><strong>Banknote Denomination / Product:</strong> ${escapeHtml(q.productName || 'AUD Prop Notes')}</p>
          <p><strong>Volume:</strong> ${Number(q.stacksCount) || 0} Studio Stacks (${(Number(q.totalNotes) || 0).toLocaleString()} total prop notes)</p>
          <p><strong>B2B Studio Discount:</strong> ${(Number(q.discountTier || 0) * 100).toFixed(0)}% OFF</p>
          <p><strong>Subtotal (ex GST):</strong> $${Number(q.finalSubtotal || 0).toFixed(2)} AUD</p>
          <p><strong>GST (10%):</strong> $${Number(q.gstAmount || 0).toFixed(2)} AUD</p>
          <p style="font-size: 16px; color: #fbbf24; font-weight: bold;">Estimated Total (Inc GST): $${Number(q.totalIncGst || 0).toFixed(2)} AUD</p>
        </div>
      `;

      await transporter.sendMail({
        from: `"AUS PROP CASH Quotes" <${config.from}>`,
        to: config.adminEmail,
        replyTo: q.email,
        subject: `[STUDIO QUOTE] ${q.studioName} - ${q.stacksCount} Stacks ($${Number(q.totalIncGst || 0).toFixed(2)} AUD)`,
        html: getBaseEmailLayout('Studio Bulk Quote Request', quoteHtml),
      });

      if (q.email) {
        try {
          await transporter.sendMail({
            from: `"AUS PROP CASH Quotes" <${config.from}>`,
            to: q.email,
            subject: `[AUS PROP CASH] Official Studio Proforma Quote: ${q.studioName}`,
            html: getBaseEmailLayout(
              'Official Studio Proforma Estimate',
              `
              <h2 style="color: #ffffff; margin-top: 0;">Studio Proforma Quote Breakdown</h2>
              <p>Hi ${escapeHtml(q.studioName)},</p>
              <p>Thank you for submitting your studio volume quote request. Here is your proforma quotation breakdown based on current studio tiered pricing:</p>
              ${quoteHtml}
              <p style="font-size: 12px; color: #a3a3a3;">
                Our production accounts desk will review this requisition shortly to confirm stock allocation, courier priority, and net-30 purchase order terms if applicable.
              </p>
            `
            ),
          });
        } catch (cErr) {
          console.warn('Customer quote copy send warning:', cErr);
        }
      }

      return { success: true, message: 'Official studio proforma invoice has been dispatched.' };
    } else if (payload.formType === 'inquiry') {
      const inq = payload.inquiry;
      if (!inq) {
        return { success: false, code: 'INVALID_PAYLOAD', message: 'Inquiry details missing.' };
      }

      const inquiryHtml = `
        <h2 style="color: #ffffff; margin-top: 0;">Urgent Production Inquiry / Call-back</h2>
        <div class="card">
          <p><strong>Contact / Director Name:</strong> ${escapeHtml(inq.name)}</p>
          <p><strong>Production Email:</strong> ${escapeHtml(inq.email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(inq.phone || 'N/A')}</p>
          <p><strong>Production Message / Requirements:</strong></p>
          <div style="background-color: #171717; padding: 12px; border-radius: 6px; border: 1px solid #404040; white-space: pre-wrap; font-family: monospace;">${escapeHtml(inq.message)}</div>
        </div>
      `;

      await transporter.sendMail({
        from: `"AUS PROP CASH Support" <${config.from}>`,
        to: config.adminEmail,
        replyTo: inq.email,
        subject: `[URGENT INQUIRY] Production Request from ${inq.name}`,
        html: getBaseEmailLayout('Urgent Production Inquiry', inquiryHtml),
      });

      if (inq.email) {
        try {
          await transporter.sendMail({
            from: `"AUS PROP CASH" <${config.from}>`,
            to: inq.email,
            subject: `[AUS PROP CASH] We received your production inquiry`,
            html: getBaseEmailLayout(
              'Inquiry Received',
              `
              <h2 style="color: #ffffff; margin-top: 0;">Inquiry Dispatched to Production Desk</h2>
              <p>Hi ${escapeHtml(inq.name)},</p>
              <p>Your message has been assigned to our Melbourne prop logistics desk. A production manager will review your notes and respond promptly.</p>
              <div class="card"><p style="margin: 0; font-style: italic;">"${escapeHtml(inq.message)}"</p></div>
            `
            ),
          });
        } catch (cErr) {
          console.warn('Inquiry customer copy warning:', cErr);
        }
      }

      return { success: true, message: 'Production inquiry dispatched successfully.' };
    } else if (payload.formType === 'concierge') {
      const conc = payload.concierge;
      if (!conc) {
        return { success: false, code: 'INVALID_PAYLOAD', message: 'Concierge details missing.' };
      }

      const conciergeHtml = `
        <h2 style="color: #ffffff; margin-top: 0;">Prop Master Concierge & Art Department Request</h2>
        <div class="card">
          <p><strong>Production / Project Name:</strong> ${escapeHtml(conc.projectName)}</p>
          <p><strong>Production Email:</strong> ${escapeHtml(conc.email)}</p>
          <p><strong>Phone:</strong> ${escapeHtml(conc.phone || 'N/A')}</p>
          <p><strong>Specific Set Requirements & Shoot Dates:</strong></p>
          <div style="background-color: #171717; padding: 12px; border-radius: 6px; border: 1px solid #404040; white-space: pre-wrap; font-family: monospace;">${escapeHtml(conc.requirements)}</div>
        </div>
      `;

      await transporter.sendMail({
        from: `"AUS PROP CASH Concierge" <${config.from}>`,
        to: config.adminEmail,
        replyTo: conc.email,
        subject: `[ART DEPT CONCIERGE] ${conc.projectName} (${conc.email})`,
        html: getBaseEmailLayout('Art Department Concierge Request', conciergeHtml),
      });

      if (conc.email) {
        try {
          await transporter.sendMail({
            from: `"AUS PROP CASH Art Department" <${config.from}>`,
            to: conc.email,
            subject: `[AUS PROP CASH] Concierge Request Received - ${conc.projectName}`,
            html: getBaseEmailLayout(
              'Concierge Request Logged',
              `
              <h2 style="color: #ffffff; margin-top: 0;">Concierge Request Logged</h2>
              <p>Thank you for reaching out to the AUS PROP CASH Art Department Concierge.</p>
              <p>Our head prop master is reviewing your requirements for <strong>${escapeHtml(conc.projectName)}</strong>.</p>
            `
            ),
          });
        } catch (cErr) {
          console.warn('Concierge customer copy warning:', cErr);
        }
      }

      return { success: true, message: 'Concierge request sent to art department desk.' };
    } else if (payload.formType === 'newsletter') {
      const email = payload.newsletter?.email;
      if (!email) {
        return { success: false, code: 'INVALID_PAYLOAD', message: 'Subscriber email is required.' };
      }

      await transporter.sendMail({
        from: `"AUS PROP CASH Club" <${config.from}>`,
        to: config.adminEmail,
        replyTo: email,
        subject: `[NEW SUBSCRIBER] Australian Filmmakers Club - ${email}`,
        html: getBaseEmailLayout(
          'New Club Subscriber',
          `
          <h2 style="color: #ffffff; margin-top: 0;">New Filmmaker Club Subscriber</h2>
          <div class="card">
            <p><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p><strong>Issued Promo Code:</strong> AUSPROP10 (10% Off)</p>
          </div>
        `
        ),
      });

      try {
        await transporter.sendMail({
          from: `"AUS PROP CASH" <${config.from}>`,
          to: email,
          subject: `[AUS PROP CASH] Welcome! Your 10% Studio Promo Code & Legal Guide`,
          html: getBaseEmailLayout(
            'Welcome to the Creators Club',
            `
            <h2 style="color: #ffffff; margin-top: 0;">Welcome to the Australian Filmmakers Club!</h2>
            <p>Thank you for subscribing to updates from AUS PROP CASH.</p>
            <div class="card" style="text-align: center;">
              <p style="font-size: 13px; color: #a3a3a3; margin-top: 0;">Use your 10% studio discount code at checkout:</p>
              <div style="font-size: 24px; font-weight: 900; letter-spacing: 3px; color: #fbbf24; padding: 12px; background-color: #0a0a0a; border-radius: 8px; border: 1px dashed #d97706; display: inline-block;">
                AUSPROP10
              </div>
            </div>
            <p style="font-size: 13px;">
              <strong>RBA Compliance Guide Summary:</strong><br>
              Under Crimes (Currency) Act 1981 Section 22, prop money utilized in Australian productions must feature clear "FOR MOTION PICTURE USE ONLY" markings and altered architectural details. All AUS PROP CASH stacks satisfy this standard.
            </p>
          `
          ),
        });
      } catch (cErr) {
        console.warn('Newsletter welcome email warning:', cErr);
      }

      return { success: true, message: 'Welcome email and 10% code dispatched.' };
    } else {
      const inq = payload.inquiry;
      if (!inq) {
        return { success: false, code: 'INVALID_PAYLOAD', message: 'Contact message missing.' };
      }

      await transporter.sendMail({
        from: `"AUS PROP CASH Contact" <${config.from}>`,
        to: config.adminEmail,
        replyTo: inq.email,
        subject: `[CONTACT] ${inq.subject || 'Website Message'} from ${inq.name}`,
        html: getBaseEmailLayout(
          'Website Message',
          `
          <div class="card">
            <p><strong>From:</strong> ${escapeHtml(inq.name)} (${escapeHtml(inq.email)})</p>
            <p><strong>Phone:</strong> ${escapeHtml(inq.phone || 'N/A')}</p>
            <p><strong>Message:</strong></p>
            <div style="white-space: pre-wrap;">${escapeHtml(inq.message)}</div>
          </div>
        `
        ),
      });

      if (inq.email) {
        try {
          await transporter.sendMail({
            from: `"AUS PROP CASH" <${config.from}>`,
            to: inq.email,
            subject: `[AUS PROP CASH] We received your message`,
            html: getBaseEmailLayout(
              'Message Received',
              `
              <h2 style="color: #ffffff; margin-top: 0;">Thank you for contacting AUS PROP CASH</h2>
              <p>Hi ${escapeHtml(inq.name)},</p>
              <p>We received your message and our Melbourne production desk will reply to you shortly.</p>
            `
            ),
          });
        } catch (cErr) {
          console.warn('Contact customer copy warning:', cErr);
        }
      }

      return { success: true, message: 'Message sent successfully.' };
    }
  } catch (error: any) {
    console.error('SMTP Process Error:', error);
    return {
      success: false,
      code: 'SMTP_SEND_FAILED',
      message: error?.message || 'Unable to connect to mail server.',
    };
  }
}
