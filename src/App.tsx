import { useState, useEffect } from "react";
import { UserRole, Language, AuditLog, Alert } from "./types";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { HomeModule } from "./components/HomeModule";
import { LearningAcademy } from "./components/LearningAcademy";
import { ClinicalDecisionSupport } from "./components/ClinicalDecisionSupport";
import { ClinicalCaseLibrary } from "./components/ClinicalCaseLibrary";
import { TBProgramManagement } from "./components/TBProgramManagement";
import { ResearchCenter } from "./components/ResearchCenter";
import { AdminDashboard } from "./components/AdminDashboard";
import { DownloadsContact } from "./components/DownloadsContact";
import { ShieldAlert, CheckCircle, RefreshCw, X } from "lucide-react";
import { translations } from "./translations";

export default function App() {
  const [currentLanguage, setCurrentLanguage] = useState<Language>("English");
  const [currentRole, setCurrentRole] = useState<UserRole>("Medical Officer");
  const [currentModule, setCurrentModule] = useState<string>("Home");
  const [showAlertsPanel, setShowAlertsPanel] = useState(false);

  // Global Core Stats synced from TB Program directory
  const [stats, setStats] = useState({
    registeredPatients: 3,
    underTreatment: 2,
    cureRate: 85,
    pendingLabs: 2,
  });

  // Prepopulated Security Audit Logs
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    {
      id: "log-1",
      userId: "u-334",
      userEmail: "Sherazi779@gmail.com",
      role: "Super Admin",
      action: "Ecosystem Initialized",
      timestamp: "2026-06-24 13:23:03",
      details: "GCMDE Digital Platform initialized with complete Firebase and server-side model triggers."
    },
    {
      id: "log-2",
      userId: "u-335",
      userEmail: "Sherazi779@gmail.com",
      role: "Medical Officer",
      action: "Access Diagnostic Guidelines",
      timestamp: "2026-06-24 13:24:00",
      details: "Accessed WHO pulmonary consolidation diagnostics guidelines for active review."
    }
  ]);

  // Prepopulated DOTS Monitoring Alerts
  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: "alert-1",
      patientId: "p-01",
      patientName: "Zeeshan Khan",
      type: "Medicine Refill Reminder",
      message: "Patient's 30-day intensive phase drug supply expires in 2 days. Issue refill schedule.",
      date: "2026-06-23",
      status: "Active"
    },
    {
      id: "alert-2",
      patientId: "p-03",
      patientName: "Muhammad Ali",
      type: "2 Month AFB",
      message: "Patient is approaching week 8 of treatment. Sputum AFB smear follow-up is due for conversion profiling.",
      date: "2026-06-24",
      status: "Active"
    },
    {
      id: "alert-3",
      type: "GeneXpert Pending",
      message: "Molecular testing results for suspect TB cohort in Peshawar District are pending verification.",
      date: "2026-06-24",
      status: "Active"
    }
  ]);

  // Dynamic Audit Trail recorder
  const logAction = (action: string, details: string) => {
    const timestamp = new Date().toISOString().replace("T", " ").substring(0, 19);
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      userId: "u-335",
      userEmail: "Sherazi779@gmail.com",
      role: currentRole,
      action,
      timestamp,
      details,
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const handleResolveAlert = (alertId: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: "Resolved" as const } : a))
    );
    logAction("Alert Resolved", `Clinical monitoring alert ${alertId} was marked resolved.`);
  };

  const handleClearLogs = () => {
    setAuditLogs([]);
    logAction("Audit Cleared", "The administrative security audit trail was manually cleared.");
  };

  const handleStatsUpdate = (newStats: typeof stats) => {
    setStats(newStats);
  };

  // Safe navigation between modules
  const handleNavigate = (module: string) => {
    setCurrentModule(module);
    logAction("Module Traversed", `Navigated to ecosystem module: ${module}`);
  };

  const activeAlertCount = alerts.filter((a) => a.status === "Active").length;
  const t = translations[currentLanguage];

  return (
    <div className="min-h-screen bg-[#070B13] text-slate-100 flex flex-col font-sans selection:bg-blue-600/30 selection:text-white" id="gcmde-app-root">
      {/* Top Header */}
      <Header
        currentRole={currentRole}
        onRoleChange={(role) => {
          setCurrentRole(role);
          logAction("Role Switched", `Switched active clinical role privileges to ${role}`);
        }}
        currentLanguage={currentLanguage}
        onLanguageChange={(lang) => {
          setCurrentLanguage(lang);
          logAction("Language Switched", `Switched interface language to ${lang}`);
        }}
        activeAlertCount={activeAlertCount}
        onAlertsToggle={() => setShowAlertsPanel(!showAlertsPanel)}
      />

      <div className="flex flex-1 relative">
        {/* Left Side Navigation menu */}
        <Sidebar
          currentModule={currentModule}
          onModuleSelect={handleNavigate}
          currentLanguage={currentLanguage}
        />

        {/* Main Content Workspace viewport */}
        <main className="flex-1 p-6 overflow-y-auto max-h-[calc(100vh-80px)]" id="main-viewport">
          
          {/* Active module dynamic rendering */}
          {currentModule === "Home" && (
            <HomeModule
              currentLanguage={currentLanguage}
              currentRole={currentRole}
              stats={stats}
              alerts={alerts}
              onNavigate={handleNavigate}
            />
          )}

          {currentModule === "Learning Academy" && (
            <LearningAcademy currentLanguage={currentLanguage} currentRole={currentRole} activeSubSection="general" />
          )}

          {currentModule === "Tuberculosis Academy" && (
            <LearningAcademy currentLanguage={currentLanguage} currentRole={currentRole} activeSubSection="tb" />
          )}

          {currentModule === "Chest X-ray Academy" && (
            <LearningAcademy currentLanguage={currentLanguage} currentRole={currentRole} activeSubSection="cxr" />
          )}

          {currentModule === "HRCT Academy" && (
            <LearningAcademy currentLanguage={currentLanguage} currentRole={currentRole} activeSubSection="hrct" />
          )}

          {currentModule === "Lung Ultrasound Academy" && (
            <LearningAcademy currentLanguage={currentLanguage} currentRole={currentRole} activeSubSection="hrct" />
          )}

          {currentModule === "Laboratory Academy" && (
            <LearningAcademy currentLanguage={currentLanguage} currentRole={currentRole} activeSubSection="lab" />
          )}

          {currentModule === "Clinical Decision Support" && (
            <ClinicalDecisionSupport
              currentLanguage={currentLanguage}
              currentRole={currentRole}
              onAuditLog={logAction}
            />
          )}

          {currentModule === "Clinical Case Library" && (
            <ClinicalCaseLibrary
              currentLanguage={currentLanguage}
              currentRole={currentRole}
              onAuditLog={logAction}
            />
          )}

          {currentModule === "TB Program Management" && (
            <TBProgramManagement
              currentLanguage={currentLanguage}
              currentRole={currentRole}
              onAuditLog={logAction}
              onStatsUpdate={handleStatsUpdate}
            />
          )}

          {currentModule === "Research Center" && (
            <ResearchCenter
              currentLanguage={currentLanguage}
              currentRole={currentRole}
              onAuditLog={logAction}
            />
          )}

          {currentModule === "Digital Library" && (
            <ResearchCenter
              currentLanguage={currentLanguage}
              currentRole={currentRole}
              onAuditLog={logAction}
            />
          )}

          {currentModule === "Admin Dashboard" && (
            <AdminDashboard
              auditLogs={auditLogs}
              alerts={alerts}
              onResolveAlert={handleResolveAlert}
              onClearLogs={handleClearLogs}
              currentRole={currentRole}
            />
          )}

          {currentModule === "Analytics" && (
            <TBProgramManagement
              currentLanguage={currentLanguage}
              currentRole={currentRole}
              onAuditLog={logAction}
              onStatsUpdate={handleStatsUpdate}
            />
          )}

          {currentModule === "Downloads" && (
            <DownloadsContact
              currentLanguage={currentLanguage}
              currentRole={currentRole}
              onAuditLog={logAction}
            />
          )}

          {currentModule === "Contact" && (
            <DownloadsContact
              currentLanguage={currentLanguage}
              currentRole={currentRole}
              onAuditLog={logAction}
            />
          )}

        </main>

        {/* Floating Active Alerts Overlay panel */}
        {showAlertsPanel && (
          <div className="absolute right-4 top-4 w-96 rounded-2xl border border-slate-800 bg-[#0E1524] p-5 shadow-2xl ring-1 ring-black/40 z-50 space-y-4 animate-in fade-in slide-in-from-top-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-1.5">
                <ShieldAlert className="h-4.5 w-4.5 text-amber-500" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  Active Clinical Alerts
                </h3>
              </div>
              <button
                onClick={() => setShowAlertsPanel(false)}
                className="rounded text-slate-400 hover:text-white"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {alerts.filter((a) => a.status === "Active").length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  No active DOTS alerts. Good job!
                </p>
              ) : (
                alerts
                  .filter((a) => a.status === "Active")
                  .map((alert) => (
                    <div key={alert.id} className="rounded-xl bg-slate-950 p-3 border border-slate-850 space-y-1">
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-amber-400">{alert.type}</span>
                        <button
                          onClick={() => handleResolveAlert(alert.id)}
                          className="text-[9px] font-semibold text-emerald-400 hover:underline"
                        >
                          Resolve
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-300 leading-normal">{alert.message}</p>
                      {alert.patientName && (
                        <p className="text-[9px] text-slate-500 font-mono">
                          Patient: {alert.patientName}
                        </p>
                      )}
                    </div>
                  ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer System Disclaimer Line */}
      <footer className="border-t border-slate-900 bg-slate-950/80 px-6 py-3 text-center text-[10px] text-slate-500 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          © 2026 Global Chest Medicine Digital Ecosystem. Educational & Clinical Decision Support.
        </div>
        <div className="font-mono text-[9px] text-slate-600">
          NTP Core System Online | Connected Database
        </div>
      </footer>
    </div>
  );
}
