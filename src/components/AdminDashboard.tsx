import React, { useState } from "react";
import { AuditLog, Alert, UserRole } from "../types";
import { LayoutDashboard, ShieldAlert, ShieldCheck, Check, Clock, Trash2, HelpCircle } from "lucide-react";

interface AdminDashboardProps {
  auditLogs: AuditLog[];
  alerts: Alert[];
  onResolveAlert: (alertId: string) => void;
  onClearLogs: () => void;
  currentRole: UserRole;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  auditLogs,
  alerts,
  onResolveAlert,
  onClearLogs,
  currentRole,
}) => {
  const [filterRole, setFilterRole] = useState<string>("All");

  const filteredLogs = filterRole === "All" 
    ? auditLogs 
    : auditLogs.filter(log => log.role === filterRole);

  return (
    <div className="space-y-6" id="admin-dashboard-container">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <LayoutDashboard className="h-5 w-5 text-indigo-400" />
            NTP System Administration & Security Auditing
          </h2>
          <p className="text-xs text-slate-400">
            Real-time security logs tracking diagnostic decisions, patient registry updates, and antibiotic drug dispensations.
          </p>
        </div>
        
        {auditLogs.length > 0 && (
          <button
            onClick={onClearLogs}
            className="rounded bg-red-600/10 text-red-400 border border-red-500/20 px-3 py-1.5 text-xs font-semibold hover:bg-red-600 hover:text-white transition-all self-start sm:self-center"
          >
            Clear Audit Trail
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Real-time clinical alerts */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-2">
            <ShieldAlert className="h-5 w-5 text-amber-500 animate-pulse" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Active DOTS Monitoring Alerts ({alerts.filter(a => a.status === "Active").length})
            </h3>
          </div>

          <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
            {alerts.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-8">
                No active clinical follow-up alerts currently pending.
              </p>
            ) : (
              alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`rounded-xl border p-3.5 flex justify-between items-start transition-all ${
                    alert.status === "Active"
                      ? "border-amber-900/30 bg-amber-950/10"
                      : "border-slate-800 bg-slate-950/40 opacity-60"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`h-2 w-2 rounded-full ${alert.status === "Active" ? "bg-amber-400" : "bg-emerald-500"}`} />
                      <h4 className="text-xs font-bold text-white">{alert.type}</h4>
                    </div>
                    {alert.patientName && (
                      <p className="text-[10px] text-slate-400">
                        Patient: <strong className="text-slate-300">{alert.patientName}</strong>
                      </p>
                    )}
                    <p className="text-[10px] text-slate-400 leading-normal">
                      {alert.message}
                    </p>
                    <span className="text-[9px] font-mono text-slate-500 block pt-1">
                      Triggered: {alert.date}
                    </span>
                  </div>

                  {alert.status === "Active" && (
                    <button
                      onClick={() => onResolveAlert(alert.id)}
                      className="rounded bg-amber-600/20 text-amber-400 p-1.5 hover:bg-emerald-600 hover:text-white transition-colors"
                      title="Mark as Resolved"
                    >
                      <Check className="h-4.5 w-4.5" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Security Auditing logs */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-7 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-850 pb-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Patient Cryptographic Audit Trail
              </h3>
            </div>
            
            {/* Filter by Role */}
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="rounded bg-slate-950 border border-slate-850 p-1 text-[10px] font-bold text-slate-300 uppercase"
            >
              <option value="All">All Roles</option>
              <option value="Super Admin">Super Admin</option>
              <option value="Medical Officer">Medical Officer</option>
              <option value="Dispenser">Dispenser</option>
              <option value="Radiologist">Radiologist</option>
              <option value="Laboratory Technologist">Laboratory Technologist</option>
            </select>
          </div>

          <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1 scrollbar-thin">
            {filteredLogs.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-12">
                No system action logs registered yet. Perform operations to populate the audit log.
              </p>
            ) : (
              filteredLogs.map((log) => (
                <div key={log.id} className="rounded-xl bg-slate-950 p-3.5 border border-slate-850 space-y-2 text-xs">
                  <div className="flex justify-between items-start text-[10px] font-mono">
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Clock className="h-3.5 w-3.5 text-slate-500" />
                      <span>{log.timestamp}</span>
                    </div>
                    <span className="rounded bg-blue-950/40 border border-blue-900/30 text-blue-400 px-1.5 py-0.2 font-bold uppercase">
                      {log.role}
                    </span>
                  </div>

                  <div>
                    <h5 className="font-semibold text-white">{log.action}</h5>
                    <p className="text-slate-400 text-[11px] leading-relaxed mt-0.5">
                      {log.details}
                    </p>
                  </div>

                  <div className="text-[9px] text-slate-500 font-mono">
                    User Address: {log.userEmail}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
