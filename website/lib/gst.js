export const SELLER_GST_PROFILE = {
  legalName: 'SATU PHARMTECH LLP',
  tradeName: 'FIBERVITA',
  gstin: '24AFLFS9322P1Z9',
  originStateCode: '24',
  originStateName: 'Gujarat',
  registeredAddress:
    'B-410, Ratnaakar Nine Square, Opp. ITC Narmada Hotel, Vastrapur, Ahmedabad, Gujarat - 380015',
  hsnCode: '12119032',
  hsnDescription: 'Psyllium Husk (Isabgol) / Plantago Ovata Dietary Fibre',
  uqc: 'BOX-BOXES',
  gstRatePercent: 5,
};

const STATE_DIRECTORY = [
  { code: '01', name: 'Jammu and Kashmir', aliases: ['jammu & kashmir', 'jammu and kashmir', 'j&k'] },
  { code: '02', name: 'Himachal Pradesh', aliases: ['himachal pradesh', 'himachal'] },
  { code: '03', name: 'Punjab', aliases: ['punjab'] },
  { code: '04', name: 'Chandigarh', aliases: ['chandigarh'] },
  { code: '05', name: 'Uttarakhand', aliases: ['uttarakhand', 'uttaranchal'] },
  { code: '06', name: 'Haryana', aliases: ['haryana'] },
  { code: '07', name: 'Delhi', aliases: ['delhi', 'new delhi', 'ncr'] },
  { code: '08', name: 'Rajasthan', aliases: ['rajasthan'] },
  { code: '09', name: 'Uttar Pradesh', aliases: ['uttar pradesh'] },
  { code: '10', name: 'Bihar', aliases: ['bihar'] },
  { code: '11', name: 'Sikkim', aliases: ['sikkim'] },
  { code: '12', name: 'Arunachal Pradesh', aliases: ['arunachal pradesh'] },
  { code: '13', name: 'Nagaland', aliases: ['nagaland'] },
  { code: '14', name: 'Manipur', aliases: ['manipur'] },
  { code: '15', name: 'Mizoram', aliases: ['mizoram'] },
  { code: '16', name: 'Tripura', aliases: ['tripura'] },
  { code: '17', name: 'Meghalaya', aliases: ['meghalaya'] },
  { code: '18', name: 'Assam', aliases: ['assam'] },
  { code: '19', name: 'West Bengal', aliases: ['west bengal'] },
  { code: '20', name: 'Jharkhand', aliases: ['jharkhand'] },
  { code: '21', name: 'Odisha', aliases: ['odisha', 'orissa'] },
  { code: '22', name: 'Chhattisgarh', aliases: ['chhattisgarh', 'chattisgarh'] },
  { code: '23', name: 'Madhya Pradesh', aliases: ['madhya pradesh'] },
  { code: '24', name: 'Gujarat', aliases: ['gujarat', 'ahmedabad', 'surat', 'vadodara', 'rajkot'] },
  { code: '26', name: 'Dadra and Nagar Haveli and Daman and Diu', aliases: ['dadra', 'daman', 'diu'] },
  { code: '27', name: 'Maharashtra', aliases: ['maharashtra', 'mumbai', 'pune', 'nagpur', 'thane'] },
  { code: '29', name: 'Karnataka', aliases: ['karnataka', 'bengaluru', 'bangalore', 'mysuru'] },
  { code: '30', name: 'Goa', aliases: ['goa'] },
  { code: '31', name: 'Lakshadweep', aliases: ['lakshadweep'] },
  { code: '32', name: 'Kerala', aliases: ['kerala', 'kochi', 'thiruvananthapuram'] },
  { code: '33', name: 'Tamil Nadu', aliases: ['tamil nadu', 'chennai', 'coimbatore', 'madurai'] },
  { code: '34', name: 'Puducherry', aliases: ['puducherry', 'pondicherry'] },
  { code: '35', name: 'Andaman and Nicobar Islands', aliases: ['andaman', 'nicobar'] },
  { code: '36', name: 'Telangana', aliases: ['telangana', 'hyderabad'] },
  { code: '37', name: 'Andhra Pradesh', aliases: ['andhra pradesh', 'visakhapatnam', 'vijayawada'] },
  { code: '38', name: 'Ladakh', aliases: ['ladakh', 'leh'] },
];

const PIN2_TO_STATE = {
  '11': '07',
  '12': '06',
  '13': '06',
  '14': '03',
  '15': '03',
  '16': '04',
  '17': '02',
  '18': '01',
  '19': '01',
  '20': '09',
  '21': '09',
  '22': '09',
  '23': '09',
  '24': '09',
  '25': '09',
  '26': '09',
  '27': '09',
  '28': '09',
  '30': '08',
  '31': '08',
  '32': '08',
  '33': '08',
  '34': '08',
  '36': '24',
  '37': '24',
  '38': '24',
  '39': '24',
  '40': '27',
  '41': '27',
  '42': '27',
  '43': '27',
  '44': '27',
  '45': '23',
  '46': '23',
  '47': '23',
  '48': '23',
  '49': '22',
  '50': '36',
  '51': '37',
  '52': '37',
  '53': '37',
  '56': '29',
  '57': '29',
  '58': '29',
  '59': '29',
  '60': '33',
  '61': '33',
  '62': '33',
  '63': '33',
  '64': '33',
  '67': '32',
  '68': '32',
  '69': '32',
  '70': '19',
  '71': '19',
  '72': '19',
  '73': '19',
  '74': '19',
  '75': '21',
  '76': '21',
  '77': '21',
  '78': '18',
  '79': '18',
  '80': '10',
  '81': '10',
  '82': '20',
  '83': '20',
  '84': '10',
  '85': '10',
};

const STATE_BY_CODE = Object.fromEntries(STATE_DIRECTORY.map((s) => [s.code, s]));

export function round2(num) {
  return Math.round((Number(num || 0) + Number.EPSILON) * 100) / 100;
}

/**
 * Convert an ISO timestamp to IST (UTC+05:30) month key (`YYYY-MM`) and readable date.
 */
export function toIstMonthAndDate(iso) {
  const parsed = iso ? new Date(iso) : new Date();
  const safe = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const ist = new Date(safe.getTime() + 330 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  const monthKey = `${ist.getUTCFullYear()}-${pad(ist.getUTCMonth() + 1)}`;
  const dateStr = `${pad(ist.getUTCDate())}-${pad(ist.getUTCMonth() + 1)}-${ist.getUTCFullYear()}`;
  return { monthKey, dateStr, istIso: ist.toISOString() };
}

export function getCurrentIstMonthKey() {
  return toIstMonthAndDate(new Date().toISOString()).monthKey;
}

/**
 * Resolve GST Place of Supply (state code + name) from order shipping details,
 * falling back from explicit state -> address text -> 6-digit Indian PIN prefix.
 */
export function resolvePlaceOfSupply(shippingDetails = {}) {
  const rawState = String(shippingDetails?.state || '').trim().toLowerCase();
  const rawAddr = String(shippingDetails?.address || '').trim();
  const lowerAddr = rawAddr.toLowerCase();

  if (rawState) {
    const matched = STATE_DIRECTORY.find(
      (s) => s.name.toLowerCase() === rawState || s.aliases.some((a) => rawState.includes(a))
    );
    if (matched) {
      return {
        stateCode: matched.code,
        stateName: matched.name,
        placeOfSupply: `${matched.code}-${matched.name}`,
        resolvedFrom: 'state',
      };
    }
  }

  if (lowerAddr) {
    const matched = STATE_DIRECTORY.find((s) => s.aliases.some((a) => lowerAddr.includes(a)));
    if (matched) {
      return {
        stateCode: matched.code,
        stateName: matched.name,
        placeOfSupply: `${matched.code}-${matched.name}`,
        resolvedFrom: 'address',
      };
    }
  }

  let pin = String(shippingDetails?.pincode || '').replace(/\D/g, '').slice(0, 6);
  if (!/^[1-9]\d{5}$/.test(pin) && rawAddr) {
    const m = rawAddr.match(/\b([1-9]\d{5})\b/);
    pin = m ? m[1] : '';
  }

  if (/^[1-9]\d{5}$/.test(pin)) {
    const p3 = pin.slice(0, 3);
    const p2 = pin.slice(0, 2);
    let code = PIN2_TO_STATE[p2] || null;
    if (p3 === '403') code = '30'; // Goa
    else if (['244', '246', '247', '248', '249', '262', '263'].includes(p3)) code = '05'; // Uttarakhand
    else if (p3 === '737') code = '11'; // Sikkim
    else if (p3 === '194') code = '38'; // Ladakh

    if (code && STATE_BY_CODE[code]) {
      const st = STATE_BY_CODE[code];
      return {
        stateCode: st.code,
        stateName: st.name,
        placeOfSupply: `${st.code}-${st.name}`,
        resolvedFrom: 'pincode',
      };
    }
  }

  return {
    stateCode: '99',
    stateName: 'Other / Unresolved State',
    placeOfSupply: '99-Unresolved (Inter-State)',
    resolvedFrom: 'fallback',
  };
}

/**
 * Determine whether an order qualifies for monthly GST output liability.
 * Excludes Cancelled / Payment Failed / abandoned unpaid PG orders.
 */
export function isGstEligibleOrder(order = {}) {
  const status = String(order.status || '').trim();
  const paymentStatus = String(order.paymentStatus || 'PAID').trim().toUpperCase();
  if (status === 'Cancelled' || status === 'Payment Failed') return false;
  return paymentStatus === 'PAID' || paymentStatus === 'COD';
}

/**
 * Compute inclusive GST breakup (5% total: 2.5% CGST + 2.5% SGST intra-state, or 5% IGST inter-state).
 */
export function computeOrderTaxBreakup(order = {}) {
  const grossTotal = round2(Number(order.finalTotal || 0));
  const rate = SELLER_GST_PROFILE.gstRatePercent;
  const taxableValue = round2(grossTotal / (1 + rate / 100));
  const totalTax = round2(grossTotal - taxableValue);
  const pos = resolvePlaceOfSupply(order.shippingDetails || {});
  const isIntraState = pos.stateCode === SELLER_GST_PROFILE.originStateCode;

  let cgst = 0;
  let sgst = 0;
  let igst = 0;

  if (isIntraState) {
    cgst = round2(totalTax / 2);
    sgst = round2(totalTax - cgst);
  } else {
    igst = totalTax;
  }

  const items = Array.isArray(order.items) ? order.items : [];
  const totalBoxes = items.reduce((sum, it) => sum + Math.max(1, Number(it.quantity) || 1), 0);
  const ist = toIstMonthAndDate(order.createdAt);

  return {
    orderId: order.id,
    createdAt: order.createdAt,
    istDate: ist.dateStr,
    istMonth: ist.monthKey,
    customerName: order.customerName || 'Guest Customer',
    customerPhone: order.customerPhone || '',
    paymentMethod: String(order.paymentMethod || '').toUpperCase(),
    paymentStatus: String(order.paymentStatus || 'PAID').toUpperCase(),
    status: order.status || '',
    placeOfSupply: pos.placeOfSupply,
    stateCode: pos.stateCode,
    stateName: pos.stateName,
    supplyType: isIntraState ? 'Intra-State (CGST+SGST)' : 'Inter-State (IGST)',
    isIntraState,
    hsnCode: SELLER_GST_PROFILE.hsnCode,
    gstRate: rate,
    totalBoxes,
    mrpSubtotal: round2(Number(order.mrpSubtotal || grossTotal)),
    discountTotal: round2(Number(order.discountTotal || 0)),
    grossTotal,
    taxableValue,
    cgst,
    sgst,
    igst,
    totalTax,
    items,
  };
}

/**
 * Aggregate monthly GSTR-1 (B2CS state-wise, HSN 12119032), GSTR-3B, and per-order tax ledger.
 */
export function buildMonthlyGstReport(allOrders = [], targetMonth = getCurrentIstMonthKey()) {
  const monthSet = new Set([getCurrentIstMonthKey()]);
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(String(targetMonth || ''))) {
    monthSet.add(targetMonth);
  }
  for (const o of allOrders) {
    if (o.createdAt) monthSet.add(toIstMonthAndDate(o.createdAt).monthKey);
  }
  const availableMonths = Array.from(monthSet).sort((a, b) => b.localeCompare(a));
  const activeMonth = availableMonths.includes(targetMonth) ? targetMonth : availableMonths[0];

  const monthOrders = allOrders.filter((o) => toIstMonthAndDate(o.createdAt).monthKey === activeMonth);
  const eligible = monthOrders.filter(isGstEligibleOrder);
  const excluded = monthOrders.filter((o) => !isGstEligibleOrder(o));

  const ledger = eligible.map(computeOrderTaxBreakup);

  const summary = {
    month: activeMonth,
    eligibleOrdersCount: ledger.length,
    excludedOrdersCount: excluded.length,
    excludedAmount: round2(excluded.reduce((s, o) => s + Number(o.finalTotal || 0), 0)),
    totalBoxesSold: 0,
    mrpTotal: 0,
    discountTotal: 0,
    grossSales: 0,
    taxableValue: 0,
    cgst: 0,
    sgst: 0,
    igst: 0,
    totalTax: 0,
    prepaidOrdersCount: 0,
    prepaidGross: 0,
    codOrdersCount: 0,
    codGross: 0,
    intraStateOrders: 0,
    intraStateGross: 0,
    interStateOrders: 0,
    interStateGross: 0,
  };

  const stateMap = new Map();
  const skuMap = new Map();

  for (const row of ledger) {
    summary.totalBoxesSold += row.totalBoxes;
    summary.mrpTotal = round2(summary.mrpTotal + row.mrpSubtotal);
    summary.discountTotal = round2(summary.discountTotal + row.discountTotal);
    summary.grossSales = round2(summary.grossSales + row.grossTotal);
    summary.taxableValue = round2(summary.taxableValue + row.taxableValue);
    summary.cgst = round2(summary.cgst + row.cgst);
    summary.sgst = round2(summary.sgst + row.sgst);
    summary.igst = round2(summary.igst + row.igst);
    summary.totalTax = round2(summary.totalTax + row.totalTax);

    if (row.paymentStatus === 'COD') {
      summary.codOrdersCount += 1;
      summary.codGross = round2(summary.codGross + row.grossTotal);
    } else {
      summary.prepaidOrdersCount += 1;
      summary.prepaidGross = round2(summary.prepaidGross + row.grossTotal);
    }

    if (row.isIntraState) {
      summary.intraStateOrders += 1;
      summary.intraStateGross = round2(summary.intraStateGross + row.grossTotal);
    } else {
      summary.interStateOrders += 1;
      summary.interStateGross = round2(summary.interStateGross + row.grossTotal);
    }

    const stKey = row.placeOfSupply;
    const stAcc = stateMap.get(stKey) || {
      placeOfSupply: row.placeOfSupply,
      stateCode: row.stateCode,
      stateName: row.stateName,
      supplyType: row.supplyType,
      isIntraState: row.isIntraState,
      gstRate: SELLER_GST_PROFILE.gstRatePercent,
      orderCount: 0,
      boxes: 0,
      grossValue: 0,
      taxableValue: 0,
      cgst: 0,
      sgst: 0,
      igst: 0,
      totalTax: 0,
    };
    stAcc.orderCount += 1;
    stAcc.boxes += row.totalBoxes;
    stAcc.grossValue = round2(stAcc.grossValue + row.grossTotal);
    stAcc.taxableValue = round2(stAcc.taxableValue + row.taxableValue);
    stAcc.cgst = round2(stAcc.cgst + row.cgst);
    stAcc.sgst = round2(stAcc.sgst + row.sgst);
    stAcc.igst = round2(stAcc.igst + row.igst);
    stAcc.totalTax = round2(stAcc.totalTax + row.totalTax);
    stateMap.set(stKey, stAcc);

    const items = row.items.length > 0 ? row.items : [{ id: 'unknown', name: 'FIBERVITA Psyllium Husk', quantity: 1, unitPaid: row.grossTotal }];
    const itemLineTotals = items.map((it) => Math.max(0, Number(it.unitPaid ?? it.price ?? 0)) * Math.max(1, Number(it.quantity) || 1));
    const lineSum = itemLineTotals.reduce((a, b) => a + b, 0) || row.grossTotal || 1;

    items.forEach((it, idx) => {
      const qty = Math.max(1, Number(it.quantity) || 1);
      const share = lineSum > 0 ? itemLineTotals[idx] / lineSum : 1 / items.length;
      const grossShare = round2(row.grossTotal * share);
      const taxableShare = round2(row.taxableValue * share);
      const taxShare = round2(row.totalTax * share);
      const skuKey = String(it.id || it.slug || it.name || 'item');
      const skuAcc = skuMap.get(skuKey) || {
        id: skuKey,
        name: it.shortTitle || it.name || skuKey,
        hsnCode: SELLER_GST_PROFILE.hsnCode,
        qty: 0,
        grossValue: 0,
        taxableValue: 0,
        totalTax: 0,
      };
      skuAcc.qty += qty;
      skuAcc.grossValue = round2(skuAcc.grossValue + grossShare);
      skuAcc.taxableValue = round2(skuAcc.taxableValue + taxableShare);
      skuAcc.totalTax = round2(skuAcc.totalTax + taxShare);
      skuMap.set(skuKey, skuAcc);
    });
  }

  const b2csByState = Array.from(stateMap.values()).sort((a, b) => b.grossValue - a.grossValue);
  const hsnSummary = [
    {
      hsnCode: SELLER_GST_PROFILE.hsnCode,
      description: SELLER_GST_PROFILE.hsnDescription,
      uqc: SELLER_GST_PROFILE.uqc,
      gstRate: SELLER_GST_PROFILE.gstRatePercent,
      totalQuantity: summary.totalBoxesSold,
      totalValue: summary.grossSales,
      taxableValue: summary.taxableValue,
      igst: summary.igst,
      cgst: summary.cgst,
      sgst: summary.sgst,
      totalTax: summary.totalTax,
    },
  ];
  const skuBreakdown = Array.from(skuMap.values()).sort((a, b) => b.grossValue - a.grossValue);

  return {
    seller: SELLER_GST_PROFILE,
    month: activeMonth,
    availableMonths,
    summary,
    b2csByState,
    hsnSummary,
    skuBreakdown,
    ledger,
  };
}

function escapeCsvCell(val) {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

function serializeCsv(headers, rows) {
  return [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\n');
}

export function buildGstCsvExport(report, exportType = 'gstr1_b2cs') {
  if (exportType === 'gstr1_hsn') {
    const headers = [
      'HSN',
      'Description',
      'UQC',
      'Total Quantity',
      'Total Value (INR)',
      'Rate (%)',
      'Taxable Value (INR)',
      'Integrated Tax Amount (INR)',
      'Central Tax Amount (INR)',
      'State/UT Tax Amount (INR)',
      'Cess Amount (INR)',
    ];
    const rows = (report.hsnSummary || []).map((h) => [
      h.hsnCode,
      h.description,
      h.uqc,
      h.totalQuantity,
      h.totalValue.toFixed(2),
      h.gstRate,
      h.taxableValue.toFixed(2),
      h.igst.toFixed(2),
      h.cgst.toFixed(2),
      h.sgst.toFixed(2),
      '0.00',
    ]);
    return {
      filename: `fibervita-gstr1-hsn-${report.month}.csv`,
      csv: serializeCsv(headers, rows),
    };
  }

  if (exportType === 'order_ledger') {
    const headers = [
      'Order ID',
      'Order Date (IST)',
      'Customer Name',
      'Phone',
      'Place of Supply',
      'Supply Type',
      'Payment Mode',
      'Payment Status',
      'Order Status',
      'HSN',
      'Boxes',
      'MRP (INR)',
      'Discount (INR)',
      'Invoice Value / Gross (INR)',
      'Taxable Value (INR)',
      'GST Rate (%)',
      'CGST 2.5% (INR)',
      'SGST 2.5% (INR)',
      'IGST 5% (INR)',
      'Total GST (INR)',
    ];
    const rows = (report.ledger || []).map((o) => [
      o.orderId,
      o.istDate,
      o.customerName,
      o.customerPhone,
      o.placeOfSupply,
      o.supplyType,
      o.paymentMethod,
      o.paymentStatus,
      o.status,
      o.hsnCode,
      o.totalBoxes,
      o.mrpSubtotal.toFixed(2),
      o.discountTotal.toFixed(2),
      o.grossTotal.toFixed(2),
      o.taxableValue.toFixed(2),
      o.gstRate,
      o.cgst.toFixed(2),
      o.sgst.toFixed(2),
      o.igst.toFixed(2),
      o.totalTax.toFixed(2),
    ]);
    return {
      filename: `fibervita-gst-order-ledger-${report.month}.csv`,
      csv: serializeCsv(headers, rows),
    };
  }

  // Default: Official GSTR-1 Table 7 B2CS format
  const headers = [
    'Type',
    'Place Of Supply',
    'Rate (%)',
    'Applicable % of Tax Rate',
    'Taxable Value (INR)',
    'CGST Amount (INR)',
    'SGST/UTGST Amount (INR)',
    'IGST Amount (INR)',
    'Cess Amount (INR)',
    'Total Tax (INR)',
    'Invoice Value / Gross (INR)',
    'Orders',
    'Boxes',
  ];
  const rows = (report.b2csByState || []).map((st) => [
    'OE',
    st.placeOfSupply,
    st.gstRate,
    '100',
    st.taxableValue.toFixed(2),
    st.cgst.toFixed(2),
    st.sgst.toFixed(2),
    st.igst.toFixed(2),
    '0.00',
    st.totalTax.toFixed(2),
    st.grossValue.toFixed(2),
    st.orderCount,
    st.boxes,
  ]);
  return {
    filename: `fibervita-gstr1-b2cs-${report.month}.csv`,
    csv: serializeCsv(headers, rows),
  };
}
