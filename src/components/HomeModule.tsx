import React, { useState } from "react";
import { Language, UserRole } from "../types";
import { translations } from "../translations";
import { ShieldAlert, Users, HeartPulse, CheckCircle, Hourglass, ArrowRight, Sparkles, MessageSquare, Send } from "lucide-react";

interface HomeModuleProps {
  currentLanguage: Language;
  currentRole: UserRole;
  stats: {
    registeredPatients: number;
    underTreatment: number;
    cureRate: number;
    pendingLabs: number;
  };
  alerts: any[];
  onNavigate: (module: string) => void;
}

export const HomeModule: React.FC<HomeModuleProps> = ({
  currentLanguage,
  currentRole,
  stats,
  alerts,
  onNavigate,
}) => {
  const t = translations[currentLanguage];
  const [aiQuery, setAiQuery] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;

    setLoading(true);
    setAiResponse("");

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: aiQuery,
          assistantType: "academic_teacher",
          contextData: { role: currentRole, language: currentLanguage }
        }),
      });
      const data = await response.json();
      if (data.error) {
        setAiResponse(`Error: ${data.error}`);
      } else {
        setAiResponse(data.text);
      }
    } catch (err: any) {
      setAiResponse(`Communication error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="home-module-container">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-8">
        <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-emerald-500/10 blur-3xl" />
        
        <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-400">
              <Sparkles className="h-3.5 w-3.5 animate-spin" />
              Empowering Chest Physicians & Students
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {t.welcome}
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300">
              {t.subtitle}. Navigate modules using the left menu, switch roles to experience medical officer, radiologist, or technologist dashboards, or consult the integrated AI assistants below.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 rounded-xl border border-slate-800 bg-slate-950 p-4 min-w-[200px]">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              {t.roleSelector}
            </span>
            <div className="flex items-center gap-2">
              <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
              <span className="font-semibold text-white text-sm">{currentRole}</span>
            </div>
            <p className="text-[10px] text-slate-500">
              Customized view loaded based on role privileges.
            </p>
          </div>
        </div>
      </div>

      {/* Critical Medical Disclaimer */}
      <div className="rounded-xl border border-red-900/40 bg-red-950/20 p-4" id="clinical-disclaimer">
        <div className="flex gap-3">
          <ShieldAlert className="h-5 w-5 shrink-0 text-red-400" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-wider text-red-400">
              {t.disclaimerTitle}
            </h4>
            <p className="text-xs leading-relaxed text-slate-300">
              {t.disclaimerText}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards Dashboard */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1 */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition-all hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">{t.activePatients}</span>
            <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-white">{stats.registeredPatients}</span>
            <span className="text-[10px] text-emerald-400 font-medium">Active logs</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition-all hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">{t.underTreatment}</span>
            <div className="rounded-lg bg-yellow-500/10 p-2 text-yellow-400">
              <HeartPulse className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-white">{stats.underTreatment}</span>
            <span className="text-[10px] text-yellow-400 font-medium">DOTS Protocol</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition-all hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">{t.curedOutcome}</span>
            <div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-400">
              <CheckCircle className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-white">{stats.cureRate}%</span>
            <span className="text-[10px] text-emerald-400 font-medium">WHO Standard</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition-all hover:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">{t.pendingLab}</span>
            <div className="rounded-lg bg-pink-500/10 p-2 text-pink-400">
              <Hourglass className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-2xl font-bold tracking-tight text-white">{stats.pendingLabs}</span>
            <span className="text-[10px] text-pink-400 font-medium">GeneXpert/AFB</span>
          </div>
        </div>
      </div>

      {/* Main Core GCMDE AI Tutor Console */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Left Column: Quick Navigation Options */}
        <div className="space-y-4 md:col-span-1">
          <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
            {t.quickActions}
          </h3>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => onNavigate("TB Program Management")}
              className="group flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-left transition-all hover:border-blue-600 hover:bg-slate-900"
            >
              <div>
                <h4 className="text-xs font-bold text-white group-hover:text-blue-400">
                  {t.registerPatient}
                </h4>
                <p className="mt-1 text-[10px] text-slate-400">
                  Add patient profile to cloud records
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => onNavigate("Laboratory Academy")}
              className="group flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-left transition-all hover:border-emerald-600 hover:bg-slate-900"
            >
              <div>
                <h4 className="text-xs font-bold text-white group-hover:text-emerald-400">
                  {t.logLabResult}
                </h4>
                <p className="mt-1 text-[10px] text-slate-400">
                  Record GeneXpert & AFB smears
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => onNavigate("Clinical Decision Support")}
              className="group flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-left transition-all hover:border-indigo-600 hover:bg-slate-900"
            >
              <div>
                <h4 className="text-xs font-bold text-white group-hover:text-indigo-400">
                  {t.runAiCds}
                </h4>
                <p className="mt-1 text-[10px] text-slate-400">
                  Perform guideline-driven triage
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Right Column: AI Tutor Interactive chat console */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 md:col-span-2 space-y-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-blue-600/10 p-2 text-blue-400">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{t.aiAssistant}</h3>
              <p className="text-[10px] text-slate-400">GCMDE AI Teacher & Guidelines Expert</p>
            </div>
          </div>

          <form onSubmit={handleAskAi} className="space-y-3">
            <textarea
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              placeholder={t.askAnything}
              className="h-24 w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <div className="flex justify-between items-center">
              <span className="text-[9px] text-slate-500">
                AI can explain respiratory pathology, guideline references, and TB algorithms.
              </span>
              <button
                type="submit"
                disabled={loading || !aiQuery.trim()}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-lg transition-all hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500"
              >
                {loading ? (
                  <span>{t.submitting}</span>
                ) : (
                  <>
                    <span>{t.send}</span>
                    <Send className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>

          {aiResponse && (
            <div className="rounded-xl bg-slate-950 p-4 border border-slate-800">
              <h4 className="text-[10px] font-bold tracking-wider text-blue-400 uppercase mb-2">
                Response
              </h4>
              <p className="text-xs leading-relaxed text-slate-300 whitespace-pre-wrap">
                {aiResponse}
              </p>
              <div className="mt-3 border-t border-slate-900 pt-2 text-[9px] text-slate-500 leading-normal">
                Educational Support Guidance. Confirm critical results with standard sputum smear, GeneXpert, cultures, and reference physician consultations.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
