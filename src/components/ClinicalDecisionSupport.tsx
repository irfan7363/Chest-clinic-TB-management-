import React, { useState } from "react";
import { Language, UserRole } from "../types";
import { translations } from "../translations";
import { Cpu, ShieldAlert, AlertTriangle, FileText, CheckSquare, Sparkles, RefreshCw, Send, BookOpen } from "lucide-react";

interface ClinicalDecisionSupportProps {
  currentLanguage: Language;
  currentRole: UserRole;
  onAuditLog: (action: string, details: string) => void;
}

export const ClinicalDecisionSupport: React.FC<ClinicalDecisionSupportProps> = ({
  currentLanguage,
  currentRole,
  onAuditLog,
}) => {
  const t = translations[currentLanguage];

  // Form State Inputs
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [chestSigns, setChestSigns] = useState<string[]>([]);
  const [genexpert, setGenexpert] = useState("Not Performed");
  const [afb, setAfb] = useState("Not Performed");
  const [cxr, setCxr] = useState("Not Performed");
  const [hrct, setHrct] = useState("Not Performed");
  const [ultrasound, setUltrasound] = useState("Not Performed");
  const [otherLabs, setOtherLabs] = useState<string[]>([]);

  // AI & Local Output state
  const [aiReport, setAiReport] = useState("");
  const [loading, setLoading] = useState(false);
  const [localAnalysis, setLocalAnalysis] = useState<any | null>(null);

  const symptomOptions = ["Cough > 2 weeks", "Fever (Low Grade)", "Night Sweats", "Unexplained Weight Loss", "Hemoptysis (Coughing Blood)", "Progressive Dyspnea", "Pleuritic Chest Pain", "Wheezing"];
  const signOptions = ["Decreased Air Entry", "Crepitations / Crackles", "Bronchial Breathing", "Pleural Friction Rub", "Wheeze on Auscultation", "Cyanosis"];
  const otherLabOptions = ["High ESR (>50 mm/hr)", "High CRP (>10 mg/L)", "High Pleural ADA (>40 U/L)", "Anemia (Hb <11 g/dL)"];

  const handleSymptomChange = (symptom: string) => {
    setSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  };

  const handleSignChange = (sign: string) => {
    setChestSigns((prev) =>
      prev.includes(sign) ? prev.filter((s) => s !== sign) : [...prev, sign]
    );
  };

  const handleOtherLabChange = (lab: string) => {
    setOtherLabs((prev) =>
      prev.includes(lab) ? prev.filter((l) => l !== lab) : [...prev, lab]
    );
  };

  // Automated algorithmic triage based on WHO chest medicine criteria
  const runLocalTriage = () => {
    const differentials: string[] = [];
    const recommendations: string[] = [];
    const redFlags: string[] = [];
    let referral = "Routine outpatient referral to general pulmonologist.";

    // Logic 1: TB suspicion
    const hasTbSymptoms = symptoms.includes("Cough > 2 weeks") || symptoms.includes("Fever (Low Grade)") || symptoms.includes("Night Sweats") || symptoms.includes("Unexplained Weight Loss");
    if (hasTbSymptoms || genexpert.includes("Detected") || afb.includes("Positive") || cxr === "Upper Lobe Cavity" || cxr === "Miliary Nodules") {
      differentials.push("Pulmonary Tuberculosis (MTB)");
      recommendations.push("Ensure Sputum GeneXpert MTB/RIF is requested.");
      if (genexpert === "Detected - Rif Resistance") {
        differentials.push("Multidrug-Resistant Tuberculosis (MDR-TB)");
        redFlags.push("Rifampicin resistance detected. High transmission risk.");
        referral = "CRITICAL: Urgent referral to specialized provincial Drug-Resistant TB (DR-TB) treatment center.";
      }
    }

    // Logic 2: Pneumonia
    if (symptoms.includes("Cough > 2 weeks") && symptoms.includes("Pleuritic Chest Pain") && chestSigns.includes("Crepitations / Crackles") && cxr === "Lobar Consolidation") {
      differentials.push("Lobar Community-Acquired Pneumonia (CAP)");
      recommendations.push("Assess CURB-65 score; request CBC and blood cultures.");
    }

    // Logic 3: Pleural effusion
    if (cxr === "Pleural Effusion" || ultrasound === "Anechoic Pleural Fluid") {
      differentials.push("Pleural Effusion (Exudative vs Transudative)");
      recommendations.push("Perform diagnostic thoracocentesis if safe. Check pleural fluid protein, LDH, glucose, and ADA.");
      if (otherLabs.includes("High Pleural ADA (>40 U/L)")) {
        differentials.push("Tuberculous Pleurisy");
      }
    }

    // Logic 4: COPD / Asthma
    if (symptoms.includes("Wheezing") && chestSigns.includes("Wheeze on Auscultation")) {
      differentials.push("Bronchial Asthma Flare-up", "Acute Exacerbation of COPD");
      recommendations.push("Perform post-bronchodilator spirometry when stable. Check oxygen saturation.");
    }

    // Red flags checks
    if (symptoms.includes("Hemoptysis (Coughing Blood)")) {
      redFlags.push("Hemoptysis: Risk of asphyxiation or massive bronchial hemorrhage.");
    }
    if (chestSigns.includes("Cyanosis")) {
      redFlags.push("Cyanosis indicates hypoxemic respiratory failure.");
    }

    if (redFlags.length > 0) {
      referral = "EMERGENCY: Immediate referral to closest specialized tertiary care hospital with ICU facility.";
    }

    if (differentials.length === 0) {
      differentials.push("Incipient Upper Respiratory Tract Infection", "Non-specific respiratory symptom profile");
    }

    const report = {
      differentials,
      recommendations,
      redFlags,
      referral,
    };

    setLocalAnalysis(report);
    onAuditLog("Clinical Decision Support Simulation", `Ran CDS with ${symptoms.length} symptoms and ${chestSigns.length} signs.`);
  };

  // Secure full AI clinical report using server-side Gemini API proxy
  const runAiClinicalSupport = async () => {
    setLoading(true);
    setAiReport("");
    runLocalTriage();

    const compiledCase = {
      symptoms,
      chestSigns,
      genexpert,
      afb,
      cxr,
      hrct,
      ultrasound,
      otherLabs,
    };

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Please evaluate this patient case: ${JSON.stringify(compiledCase)}. Provide differentials, suggested next tests, red flags, and reference WHO / ATS guidelines.`,
          assistantType: "clinical_decision",
          contextData: { currentRole, currentLanguage }
        }),
      });

      const data = await response.json();
      if (data.error) {
        setAiReport(`Error consulting GCMDE AI: ${data.error}`);
      } else {
        setAiReport(data.text);
      }
    } catch (error: any) {
      setAiReport(`Communication error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSymptoms([]);
    setChestSigns([]);
    setGenexpert("Not Performed");
    setAfb("Not Performed");
    setCxr("Not Performed");
    setHrct("Not Performed");
    setUltrasound("Not Performed");
    setOtherLabs([]);
    setLocalAnalysis(null);
    setAiReport("");
  };

  return (
    <div className="space-y-6" id="cds-container">
      {/* Page Title */}
      <div className="flex flex-col gap-1 border-b border-slate-800 pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Cpu className="h-5 w-5 text-blue-500" />
            Evidence-Based Clinical Decision Support (CDS) Portal
          </h2>
          <p className="text-xs text-slate-400">
            Automated WHO-Guideline Triage & Secure AI Clinical Assistant Proxy.
          </p>
        </div>
        <button
          onClick={resetForm}
          className="self-start rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 md:self-center"
        >
          Reset Clinical Inputs
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Input parameters */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 lg:col-span-6 space-y-5">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-900 pb-2">
            1. Patient Clinical Profile Inputs
          </h3>

          {/* Symptoms */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wide block">
              A. Presenting Symptoms
            </span>
            <div className="grid gap-2 sm:grid-cols-2">
              {symptomOptions.map((sym) => (
                <label key={sym} className="flex items-center gap-2 rounded-lg bg-slate-950 p-2 border border-slate-850 cursor-pointer hover:bg-slate-900 transition-colors">
                  <input
                    type="checkbox"
                    checked={symptoms.includes(sym)}
                    onChange={() => handleSymptomChange(sym)}
                    className="rounded text-blue-600 focus:ring-0 h-4 w-4 bg-slate-900 border-slate-800"
                  />
                  <span className="text-xs text-slate-300">{sym}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Physical Signs */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wide block">
              B. Chest Auscultation & Signs
            </span>
            <div className="grid gap-2 sm:grid-cols-2">
              {signOptions.map((sig) => (
                <label key={sig} className="flex items-center gap-2 rounded-lg bg-slate-950 p-2 border border-slate-850 cursor-pointer hover:bg-slate-900 transition-colors">
                  <input
                    type="checkbox"
                    checked={chestSigns.includes(sig)}
                    onChange={() => handleSignChange(sig)}
                    className="rounded text-emerald-600 focus:ring-0 h-4 w-4 bg-slate-900 border-slate-800"
                  />
                  <span className="text-xs text-slate-300">{sig}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Lab & Imaging Selectors */}
          <div className="space-y-3">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wide block">
              C. Microbiology & Radiology Inputs
            </span>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-bold uppercase">GeneXpert MTB/RIF</label>
                <select
                  value={genexpert}
                  onChange={(e) => setGenexpert(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-xs text-slate-200 focus:border-blue-500"
                >
                  <option value="Not Performed">Not Performed</option>
                  <option value="Detected - Rif Sensitive">Detected - Rif Sensitive</option>
                  <option value="Detected - Rif Resistance">Detected - Rif Resistance</option>
                  <option value="Not Detected">Not Detected</option>
                  <option value="Indeterminate">Indeterminate</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-bold uppercase">AFB Sputum Smear</label>
                <select
                  value={afb}
                  onChange={(e) => setAfb(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-xs text-slate-200 focus:border-blue-500"
                >
                  <option value="Not Performed">Not Performed</option>
                  <option value="Positive (3+)">Positive (3+)</option>
                  <option value="Positive (2+)">Positive (2+)</option>
                  <option value="Positive (1+)">Positive (1+)</option>
                  <option value="Positive (Scanty)">Positive (Scanty)</option>
                  <option value="Negative">Negative</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-bold uppercase">Chest X-ray (CXR)</label>
                <select
                  value={cxr}
                  onChange={(e) => setCxr(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-xs text-slate-200 focus:border-blue-500"
                >
                  <option value="Not Performed">Not Performed</option>
                  <option value="Normal">Normal Chest Radiograph</option>
                  <option value="Lobar Consolidation">Lobar Consolidation</option>
                  <option value="Upper Lobe Cavity">Upper Lobe Cavity</option>
                  <option value="Miliary Nodules">Miliary Nodules</option>
                  <option value="Pleural Effusion">Pleural Effusion</option>
                  <option value="Pneumothorax Sign">Pneumothorax Sign</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-bold uppercase">HRCT Chest</label>
                <select
                  value={hrct}
                  onChange={(e) => setHrct(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-xs text-slate-200 focus:border-blue-500"
                >
                  <option value="Not Performed">Not Performed</option>
                  <option value="Normal">Normal</option>
                  <option value="Honeycombing Pattern">Honeycombing Pattern (UIP)</option>
                  <option value="Ground Glass Opacity">Ground Glass Opacity (GGO)</option>
                  <option value="Tree-in-Bud Sign">Tree-in-Bud Sign</option>
                </select>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-[9px] text-slate-400 font-bold uppercase">Lung Ultrasound (POCUS)</label>
                <select
                  value={ultrasound}
                  onChange={(e) => setUltrasound(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2 text-xs text-slate-200 focus:border-blue-500"
                >
                  <option value="Not Performed">Not Performed</option>
                  <option value="Normal sliding">Normal lung sliding (Seashore sign)</option>
                  <option value="Anechoic Pleural Fluid">Anechoic Pleural Fluid (Quad sign)</option>
                  <option value="Absent sliding">Absent sliding (Barcode sign)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Other biochem labs */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-pink-400 uppercase tracking-wide block">
              D. Key Biochemical Parameters
            </span>
            <div className="grid gap-2 sm:grid-cols-2">
              {otherLabOptions.map((lab) => (
                <label key={lab} className="flex items-center gap-2 rounded-lg bg-slate-950 p-2 border border-slate-850 cursor-pointer hover:bg-slate-900 transition-colors">
                  <input
                    type="checkbox"
                    checked={otherLabs.includes(lab)}
                    onChange={() => handleOtherLabChange(lab)}
                    className="rounded text-pink-600 focus:ring-0 h-4 w-4 bg-slate-900 border-slate-800"
                  />
                  <span className="text-xs text-slate-300">{lab}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Trigger buttons */}
          <div className="grid gap-3 sm:grid-cols-2 pt-2">
            <button
              onClick={runLocalTriage}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs font-bold text-emerald-400 hover:bg-slate-900"
            >
              <FileText className="h-4 w-4" />
              Guidelines Triage
            </button>
            <button
              onClick={runAiClinicalSupport}
              disabled={loading}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 p-3 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Consulting AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-emerald-300" />
                  <span>Consult GCMDE AI</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right: Output Reports */}
        <div className="lg:col-span-6 space-y-4">
          {/* Medical disclaimer reminder */}
          <div className="rounded-xl border border-blue-900/40 bg-blue-950/20 p-3.5 flex gap-2">
            <AlertTriangle className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-[10px] text-blue-300 leading-normal">
              <strong>Clinical Support System:</strong> Guidelines provided are sourced from the National TB Program (NTP) and WHO standards. Final therapeutic decisions rest with the licensed physician.
            </p>
          </div>

          {/* Local Guideline analysis output */}
          {localAnalysis && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 border-b border-slate-900 pb-2">
                Standard Guideline Analysis
              </h3>

              <div className="space-y-3">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Differential Diagnosis:</h4>
                  <ul className="mt-1 list-inside list-disc text-xs text-white space-y-1">
                    {localAnalysis.differentials.map((diff: string, i: number) => (
                      <li key={i}>{diff}</li>
                    ))}
                  </ul>
                </div>

                {localAnalysis.recommendations.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Suggested Next Investigations:</h4>
                    <ul className="mt-1 list-inside list-disc text-xs text-slate-300 space-y-1">
                      {localAnalysis.recommendations.map((rec: string, i: number) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {localAnalysis.redFlags.length > 0 && (
                  <div className="rounded-lg bg-red-950/20 border border-red-900/30 p-3 text-xs text-red-400 space-y-1">
                    <span className="font-bold flex items-center gap-1"><ShieldAlert className="h-4 w-4" /> Clinical Red Flags:</span>
                    <ul className="list-inside list-disc space-y-0.5">
                      {localAnalysis.redFlags.map((flag: string, i: number) => (
                        <li key={i}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-850">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Referral Advice:</h4>
                  <p className="mt-1 text-xs text-emerald-400 font-semibold">{localAnalysis.referral}</p>
                </div>
              </div>
            </div>
          )}

          {/* Secure Gemini AI Proxy Report */}
          {aiReport && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
              <div className="flex items-center gap-1.5 border-b border-slate-900 pb-2">
                <Sparkles className="h-4 w-4 text-blue-400 animate-pulse" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                  GCMDE AI Expert Opinion
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-slate-300 whitespace-pre-wrap">
                {aiReport}
              </p>
              <div className="rounded-lg bg-slate-950 p-3 border border-slate-850 text-[9px] text-slate-500 font-mono">
                MODEL: gemini-2.5-flash | UTC CLOCK: 2026-06-24 13:24:17
              </div>
            </div>
          )}

          {/* If no analysis performed yet */}
          {!localAnalysis && !aiReport && (
            <div className="rounded-2xl border border-slate-850 bg-slate-900/20 p-12 text-center text-slate-500">
              <BookOpen className="h-8 w-8 text-slate-700 mx-auto mb-2" />
              <p className="text-xs">Select symptoms, auscultation, and microbiology inputs, then click Guidelines Triage or Consult GCMDE AI to generate decision support analysis.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
