import React, { useState } from "react";
import { Language, UserRole } from "../types";
import { translations } from "../translations";
import { Search, Sparkles, BookOpen, Download, FileText, Send, RefreshCw, Library, ShieldCheck } from "lucide-react";

interface ResearchCenterProps {
  currentLanguage: Language;
  currentRole: UserRole;
  onAuditLog: (action: string, details: string) => void;
}

export const ResearchCenter: React.FC<ResearchCenterProps> = ({
  currentLanguage,
  currentRole,
  onAuditLog,
}) => {
  const t = translations[currentLanguage];

  // Research Publications
  const publications = [
    {
      title: "MDR-TB Short Regimen Outcomes in South Asia",
      journal: "Lancet Respiratory Medicine",
      year: 2025,
      abstract: "Evaluation of the 9-month bedaquiline-based shorter oral regimen. Cohort study on 1,200 patients demonstrated an 89.2% successful cure rate, significantly higher than standard injectable longer regimens.",
      type: "Peer Reviewed Study"
    },
    {
      title: "Diagnostic Accuracy of GeneXpert Ultra in Paucibacillary Pediatric Cases",
      journal: "American Journal of Respiratory and Critical Care Medicine",
      year: 2024,
      abstract: "Comparison study indicating GeneXpert Ultra exhibits 78% sensitivity in pediatric gastric aspirate specimens, surpassing traditional smear microscopy by over 45%.",
      type: "Clinical Trial"
    },
    {
      title: "Point-of-Care Ultrasound (POCUS) versus CXR in Emergency Pneumothorax Triage",
      journal: "European Respiratory Journal",
      year: 2025,
      abstract: "Clinical evaluation confirming absent lung sliding on point-of-care lung ultrasound has 98.4% sensitivity and 99.1% specificity for pneumothorax, exceeding standard portable supine AP chest films.",
      type: "Diagnostic Study"
    }
  ];

  // Digital Library Guidelines
  const guidelines = [
    {
      title: "WHO Consolidated Guidelines on Tuberculosis Treatment",
      version: "2024 Update",
      size: "4.2 MB",
      desc: "Official comprehensive guide on DS-TB, DR-TB, and child diagnostics."
    },
    {
      title: "National Tuberculosis Control Program Manual",
      version: "v4.1",
      size: "2.8 MB",
      desc: "NTP implementation protocol, registration formats, and drug dosing charts."
    },
    {
      title: "ATS/ERS Guidelines on Diagnosis of Fungal Pneumonias",
      version: "2025 Consensus",
      size: "1.9 MB",
      desc: "Clinical recommendations for fungal diagnostics in immunocompromised cohorts."
    }
  ];

  const [searchQuery, setSearchQuery] = useState("");
  const [researchIdea, setResearchIdea] = useState("");
  const [aiDraft, setAiDraft] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAskResearchAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!researchIdea.trim()) return;

    setLoading(true);
    setAiDraft("");
    onAuditLog("Research Assistant Query", `Consulted AI to draft study outline for: ${researchIdea.substring(0, 40)}`);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Draft a medical study protocol outline, including cohort design, primary objectives, and statistical endpoints for this research idea: ${researchIdea}`,
          assistantType: "research_assistant",
          contextData: { currentRole, currentLanguage }
        }),
      });

      const data = await response.json();
      if (data.error) {
        setAiDraft(`Error generating draft: ${data.error}`);
      } else {
        setAiDraft(data.text);
      }
    } catch (error: any) {
      setAiDraft(`Communication error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const filteredPubs = publications.filter(
    (pub) =>
      pub.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pub.abstract.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6" id="research-center-container">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-indigo-400" />
          Chest Medicine Research Center & Digital Library
        </h2>
        <p className="text-xs text-slate-400">
          Search peer-reviewed literature, view national guidelines, or draft clinical study protocols using the GCMDE AI.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: AI Research Protocol Drafter */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 lg:col-span-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-850 pb-2">
            <Sparkles className="h-5 w-5 text-indigo-400 animate-pulse" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">
              AI Study Protocol Drafter
            </h3>
          </div>
          <p className="text-xs text-slate-300">
            Enter your clinical study idea (e.g. comparing AFB vs Xpert in a remote district, or analyzing post-TB bronchiectasis sequelae) to generate a fully formatted clinical research draft protocol:
          </p>

          <form onSubmit={handleAskResearchAi} className="space-y-3">
            <textarea
              required
              value={researchIdea}
              onChange={(e) => setResearchIdea(e.target.value)}
              placeholder="e.g. A retrospective study on MDR-TB adherence rates in relation to patient distance from DOTS clinic..."
              className="h-28 w-full rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !researchIdea.trim()}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-lg hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Drafting Study Protocol...</span>
                </>
              ) : (
                <>
                  <span>Generate Protocol Draft</span>
                </>
              )}
            </button>
          </form>

          {aiDraft && (
            <div className="rounded-xl bg-slate-950 p-4 border border-indigo-900/30 space-y-2 max-h-96 overflow-y-auto">
              <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                GCMDE Draft Protocol Output
              </h4>
              <p className="text-xs leading-relaxed text-slate-300 whitespace-pre-wrap font-mono">
                {aiDraft}
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Library guidelines and search */}
        <div className="lg:col-span-7 space-y-6">
          {/* Publications Search */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-850 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Library className="h-4 w-4 text-emerald-400" /> Peer-Reviewed Publications
              </h3>
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search abstracts..."
                  className="rounded-lg bg-slate-950 border border-slate-850 p-1.5 pl-7 text-xs text-slate-200 focus:border-blue-500 focus:outline-none w-48"
                />
                <Search className="absolute left-2 top-2.5 h-3.5 w-3.5 text-slate-500" />
              </div>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {filteredPubs.map((pub, idx) => (
                <div key={idx} className="rounded-xl bg-slate-950 p-3 border border-slate-850 space-y-1.5">
                  <div className="flex justify-between items-start">
                    <h4 className="text-xs font-bold text-white">{pub.title}</h4>
                    <span className="rounded bg-slate-800 text-slate-400 px-1.5 py-0.5 text-[8px] font-mono">
                      {pub.year}
                    </span>
                  </div>
                  <p className="text-[10px] font-medium text-emerald-400 font-mono">
                    {pub.journal} | {pub.type}
                  </p>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    {pub.abstract}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Reference guidelines */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              National & WHO Guideline Libraries
            </h3>

            <div className="grid gap-3 sm:grid-cols-3">
              {guidelines.map((g, idx) => (
                <div key={idx} className="rounded-xl bg-slate-950/60 p-3.5 border border-slate-850 flex flex-col justify-between">
                  <div className="space-y-1">
                    <FileText className="h-5 w-5 text-blue-400 mb-1" />
                    <h4 className="text-[11px] font-bold text-white leading-normal">{g.title}</h4>
                    <span className="text-[8px] text-slate-500 block">{g.version}</span>
                    <p className="text-[9px] text-slate-400 leading-snug mt-1">{g.desc}</p>
                  </div>
                  <button
                    onClick={() => {
                      onAuditLog("Guideline Download", `Initiated download of ${g.title}`);
                      alert(`Mock PDF download initiated: ${g.title} (${g.size})`);
                    }}
                    className="mt-3 w-full flex items-center justify-center gap-1 rounded bg-slate-800 py-1 text-[9px] font-bold text-slate-200 hover:bg-slate-700 transition-colors"
                  >
                    <Download className="h-3 w-3" />
                    <span>Download {g.size}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
