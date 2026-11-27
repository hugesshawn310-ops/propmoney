export type OrderStatus =
  | 'processing'
  | 'compliance_check'
  | 'dispatched'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered';

export interface TrackingEvent {
  id: string;
  date: string;
  time: string;
  location: string;
  title: string;
  description: string;
  status: OrderStatus;
  completed: boolean;
}

export interface TrackedOrderItem {
  id: string;
  name: string;
  denomination: string;
  notesCount: number;
  quantity: number;
  securityBatch: string;
  serialPrefix: string;
}

export interface OrderTrackingResult {
  orderNumber: string;
  email: string;
  productionCompany: string;
  projectName: string;
  orderDate: string;
  estimatedDelivery: string;
  carrier: string;
  trackingNumber: string;
  status: OrderStatus;
  statusBadge: string;
  statusDescription: string;
  dispatchFacility: {
    name: string;
    address: string;
    city: string;
    state: string;
    postcode: string;
  };
  deliveryAddress: {
    recipient: string;
    productionCompany: string;
    facility: string;
    street: string;
    suburb: string;
    state: string;
    postcode: string;
  };
  items: TrackedOrderItem[];
  timeline: TrackingEvent[];
  tamperSealId: string;
  rbaComplianceRef: string;
  customsDeclarationNote: string;
}

// Built-in verified sample orders for film production houses
const KNOWN_ORDERS: Record<string, Partial<OrderTrackingResult>> = {
  'APC-92418-SYD': {
    orderNumber: 'APC-92418-SYD',
    email: 'production@foxstudios.com.au',
    productionCompany: 'Sydney Pictures & Television Pty Ltd',
    projectName: "Stan Original Feature 'Underbelly 2026'",
    orderDate: 'October 29, 2026',
    estimatedDelivery: 'Today by 2:30 PM AEST',
    carrier: 'StarTrack Express Priority Air',
    trackingNumber: 'ST-AU-982341-SYD',
    status: 'out_for_delivery',
    statusBadge: 'Out for Stage Delivery',
    statusDescription: 'Onboard StarTrack priority van for direct stage door delivery at Fox Studios.',
    dispatchFacility: {
      name: 'Central Prop Vault & Vault Dispatch',
      address: '113 Parkes Road',
      city: 'Melbourne',
      state: 'Victoria',
      postcode: '3000',
    },
    deliveryAddress: {
      recipient: 'Sarah Jenkins (Props Master)',
      productionCompany: 'Sydney Pictures & Television',
      facility: 'Fox Studios Australia - Stage 2 Door',
      street: 'Driver Avenue',
      suburb: 'Moore Park',
      state: 'NSW',
      postcode: '2021',
    },
    items: [
      {
        id: 'item-1',
        name: 'The High-Roller Pack ($50 & $100 Cinema Stacks)',
        denomination: '$50 / $100',
        notesCount: 200,
        quantity: 2,
        securityBatch: 'BATCH-2026-HR-99',
        serialPrefix: 'SPEC-NSW-2940',
      },
      {
        id: 'item-2',
        name: '$100 AUD Cinema Grade Prop Note Stack (100 Notes)',
        denomination: '$100',
        notesCount: 100,
        quantity: 3,
        securityBatch: 'BATCH-2026-AU100-33',
        serialPrefix: 'PROP-SYD-8102',
      },
      {
        id: 'item-3',
        name: 'Reserve Bank of Australia Compliance Certificate Dossier',
        denomination: 'Document',
        notesCount: 1,
        quantity: 1,
        securityBatch: 'RBA-AUTH-DOC-2026',
        serialPrefix: 'RBA-LEGAL-22',
      },
    ],
    timeline: [
      {
        id: 't-5',
        date: 'Today',
        time: '08:14 AM',
        location: 'Sydney Domestic Airport Hub (StarTrack Depot)',
        title: 'Out for Priority Courier Delivery',
        description: 'Loaded onto courier van #12. Dedicated stage door signature required upon receipt.',
        status: 'out_for_delivery',
        completed: true,
      },
      {
        id: 't-4',
        date: 'Today',
        time: '05:32 AM',
        location: 'Sydney Kingsford Smith Air Freight Cargo Terminal',
        title: 'Arrived at Destination Air Cargo Depot',
        description: 'Aircraft flight QF-7312 arrived from Melbourne. Security containers deplaned and scanned.',
        status: 'in_transit',
        completed: true,
      },
      {
        id: 't-3',
        date: 'Yesterday',
        time: '09:45 PM',
        location: 'StarTrack Melbourne Tullamarine Sorting Super-Hub',
        title: 'Departed Logistics Facility',
        description: 'Cleared outbound overnight express air freight manifest to Sydney.',
        status: 'dispatched',
        completed: true,
      },
      {
        id: 't-2',
        date: 'Yesterday',
        time: '04:15 PM',
        location: '113 Parkes Road, Melbourne VIC 3000',
        title: 'Dispatched from Melbourne Prop Vault',
        description: 'Handed to StarTrack Express Courier. Tamper-evident lock #SEAL-98418-MEL applied.',
        status: 'dispatched',
        completed: true,
      },
      {
        id: 't-1',
        date: 'Oct 29, 2026',
        time: '01:30 PM',
        location: 'Melbourne Print Facility (113 Parkes Road)',
        title: 'RBA Theatrical Specification Sealing',
        description: 'Bills inspected by Lead Prop Master. Crimes (Currency) Act 1981 Section 22 compliance verified.',
        status: 'compliance_check',
        completed: true,
      },
      {
        id: 't-0',
        date: 'Oct 29, 2026',
        time: '10:04 AM',
        location: 'AUS PROP CASH Production Portal',
        title: 'Order Confirmed & GST Invoice Issued',
        description: 'ABN verified (74 123 456 789). Production account cleared for priority dispatch.',
        status: 'processing',
        completed: true,
      },
    ],
    tamperSealId: 'MEL-SEAL-88912-TAMPER-SAFE',
    rbaComplianceRef: 'RBA-NSW-COMP-2026-92418',
    customsDeclarationNote: 'Certified non-negotiable theatrical cinema prop currency. Legal under Australian Federal Law.',
  },

  'APC-88219-MEL': {
    orderNumber: 'APC-88219-MEL',
    email: 'art@docklandsstudios.com.au',
    productionCompany: 'Southern Star Television Productions',
    projectName: 'Melbourne Crime Drama Miniseries',
    orderDate: 'October 27, 2026',
    estimatedDelivery: 'Delivered (Signed by Mark V.)',
    carrier: 'StarTrack Courier Same-Day Metro',
    trackingNumber: 'ST-MEL-449102-EXP',
    status: 'delivered',
    statusBadge: 'Delivered to Stage Door',
    statusDescription: 'Package safely delivered and signed for at Docklands Studios Melbourne Stage 4.',
    dispatchFacility: {
      name: 'Central Prop Vault & Vault Dispatch',
      address: '113 Parkes Road',
      city: 'Melbourne',
      state: 'Victoria',
      postcode: '3000',
    },
    deliveryAddress: {
      recipient: 'Mark Vance (Art Director)',
      productionCompany: 'Southern Star Television Productions',
      facility: 'Docklands Studios Melbourne - Stage 4 Reception',
      street: '476 Docklands Drive',
      suburb: 'Docklands',
      state: 'VIC',
      postcode: '3008',
    },
    items: [
      {
        id: 'item-1',
        name: '$50 AUD Cinema Prop Note Brick (100 Notes)',
        denomination: '$50',
        notesCount: 100,
        quantity: 5,
        securityBatch: 'BATCH-2026-AU50-84',
        serialPrefix: 'PROP-MEL-7719',
      },
    ],
    timeline: [
      {
        id: 't-4',
        date: 'Oct 28, 2026',
        time: '02:45 PM',
        location: 'Docklands Studios Melbourne - Stage 4',
        title: 'Delivered - Direct Stage Door Signature',
        description: 'Signed by M. Vance. Tamper seal intact and inspected.',
        status: 'delivered',
        completed: true,
      },
      {
        id: 't-3',
        date: 'Oct 28, 2026',
        time: '01:10 PM',
        location: 'Melbourne CBD Metro Express Van 04',
        title: 'Out for Urgent Courier Delivery',
        description: 'Courier en route to Docklands Studios production entrance.',
        status: 'out_for_delivery',
        completed: true,
      },
      {
        id: 't-2',
        date: 'Oct 28, 2026',
        time: '11:30 AM',
        location: '113 Parkes Road, Melbourne VIC 3000',
        title: 'Dispatched from Melbourne Prop Facility',
        description: 'Collected by StarTrack Same-Day Metro Courier driver.',
        status: 'dispatched',
        completed: true,
      },
      {
        id: 't-1',
        date: 'Oct 27, 2026',
        time: '03:15 PM',
        location: '113 Parkes Road, Melbourne VIC 3000',
        title: 'Order Packaged & Compliance Certified',
        description: 'Quality checked for ultra-matte non-reflective surface and RBA legal markings.',
        status: 'compliance_check',
        completed: true,
      },
    ],
    tamperSealId: 'MEL-SEAL-77192-TAMPER-SAFE',
    rbaComplianceRef: 'RBA-VIC-COMP-2026-88219',
    customsDeclarationNote: 'Strictly theatrical prop paper. Compliant with RBA guidelines.',
  },

  'APC-10492-QLD': {
    orderNumber: 'APC-10492-QLD',
    email: 'props@village-roadshow.com.au',
    productionCompany: 'Gold Coast Pictures International',
    projectName: 'International Action Blockbuster 2027',
    orderDate: 'October 30, 2026',
    estimatedDelivery: 'Tomorrow by 11:00 AM AEST',
    carrier: 'Australia Post Express Courier Air',
    trackingNumber: 'AP-EXP-772910-QLD',
    status: 'in_transit',
    statusBadge: 'In Transit - Air Freight',
    statusDescription: 'Consignment in transit between Melbourne Tullamarine and Brisbane Air Cargo Hub.',
    dispatchFacility: {
      name: 'Central Prop Vault & Vault Dispatch',
      address: '113 Parkes Road',
      city: 'Melbourne',
      state: 'Victoria',
      postcode: '3000',
    },
    deliveryAddress: {
      recipient: 'David O’Connor (Props Coordinator)',
      productionCompany: 'Gold Coast Pictures International',
      facility: 'Village Roadshow Studios - Prop Dept Building 9',
      street: 'Entertainment Road',
      suburb: 'Oxenford',
      state: 'QLD',
      postcode: '4210',
    },
    items: [
      {
        id: 'item-1',
        name: 'The Billionaire Case Pack ($100 Full Stacks - 1,000 Notes)',
        denomination: '$100',
        notesCount: 1000,
        quantity: 1,
        securityBatch: 'BATCH-2026-AU100-CASE-01',
        serialPrefix: 'PROP-QLD-9104',
      },
    ],
    timeline: [
      {
        id: 't-3',
        date: 'Today',
        time: '10:15 AM',
        location: 'Melbourne Airport Express Cargo Centre',
        title: 'Processed Through Air Freight Facility',
        description: 'Loaded onto flight VA-321 bound for Brisbane Airport.',
        status: 'in_transit',
        completed: true,
      },
      {
        id: 't-2',
        date: 'Yesterday',
        time: '04:50 PM',
        location: '113 Parkes Road, Melbourne VIC 3000',
        title: 'Dispatched from Melbourne Logistics Centre',
        description: 'Scanned into Australia Post Express network with priority tracking.',
        status: 'dispatched',
        completed: true,
      },
      {
        id: 't-1',
        date: 'Oct 30, 2026',
        time: '02:00 PM',
        location: '113 Parkes Road, Melbourne VIC 3000',
        title: 'Order Packaged & Compliance Certified',
        description: 'Certified under Crimes (Currency) Act 1981 Section 22.',
        status: 'compliance_check',
        completed: true,
      },
    ],
    tamperSealId: 'MEL-SEAL-66291-TAMPER-SAFE',
    rbaComplianceRef: 'RBA-QLD-COMP-2026-10492',
    customsDeclarationNote: 'Cinema Prop Currency for licensed feature production.',
  },
};

/**
 * Generate a coherent, realistic tracking result for any arbitrary order number and email.
 */
function generateDynamicOrder(orderNumber: string, email: string): OrderTrackingResult {
  const cleanOrder = orderNumber.trim().toUpperCase();
  const cleanEmail = email.trim().toLowerCase();

  // Deduce destination from suffix or generate reasonable Australian studio location
  let city = 'Sydney';
  let state = 'NSW';
  let postcode = '2000';
  let facility = 'Production Studios Stage Door';

  if (cleanOrder.includes('MEL') || cleanOrder.includes('VIC')) {
    city = 'Melbourne';
    state = 'VIC';
    postcode = '3000';
    facility = 'Docklands Studios Stage Door';
  } else if (cleanOrder.includes('QLD') || cleanOrder.includes('BNE') || cleanOrder.includes('GC')) {
    city = 'Gold Coast';
    state = 'QLD';
    postcode = '4217';
    facility = 'Village Roadshow Studios Prop Gate';
  } else if (cleanOrder.includes('PER') || cleanOrder.includes('WA')) {
    city = 'Perth';
    state = 'WA';
    postcode = '6000';
    facility = 'Perth Film Hub Stages';
  } else if (cleanOrder.includes('ADE') || cleanOrder.includes('SA')) {
    city = 'Adelaide';
    state = 'SA';
    postcode = '5000';
    facility = 'Adelaide Studios Stage 1';
  }

  // Derive pseudo-random numbers from order string for determinism
  let hash = 0;
  for (let i = 0; i < cleanOrder.length; i++) {
    hash = (hash * 31 + cleanOrder.charCodeAt(i)) % 10000;
  }

  const carrier = hash % 2 === 0 ? 'StarTrack Express Priority Air' : 'Australia Post Express Courier';
  const trackingNumber = `ST-AU-${Math.abs(hash * 97 + 10243).toString().slice(0, 6)}-${state}`;
  const tamperSealId = `MEL-SEAL-${Math.abs(hash * 37 + 1042).toString().slice(0, 5)}-TAMPER-SAFE`;
  const rbaComplianceRef = `RBA-${state}-COMP-2026-${Math.abs(hash * 19 + 5402).toString().slice(0, 5)}`;

  return {
    orderNumber: cleanOrder,
    email: cleanEmail,
    productionCompany: `${city} Cinema & Television Productions`,
    projectName: 'Australian Commercial & Film Project',
    orderDate: 'October 29, 2026',
    estimatedDelivery: 'Tomorrow by 1:00 PM AEST',
    carrier,
    trackingNumber,
    status: 'in_transit',
    statusBadge: 'In Transit - Express Courier',
    statusDescription: `Consignment en route to ${city} production hub. Tracked and sealed at Melbourne facility.`,
    dispatchFacility: {
      name: 'Central Prop Vault & Vault Dispatch',
      address: '113 Parkes Road',
      city: 'Melbourne',
      state: 'Victoria',
      postcode: '3000',
    },
    deliveryAddress: {
      recipient: 'Art Department / Props Master',
      productionCompany: `${city} Cinema Productions`,
      facility,
      street: 'Studio Way',
      suburb: city,
      state,
      postcode,
    },
    items: [
      {
        id: 'item-1',
        name: '$100 AUD Cinema Grade Prop Note Stack (100 Notes)',
        denomination: '$100',
        notesCount: 100,
        quantity: 2,
        securityBatch: `BATCH-2026-${city.slice(0, 3).toUpperCase()}-01`,
        serialPrefix: `PROP-${city.slice(0, 3).toUpperCase()}-1042`,
      },
      {
        id: 'item-2',
        name: 'Reserve Bank of Australia Compliance Certificate Dossier',
        denomination: 'Document',
        notesCount: 1,
        quantity: 1,
        securityBatch: 'RBA-AUTH-DOC-2026',
        serialPrefix: 'RBA-LEGAL-22',
      },
    ],
    timeline: [
      {
        id: 't-3',
        date: 'Today',
        time: '09:40 AM',
        location: `In Transit to ${city} Logistics Hub`,
        title: 'In Transit with Express Courier',
        description: `Shipment departed Melbourne sorting center. Direct route to ${city} air cargo.`,
        status: 'in_transit',
        completed: true,
      },
      {
        id: 't-2',
        date: 'Yesterday',
        time: '04:15 PM',
        location: '113 Parkes Road, Melbourne VIC 3000',
        title: 'Dispatched from Melbourne Prop Vault',
        description: `Handed to ${carrier}. Tamper-evident lock #${tamperSealId} recorded on manifest.`,
        status: 'dispatched',
        completed: true,
      },
      {
        id: 't-1',
        date: 'Oct 29, 2026',
        time: '02:00 PM',
        location: '113 Parkes Road, Melbourne VIC 3000',
        title: 'RBA Spec Verification & Security Hologram Sealing',
        description: 'Verified one-sided / non-polymer specification according to Crimes (Currency) Act 1981.',
        status: 'compliance_check',
        completed: true,
      },
      {
        id: 't-0',
        date: 'Oct 29, 2026',
        time: '10:30 AM',
        location: 'AUS PROP CASH Production Portal',
        title: 'Order Confirmed & GST Invoice Issued',
        description: 'Order confirmed and registered to production desk.',
        status: 'processing',
        completed: true,
      },
    ],
    tamperSealId,
    rbaComplianceRef,
    customsDeclarationNote: 'Theatrical prop paper. Non-negotiable cinema replica.',
  };
}

/**
 * Fetch shipping status using mock API with simulated network delay.
 * Queries server `/api/track-order` first; falls back gracefully to client data generator.
 */
export async function fetchOrderStatus(
  orderNumber: string,
  email: string
): Promise<OrderTrackingResult> {
  const cleanOrder = orderNumber.trim().toUpperCase();
  const cleanEmail = email.trim().toLowerCase();

  if (!cleanOrder) {
    throw new Error('Please enter a valid Order Number (e.g., APC-92418-SYD).');
  }

  if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
    throw new Error('Please enter a valid production or billing email address.');
  }

  // Attempt to hit the server endpoint
  try {
    const res = await fetch('/api/track-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderNumber: cleanOrder, email: cleanEmail }),
    });

    if (res.ok) {
      const data = await res.json();
      if (
        data &&
        data.orderNumber &&
        data.deliveryAddress &&
        Array.isArray(data.items) &&
        Array.isArray(data.timeline)
      ) {
        return data as OrderTrackingResult;
      }
    }
  } catch (e) {
    // Graceful fallback to client simulator
  }

  // Simulate network roundtrip latency (450ms)
  await new Promise((resolve) => setTimeout(resolve, 450));

  // Check known orders
  if (KNOWN_ORDERS[cleanOrder]) {
    const known = KNOWN_ORDERS[cleanOrder];
    return {
      ...known,
      email: cleanEmail, // associate with user's lookup email
    } as OrderTrackingResult;
  }

  // Otherwise generate dynamic realistic tracking result for this custom order
  return generateDynamicOrder(cleanOrder, cleanEmail);
}
