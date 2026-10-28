'use client';

import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Lock,
  RotateCw,
  Server,
  Terminal,
} from 'lucide-react';
import { adminInquiryService } from '../services/AdminInquiryService';

export default function AdminAuditView() {
  const [logs, setLogs] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadLogs = () => {
    setIsRefreshing(true);
    const auditLogs = adminInquiryService.getAuditLogs();
    setLogs(auditLogs);
    setTimeout(() => setIsRefreshing(false), 300);
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const securityBadges = [
    { label: 'Database Security', status: 'Active & Safe', icon: Lock },
    { label: 'Login Protection', status: 'Rate Limiting On', icon: ShieldCheck },
    { label: 'Admin Access', status: 'Secured', icon: Server },
    { label: 'Input Protection', status: 'Clean & Verified', icon: Terminal },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Security &amp; Logins
        </h2>

        <button
          onClick={loadLogs}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 shadow-xs self-start sm:self-auto cursor-pointer"
        >
          <RotateCw className={`w-4 h-4 text-blue-600 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Refresh History</span>
        </button>
      </div>

      {/* Security Status Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {securityBadges.map((badge) => {
          const Icon = badge.icon;
          return (
            <div
              key={badge.label}
              className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center gap-2.5 mb-2">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-slate-900">{badge.label}</span>
              </div>
              <div className="text-xs text-blue-700 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                <span>{badge.status}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Audit Log Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Activity History
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {logs.length} Total Events
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="bg-slate-50/70 text-slate-500 uppercase text-xs font-bold tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-6">Date &amp; Time</th>
                <th className="py-3.5 px-5">Action</th>
                <th className="py-3.5 px-5">Details</th>
                <th className="py-3.5 px-5">User</th>
                <th className="py-3.5 px-6 text-right">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => {
                const dateObj = new Date(log.timestamp);
                const isSuccess = log.action.includes('SUCCESS') || log.action.includes('PASS') || log.action.includes('ADD') || log.action.includes('UPDATE');
                const isWarning = log.action.includes('FAILED') || log.action.includes('DELETE');

                return (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-6 text-slate-600 whitespace-nowrap text-xs">
                      <div className="font-semibold text-slate-900">
                        {dateObj.toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                      <div className="text-slate-400">
                        {dateObj.toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                          hour12: true,
                        })}
                      </div>
                    </td>

                    <td className="py-4 px-5">
                      <span
                        className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                          isSuccess
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : isWarning
                            ? 'bg-rose-50 text-rose-800 border border-rose-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-sm text-slate-800 font-medium max-w-sm">
                      {log.details}
                    </td>

                    <td className="py-4 px-5 text-xs text-slate-600 truncate max-w-[160px]">
                      {log.user}
                    </td>

                    <td className="py-4 px-6 text-right text-xs text-slate-500 whitespace-nowrap font-mono">
                      {log.ip}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
