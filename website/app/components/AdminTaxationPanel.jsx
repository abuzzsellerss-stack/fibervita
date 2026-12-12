'use client';

import React, { useMemo, useState } from 'react';
import { Download, Printer, FileText, ShieldCheck, Info } from 'lucide-react';

function fmtInr(num) {
  return `₹${Number(num || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatMonthLabel(monthKey) {
  if (!/^\d{4}-\d{2}$/.test(String(monthKey || ''))) return monthKey || '—';
  const [yr, mo] = monthKey.split('-').map(Number);
  return new Date(yr, mo - 1, 1).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

function getDueDatesText(monthKey) {
  if (!/^\d{4}-\d{2}$/.test(String(monthKey || ''))) return '';
  const [yr, mo] = monthKey.split('-').map(Number);
  const nextMonth = new Date(yr, mo, 1);
  const mLabel = nextMonth.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  return `GSTR-1 due 11 ${mLabel} · GSTR-3B due 20 ${mLabel}`;
}

export default function AdminTaxationPanel({
  report,
  loading,
  selectedMonth,
  onSelectMonth,
  ordersMap,
  onOpenInvoice,
}) {
  const [supplyFilter, setSupplyFilter] = useState('ALL');
  const [ledgerSearch, setLedgerSearch] = useState('');

  const summary = report?.summary || {
    eligibleOrdersCount: 0,
    excludedOrdersCount: 0,
    excludedAmount: 0,
    totalBoxesSold: 0,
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
  };

  const seller = report?.seller || {
    legalName: 'SATU PHARMTECH LLP',
    gstin: '24AFLFS9322P1Z9',
    originStateCode: '24',
    originStateName: 'Gujarat',
    hsnCode: '12119032',
    gstRatePercent: 5,
  };

  const availableMonths = report?.availableMonths || [selectedMonth];

  const filteredLedger = useMemo(() => {
    const rows = report?.ledger || [];
    const q = ledgerSearch.trim().toLowerCase();
    return rows.filter((r) => {
      if (supplyFilter === 'INTRA' && !r.isIntraState) return false;
      if (supplyFilter === 'INTER' && r.isIntraState) return false;
      if (!q) return true;
      return (
        String(r.orderId || '').toLowerCase().includes(q) ||
        String(r.customerName || '').toLowerCase().includes(q) ||
        String(r.placeOfSupply || '').toLowerCase().includes(q)
      );
    });
  }, [report?.ledger, supplyFilter, ledgerSearch]);

  const downloadCsv = (type) => {
    const month = report?.month || selectedMonth;
    window.location.href = `/api/admin/taxation?month=${encodeURIComponent(month)}&format=csv&type=${encodeURIComponent(type)}`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Statutory Header & Filing Toolbar */}
      <section className="admin-panel" style={{ background: '#FFF4DD' }}>
        <div className="admin-item-top" style={{ alignItems: 'center' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
              <span className="admin-pill-badge" style={{ background: '#2D114D', color: '#FFA107' }}>
                <ShieldCheck size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                GSTIN: {seller.gstin}
              </span>
              <span className="admin-pill-badge" style={{ background: '#FFFFFF' }}>
                {seller.legalName} · Origin: {seller.originStateCode}-{seller.originStateName}
              </span>
              <span className="admin-pill-badge" style={{ background: '#ECFDF5', color: '#065F46' }}>
                HSN {seller.hsnCode} @ {seller.gstRatePercent}% GST (Inclusive)
              </span>
            </div>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', fontWeight: 900, margin: '4px 0 2px', color: '#171717' }}>
              Monthly GST Return &amp; Taxation Report — {formatMonthLabel(report?.month || selectedMonth)}
            </h2>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4A3A2C' }}>
              {getDueDatesText(report?.month || selectedMonth)} • Source: Confirmed Website D2C Orders (Paid Prepaid + Valid COD)
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              aria-label="Select GST filing month"
              value={selectedMonth}
              onChange={(e) => onSelectMonth(e.target.value)}
              className="admin-select"
              style={{ fontWeight: 900 }}
            >
              {availableMonths.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)} ({m})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => downloadCsv('gstr1_b2cs')}
              className="btn btn-yellow"
              style={{ padding: '9px 12px', fontSize: '0.78rem', gap: '5px' }}
            >
              <Download size={14} /> GSTR-1 B2CS CSV
            </button>
            <button
              type="button"
              onClick={() => downloadCsv('gstr1_hsn')}
              className="admin-mini-link"
              style={{ padding: '9px 12px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#FFFFFF' }}
            >
              <Download size={14} /> HSN CSV
            </button>
            <button
              type="button"
              onClick={() => downloadCsv('order_ledger')}
              className="admin-mini-link"
              style={{ padding: '9px 12px', fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#FFFFFF' }}
            >
              <FileText size={14} /> CA LEDGER CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-primary"
              style={{ padding: '9px 12px', fontSize: '0.78rem', gap: '5px' }}
            >
              <Printer size={14} /> PRINT
            </button>
          </div>
        </div>
      </section>

      {loading ? (
        <section className="admin-panel" style={{ textAlign: 'center', padding: '36px' }}>
          <div style={{ fontWeight: 800, color: '#2D114D' }}>Calculating GST breakup &amp; state-wise B2CS summary...</div>
        </section>
      ) : (
        <>
          {/* 4 GST KPI Cards */}
          <section className="admin-kpi-grid">
            <div className="admin-kpi-card" style={{ background: '#FFFFFF' }}>
              <div className="admin-kpi-label">TAXABLE VALUE (EX-GST)</div>
              <div className="admin-kpi-val">{fmtInr(summary.taxableValue)}</div>
              <div className="admin-kpi-sub">
                {summary.eligibleOrdersCount} taxable orders · {summary.totalBoxesSold} boxes
              </div>
            </div>

            <div className="admin-kpi-card" style={{ background: '#2D114D', color: '#FAF7F2' }}>
              <div className="admin-kpi-label" style={{ color: '#FFA107' }}>TOTAL OUTPUT GST (5%)</div>
              <div className="admin-kpi-val" style={{ color: '#FFFFFF' }}>{fmtInr(summary.totalTax)}</div>
              <div className="admin-kpi-sub" style={{ color: '#E9D8A6' }}>
                IGST {fmtInr(summary.igst)} · CGST {fmtInr(summary.cgst)} · SGST {fmtInr(summary.sgst)}
              </div>
            </div>

            <div className="admin-kpi-card" style={{ background: '#ECFDF5' }}>
              <div className="admin-kpi-label" style={{ color: '#065F46' }}>INVOICE TURNOVER (INCL. GST)</div>
              <div className="admin-kpi-val" style={{ color: '#065F46' }}>{fmtInr(summary.grossSales)}</div>
              <div className="admin-kpi-sub" style={{ color: '#047857' }}>
                Prepaid: {summary.prepaidOrdersCount} ({fmtInr(summary.prepaidGross)}) · COD: {summary.codOrdersCount} ({fmtInr(summary.codGross)})
              </div>
            </div>

            <div className="admin-kpi-card" style={{ background: '#FAF7F2' }}>
              <div className="admin-kpi-label">EXCLUDED NON-TAXABLE</div>
              <div className="admin-kpi-val">{summary.excludedOrdersCount}</div>
              <div className="admin-kpi-sub">
                Cancelled / Failed / Unpaid PG ({fmtInr(summary.excludedAmount)})
              </div>
            </div>
          </section>

          {/* GSTR-3B Table 3.1(a) Summary + GSTR-1 Table 12 HSN Summary */}
          <section className="admin-two-col">
            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>GSTR-3B TABLE 3.1(a) — OUTWARD TAXABLE SUPPLIES</h2>
                <span className="admin-pill-badge" style={{ background: '#FFF4DD' }}>CA READY</span>
              </div>

              <div className="nutrition-table-wrap" style={{ overflowX: 'auto' }}>
                <table className="admin-tax-table">
                  <thead>
                    <tr>
                      <th>Nature of Supply</th>
                      <th>Taxable Value</th>
                      <th>IGST (5%)</th>
                      <th>CGST (2.5%)</th>
                      <th>SGST (2.5%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Outward taxable supplies (other than zero-rated)</strong></td>
                      <td><strong>{fmtInr(summary.taxableValue)}</strong></td>
                      <td>{fmtInr(summary.igst)}</td>
                      <td>{fmtInr(summary.cgst)}</td>
                      <td>{fmtInr(summary.sgst)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: '12px', display: 'flex', gap: '8px', alignItems: 'flex-start', fontSize: '0.78rem', color: '#4A3A2C', fontWeight: 600 }}>
                <Info size={15} style={{ flexShrink: 0, marginTop: '2px', color: '#2D114D' }} />
                <span>
                  Origin state is <strong>{seller.originStateCode}-{seller.originStateName}</strong>. Orders delivered within Gujarat split evenly into <strong>2.5% CGST + 2.5% SGST</strong>; all other states calculate <strong>5% IGST</strong>.
                </span>
              </div>
            </div>

            <div className="admin-panel">
              <div className="admin-panel-head">
                <h2>GSTR-1 TABLE 12 — HSN &amp; SKU SUMMARY</h2>
                <span className="admin-pill-badge" style={{ background: '#ECFDF5', color: '#065F46' }}>HSN {seller.hsnCode}</span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="admin-tax-table">
                  <thead>
                    <tr>
                      <th>HSN / UQC</th>
                      <th>Qty</th>
                      <th>Gross ₹</th>
                      <th>Taxable ₹</th>
                      <th>Total Tax</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(report?.hsnSummary || []).map((h) => (
                      <tr key={h.hsnCode}>
                        <td>
                          <strong>{h.hsnCode}</strong> ({h.uqc})
                          <div style={{ fontSize: '0.72rem', color: '#4A3A2C' }}>{h.description}</div>
                        </td>
                        <td><strong>{h.totalQuantity}</strong></td>
                        <td>{fmtInr(h.totalValue)}</td>
                        <td>{fmtInr(h.taxableValue)}</td>
                        <td><strong>{fmtInr(h.totalTax)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {(report?.skuBreakdown || []).length > 0 && (
                <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '2px dashed #D6D3D1' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 900, color: '#4A3A2C', marginBottom: '6px' }}>
                    FLAVOR BREAKDOWN (INTERNAL RECONCILIATION)
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {report.skuBreakdown.map((sku) => (
                      <div key={sku.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', fontWeight: 700 }}>
                        <span>{sku.name} ({sku.qty} boxes)</span>
                        <span>Taxable {fmtInr(sku.taxableValue)} · GST {fmtInr(sku.totalTax)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* GSTR-1 Table 7: B2CS State-Wise Place of Supply */}
          <section className="admin-panel">
            <div className="admin-panel-head">
              <h2>GSTR-1 TABLE 7 — STATE-WISE B2CS SUMMARY (PLACE OF SUPPLY)</h2>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4A3A2C' }}>
                {(report?.b2csByState || []).length} State(s) / UT(s)
              </span>
            </div>

            {(report?.b2csByState || []).length === 0 ? (
              <p style={{ color: '#4A3A2C', fontWeight: 700, margin: 0 }}>
                No confirmed taxable orders recorded for {formatMonthLabel(report?.month || selectedMonth)}.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-tax-table">
                  <thead>
                    <tr>
                      <th>Place of Supply</th>
                      <th>Supply Type</th>
                      <th>Orders</th>
                      <th>Boxes</th>
                      <th>Taxable Value</th>
                      <th>CGST (2.5%)</th>
                      <th>SGST (2.5%)</th>
                      <th>IGST (5%)</th>
                      <th>Invoice Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.b2csByState.map((st) => (
                      <tr key={st.placeOfSupply}>
                        <td><strong>{st.placeOfSupply}</strong></td>
                        <td>
                          <span
                            className="admin-pill-badge"
                            style={{
                              background: st.isIntraState ? '#FFF4DD' : '#EEF2FF',
                              color: st.isIntraState ? '#92400E' : '#3730A3',
                            }}
                          >
                            {st.isIntraState ? 'Intra-State' : 'Inter-State'}
                          </span>
                        </td>
                        <td>{st.orderCount}</td>
                        <td>{st.boxes}</td>
                        <td>{fmtInr(st.taxableValue)}</td>
                        <td>{fmtInr(st.cgst)}</td>
                        <td>{fmtInr(st.sgst)}</td>
                        <td>{fmtInr(st.igst)}</td>
                        <td><strong>{fmtInr(st.grossValue)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Order-Wise GST Ledger */}
          <section className="admin-panel">
            <div className="admin-toolbar">
              <div>
                <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', fontWeight: 900, margin: 0 }}>
                  ORDER-BY-ORDER GST REGISTER ({filteredLedger.length})
                </h2>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="admin-search-box" style={{ minWidth: '220px' }}>
                  <input
                    type="text"
                    placeholder="Filter Order ID, State or Buyer..."
                    value={ledgerSearch}
                    onChange={(e) => setLedgerSearch(e.target.value)}
                  />
                </div>
                <select
                  aria-label="Filter supply type"
                  value={supplyFilter}
                  onChange={(e) => setSupplyFilter(e.target.value)}
                  className="admin-select"
                >
                  <option value="ALL">All Supply Types</option>
                  <option value="INTRA">Intra-State (Gujarat CGST+SGST)</option>
                  <option value="INTER">Inter-State (IGST)</option>
                </select>
              </div>
            </div>

            {filteredLedger.length === 0 ? (
              <p style={{ color: '#4A3A2C', fontWeight: 700, margin: 0 }}>
                No taxable orders match this filter in {formatMonthLabel(report?.month || selectedMonth)}.
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-tax-table">
                  <thead>
                    <tr>
                      <th>Order ID / Date</th>
                      <th>Customer / Mode</th>
                      <th>Place of Supply</th>
                      <th>Boxes</th>
                      <th>Gross ₹</th>
                      <th>Taxable ₹</th>
                      <th>CGST + SGST</th>
                      <th>IGST</th>
                      <th>Invoice</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLedger.map((row) => {
                      const originalOrder = ordersMap.get(row.orderId);
                      return (
                        <tr key={row.orderId}>
                          <td>
                            <strong>#{row.orderId}</strong>
                            <div style={{ fontSize: '0.72rem', color: '#4A3A2C' }}>{row.istDate}</div>
                          </td>
                          <td>
                            <strong>{row.customerName}</strong>
                            <div style={{ fontSize: '0.72rem', color: '#4A3A2C' }}>
                              {row.paymentStatus} · {row.paymentMethod}
                            </div>
                          </td>
                          <td>{row.placeOfSupply}</td>
                          <td>{row.totalBoxes}</td>
                          <td><strong>{fmtInr(row.grossTotal)}</strong></td>
                          <td>{fmtInr(row.taxableValue)}</td>
                          <td>{row.isIntraState ? `${fmtInr(row.cgst)} + ${fmtInr(row.sgst)}` : '—'}</td>
                          <td>{!row.isIntraState ? fmtInr(row.igst) : '—'}</td>
                          <td>
                            {originalOrder && (
                              <button
                                type="button"
                                onClick={() => onOpenInvoice(originalOrder)}
                                className="admin-mini-link"
                              >
                                <Printer size={12} style={{ verticalAlign: 'middle', marginRight: '3px' }} />
                                TAX INV
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

