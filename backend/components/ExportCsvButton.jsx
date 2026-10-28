'use client';

import { Download } from 'lucide-react';

export default function ExportCsvButton({ inquiries = [] }) {
  const handleExport = () => {
    if (!inquiries.length) return;

    // Headers
    const headers = [
      'Inquiry ID',
      'Date & Time',
      'Client Name',
      'Company Name',
      'Phone Number',
      'Email Address',
      'Requirements / Message',
      'Status',
      'Internal Notes',
      'Client IP',
    ];

    // Escape CSV fields safely
    const escapeCsv = (str) => {
      if (str === null || str === undefined) return '""';
      const clean = String(str).replace(/"/g, '""');
      return `"${clean}"`;
    };

    const rows = inquiries.map((inq) => [
      escapeCsv(inq.id || ''),
      escapeCsv(new Date(inq.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })),
      escapeCsv(inq.name || ''),
      escapeCsv(inq.company || ''),
      escapeCsv(inq.phone || ''),
      escapeCsv(inq.email || ''),
      escapeCsv(inq.message || ''),
      escapeCsv(inq.status || 'new'),
      escapeCsv(inq.notes || ''),
      escapeCsv(inq.ip || ''),
    ]);

    const csvContent =
      '\uFEFF' + // UTF-8 BOM for Microsoft Excel compatibility
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `BrandBits_Inquiries_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <button
      onClick={handleExport}
      disabled={!inquiries.length}
      title="Export Inquiries to CSV"
      className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 shadow-xs transition-all disabled:opacity-40 cursor-pointer"
    >
      <Download className="w-4 h-4 text-blue-600" />
      <span className="hidden sm:inline">Export CSV</span>
    </button>
  );
}
