import React, { useState } from "react";
import { Language, UserRole } from "../types";
import { FolderHeart, ChevronRight, CheckCircle, HelpCircle, AlertCircle, Info } from "lucide-react";

interface ClinicalCaseLibraryProps {
  currentLanguage: Language;
  currentRole: UserRole;
  onAuditLog: (action: string, details: string) => void;
}

export const ClinicalCaseLibrary: React.FC<ClinicalCaseLibraryProps> = ({
  currentLanguage,
  currentRole,
  onAuditLog,
}) => {
  const cases = [
    {
      id: "case-01",
      title: "Case 1: Persistent Cough & Previous Incomplete DOTS Treatment",
      age: 34,
      gender: "Male",
      presentation: "A 34-year-old male presents with a 4-week history of productive cough, night sweats, low-grade evening fever, and an unintentional 6kg weight loss. He reports being diagnosed with pulmonary TB 2 years ago in a rural clinic but discontinued his regimen after 2.5 months because he felt completely cured.",
      findingsCXR: "Chest X-ray shows a prominent cavity in the right upper zone surrounded by fibrotic shadows and infiltrates.",
      findingsLabs: "Sputum AFB smear is positive (2+). GeneXpert MTB/RIF reports: 'MTB Detected, Rifampicin Resistance DETECTED'.",
      questions: [
        {
          question: "What is the most appropriate immediate diagnostic and therapeutic step?",
          options: [
            "Initiate standard 6-month DS-TB regimen (2HRZE / 4HR)",
            "Refer patient to a specialized DR-TB center, request second-line Line Probe Assay (LPA) or culture for fluoroquinolone resistance profiling, and isolate",
            "Prescribe broad-spectrum oral Amoxicillin/Clavulanate for 14 days and repeat sputum smear",
            "Immediately start a single drug (Bedaquiline) to save cost"
          ],
          correctIndex: 1,
          explanation: "Rifampicin resistance detected on GeneXpert strongly suggests MDR-TB, especially given the history of default. Direct second-line resistance profiling (LPA/culture) is mandatory, and the patient must be referred to a specialized DR-TB center for a standard bedaquiline-based shorter oral regimen. Single-drug regimens are strictly forbidden to prevent further resistance."
        },
        {
          question: "Which medication should never be used as monotherapy during tuberculosis treatment?",
          options: [
            "Isoniazid",
            "Rifampicin",
            "Ethambutol",
            "None of the above; multiple drugs should always be used in combination"
          ],
          correctIndex: 3,
          explanation: "Monotherapy is the leading driver of acquired drug resistance. A combination of active drugs must always be used to ensure eradication of diverse bacterial populations."
        }
      ],
      pearls: [
        "History of previous default or treatment interruption is the single strongest clinical predictor of drug-resistant TB.",
        "GeneXpert MTB/RIF is the preferred initial diagnostic test recommended by the WHO for all individuals presenting with suspected drug-resistant pulmonary TB."
      ]
    },
    {
      id: "case-02",
      title: "Case 2: Acute Productive Cough & Pleuritic Chest Pain",
      age: 52,
      gender: "Female",
      presentation: "A 52-year-old female presents with acute onset of high-grade fever, chills, and a productive cough with 'rusty-colored' sputum for 4 days. She reports sharp right-sided chest pain that worsens with deep breathing.",
      findingsCXR: "Chest radiograph reveals a dense, homogeneous consolidation in the right lower zone with visible air bronchograms.",
      findingsLabs: "CBC shows marked leukocytosis (WBC 16,500/uL with 88% neutrophils). Sputum AFB is negative. Urine antigen test is positive for Streptococcus pneumoniae.",
      questions: [
        {
          question: "Based on the clinical and radiologic profile, what is the most likely diagnosis?",
          options: [
            "Acute Pulmonary Tuberculosis",
            "Lobar Community-Acquired Pneumonia (CAP)",
            "Left Congestive Heart Failure",
            "Chronic Obstructive Pulmonary Disease exacerbation"
          ],
          correctIndex: 1,
          explanation: "The acute onset, high fever, rusty sputum, leukocytosis, and classic lobar consolidation on CXR, supported by Streptococcus pneumoniae urinary antigen, is highly diagnostic of lobar Community-Acquired Pneumonia (CAP)."
        },
        {
          question: "Which scoring system is most appropriate to evaluate if this patient needs hospitalization?",
          options: [
            "BODE Index",
            "CURB-65 or Pneumonia Severity Index (PSI)",
            "GOLD Classification",
            "Child-Pugh Score"
          ],
          correctIndex: 1,
          explanation: "CURB-65 (Confusion, Urea, Respiratory rate, Blood pressure, Age >= 65) or Pneumonia Severity Index (PSI) are validated scoring systems to guide outpatient vs. inpatient management for community-acquired pneumonia."
        }
      ],
      pearls: [
        "Air bronchograms (air-filled bronchi outlined by fluid-filled alveoli) confirm that the pathology is alveolar consolidation rather than simple collapse.",
        "Streptococcus pneumoniae remains the most common bacterial pathogen isolated in Community-Acquired Pneumonia globally."
      ]
    }
  ];

  const [activeCase, setActiveCase] = useState(cases[0]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showExplanations, setShowExplanations] = useState<Record<number, boolean>>({});

  const handleAnswerClick = (qIdx: number, oIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));
    setShowExplanations((prev) => ({ ...prev, [qIdx]: true }));
    onAuditLog("Clinical Case Library Interaction", `Answered question ${qIdx + 1} in case ${activeCase.id}`);
  };

  const handleCaseSelect = (selectedCase: typeof cases[0]) => {
    setActiveCase(selectedCase);
    setSelectedAnswers({});
    setShowExplanations({});
  };

  return (
    <div className="space-y-6" id="case-library-container">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <FolderHeart className="h-5 w-5 text-rose-500" />
          Interactive Clinical Case Library
        </h2>
        <p className="text-xs text-slate-400">
          Analyze complex pulmonary cases, diagnostic timelines, and practice clinical board questions.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Cases Navigation List */}
        <div className="space-y-2 lg:col-span-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Select Study Case
          </h3>
          {cases.map((c) => (
            <button
              key={c.id}
              onClick={() => handleCaseSelect(c)}
              className={`flex w-full items-center justify-between rounded-xl border p-4 text-left transition-all ${
                activeCase.id === c.id
                  ? "border-rose-500 bg-rose-950/10"
                  : "border-slate-800 bg-slate-900/40 hover:bg-slate-900"
              }`}
            >
              <div className="space-y-1 truncate pr-2">
                <h4 className="text-xs font-bold text-white truncate">{c.title}</h4>
                <p className="text-[10px] text-slate-400 font-medium">
                  {c.gender}, Age {c.age} | {c.id === "case-01" ? "MDR-TB Suspect" : "CAP Acute presentation"}
                </p>
              </div>
              <ChevronRight className={`h-4 w-4 shrink-0 ${activeCase.id === c.id ? "text-rose-500" : "text-slate-600"}`} />
            </button>
          ))}

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-blue-400" /> Case Library Objective
            </h4>
            <p className="text-[10px] leading-relaxed text-slate-400">
              Each clinical case is peer-reviewed to align with current WHO and ATS diagnostic algorithms, assisting medical students in preparing for residency and board certifications.
            </p>
          </div>
        </div>

        {/* Right: Active Case Details */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-8 space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
              Selected Clinical Case Study
            </span>
            <h3 className="text-lg font-bold text-white">{activeCase.title}</h3>
          </div>

          {/* Clinical Presentation details */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              1. History of Present Illness (HPI)
            </h4>
            <p className="text-xs leading-relaxed text-slate-300 bg-slate-950 p-4 rounded-xl border border-slate-850">
              {activeCase.presentation}
            </p>
          </div>

          {/* Investigations & Findings */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2">
              <h5 className="text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                Chest Radiography (CXR)
              </h5>
              <p className="text-xs text-slate-300 leading-relaxed">
                {activeCase.findingsCXR}
              </p>
            </div>
            <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-2">
              <h5 className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                Microbiology & Laboratory
              </h5>
              <p className="text-xs text-slate-300 leading-relaxed">
                {activeCase.findingsLabs}
              </p>
            </div>
          </div>

          {/* Interactive Case Quiz Questions */}
          <div className="space-y-4 pt-4 border-t border-slate-800">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4 text-indigo-400" />
              2. Interactive Case Questions
            </h4>

            {activeCase.questions.map((q, qIdx) => {
              const selectedOpt = selectedAnswers[qIdx];
              const showExplain = showExplanations[qIdx];

              return (
                <div key={qIdx} className="space-y-2.5 rounded-xl border border-slate-850 bg-slate-950/40 p-4">
                  <p className="text-xs text-white font-medium">
                    Question {qIdx + 1}: {q.question}
                  </p>

                  <div className="grid gap-2">
                    {q.options.map((option, oIdx) => {
                      const isCorrect = oIdx === q.correctIndex;
                      const isSelected = oIdx === selectedOpt;
                      let btnStyle = "border-slate-800 bg-slate-950 hover:bg-slate-900 text-slate-300";

                      if (selectedOpt !== undefined) {
                        if (isCorrect) {
                          btnStyle = "border-emerald-600 bg-emerald-950/20 text-emerald-400 font-semibold";
                        } else if (isSelected) {
                          btnStyle = "border-red-600 bg-red-950/20 text-red-400";
                        } else {
                          btnStyle = "border-slate-850 bg-slate-950/40 text-slate-600 cursor-not-allowed";
                        }
                      }

                      return (
                        <button
                          key={oIdx}
                          disabled={selectedOpt !== undefined}
                          onClick={() => handleAnswerClick(qIdx, oIdx)}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-all ${btnStyle}`}
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-slate-400">
                            {String.fromCharCode(65 + oIdx)}
                          </span>
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>

                  {showExplain && (
                    <div className="rounded-lg bg-slate-950 p-3 border border-emerald-900/20 text-xs text-slate-300 leading-relaxed">
                      <span className="font-bold text-emerald-400">Discussion:</span> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Clinical pearls list */}
          <div className="rounded-xl border border-rose-950/20 bg-rose-950/5 p-4 space-y-2">
            <h4 className="text-[10px] font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle className="h-3.5 w-3.5" /> High-Yield Clinical Pearls
            </h4>
            <ul className="list-inside list-decimal text-xs text-slate-300 space-y-1.5 leading-relaxed">
              {activeCase.pearls.map((pearl, i) => (
                <li key={i}>{pearl}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
