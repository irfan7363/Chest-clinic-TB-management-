import React, { useState } from "react";
import { Language, UserRole } from "../types";
import { translations } from "../translations";
import { BookOpen, Activity, Image as ImageIcon, Layers, FlaskConical, Search, CheckCircle, HelpCircle, ArrowRight, RefreshCw, ZoomIn, Info } from "lucide-react";

import tuberculosisIcon from "../assets/images/tuberculosis_icon_1782362952800.jpg";
import copdIcon from "../assets/images/copd_icon_1782362970372.jpg";
import asthmaIcon from "../assets/images/asthma_icon_1782362986894.jpg";
import pneumoniaIcon from "../assets/images/pneumonia_icon_1782363007166.jpg";
import bronchiectasisIcon from "../assets/images/bronchiectasis_icon_1782363039601.jpg";
import ildIcon from "../assets/images/ild_icon_1782363024029.jpg";

interface LearningAcademyProps {
  currentLanguage: Language;
  currentRole: UserRole;
  activeSubSection?: string;
}

export const LearningAcademy: React.FC<LearningAcademyProps> = ({
  currentLanguage,
  currentRole,
  activeSubSection = "general"
}) => {
  const [activeTab, setActiveTab] = useState<"general" | "tb" | "cxr" | "hrct" | "lab">(
    activeSubSection as any || "general"
  );
  
  const t = translations[currentLanguage];

  // 1. General Academy Topics
  const generalTopics = [
    {
      id: "tb",
      title: "Tuberculosis (TB)",
      category: "Infectious Disease",
      imageUrl: tuberculosisIcon,
      pearl: "Mycobacterium tuberculosis is acid-fast, slow-growing, and primarily replicates in alveolar macrophages. Transmission is strictly airborne.",
      question: "Which of the following describes the standard primary treatment phase for DS-TB?",
      options: ["2 months HRZE, 4 months HR", "6 months HR, 2 months ZE", "2 months HR, 4 months ZE", "9 months HRZ"],
      correctIndex: 0,
      explanation: "Standard first-line therapy consists of an intensive phase of 2 months of isoniazid (H), rifampicin (R), pyrazinamide (Z), and ethambutol (E), followed by a continuation phase of 4 months of isoniazid and rifampicin (HR)."
    },
    {
      id: "copd",
      title: "COPD (Chronic Obstructive Pulmonary Disease)",
      category: "Obstructive Disease",
      imageUrl: copdIcon,
      pearl: "Characterized by persistent respiratory symptoms and airflow limitation due to airway and/or alveolar abnormalities, usually caused by significant exposure to noxious particles.",
      question: "Which spirometry criterion confirms persistent airflow limitation?",
      options: ["Post-bronchodilator FEV1/FVC < 0.70", "Pre-bronchodilator FEV1/FVC < 0.80", "FEV1 increase > 12%", "FVC < 80% predicted"],
      correctIndex: 0,
      explanation: "The presence of a post-bronchodilator FEV1/FVC ratio of less than 0.70 confirms the presence of persistent airflow limitation in patients with COPD."
    },
    {
      id: "asthma",
      title: "Asthma",
      category: "Obstructive Disease",
      imageUrl: asthmaIcon,
      pearl: "A heterogeneous disease, usually characterized by chronic airway inflammation. Defined by the history of respiratory symptoms such as wheeze, shortness of breath, and chest tightness that vary over time and in intensity.",
      question: "What is the hallmark physiological feature of bronchial asthma?",
      options: ["Reversible airway obstruction and hyperresponsiveness", "Fixed parenchymal destruction", "Irreversible alveolar filling", "Pulmonary arterial hypertension"],
      correctIndex: 0,
      explanation: "Bronchial asthma is characterized by widespread, reversible narrowing of the airways (bronchoconstriction) and airway hyperresponsiveness to various stimuli."
    },
    {
      id: "pneumonia",
      title: "Pneumonia",
      category: "Infectious Disease",
      imageUrl: pneumoniaIcon,
      pearl: "Infection of the pulmonary parenchyma that can be community-acquired (CAP) or hospital-acquired (HAP). Consolidation in alveolar spaces is the core pathology.",
      question: "Which scoring system is most widely used to assess 30-day mortality in community-acquired pneumonia (CAP) in outpatient settings?",
      options: ["CURB-65", "GOLD criteria", "NYHA class", "BODE index"],
      correctIndex: 0,
      explanation: "CURB-65 (Confusion, Urea, Respiratory rate, Blood pressure, Age >= 65) is a validated clinical prediction rule for assessing severity and deciding on outpatient vs. inpatient care."
    },
    {
      id: "bronchiectasis",
      title: "Bronchiectasis",
      category: "Suppurative Disease",
      imageUrl: bronchiectasisIcon,
      pearl: "Permanent, abnormal dilation of major bronchi associated with chronic inflammation and impaired mucociliary clearance. Causes recurrent daily purulent sputum production.",
      question: "Which radiological sign on high-resolution chest CT (HRCT) is diagnostic of bronchiectasis?",
      options: ["Signet-ring sign", "Tree-in-bud opacity", "Crazy-paving pattern", "Honeycombing"],
      correctIndex: 0,
      explanation: "The 'signet-ring sign' occurs when the dilated bronchus is larger than its accompanying pulmonary artery branch, indicating bronchial wall dilation."
    },
    {
      id: "ild",
      title: "Interstitial Lung Disease (ILD)",
      category: "Restrictive Disease",
      imageUrl: ildIcon,
      pearl: "A large group of diseases causing progressive scarring of lung tissue. Idiopathic Pulmonary Fibrosis (IPF) is the prototypical progressive fibrosing ILD.",
      question: "Which high-resolution CT pattern is characteristic of Idiopathic Pulmonary Fibrosis (IPF)?",
      options: ["UIP (Usual Interstitial Pneumonia)", "NSIP (Nonspecific Interstitial Pneumonia)", "Alveolar consolidation", "Centrilobular emphysema"],
      correctIndex: 0,
      explanation: "The UIP pattern, characterized by subpleural, basal-predominant reticulation, honeycombing, and absence of inconsistent features, is diagnostic of IPF."
    }
  ];

  const [selectedGeneralTopic, setSelectedGeneralTopic] = useState(generalTopics[0]);
  const [quizAnswerSelected, setQuizAnswerSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // 2. CXR Academy Assets & Interactive Zoom / Contrast
  const cxrCases = [
    {
      id: "normal",
      name: "Normal Chest Radiograph",
      desc: "Clear lung fields, sharp costophrenic angles, normal cardiothoracic ratio (< 0.5), intact tracheal midline.",
      imageUrl: "https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&q=80&w=600",
      annotation: "Trachea is midline. Clavicles are symmetric. Heart size is normal. Lung fields are clear of consolidations, nodules, or effusions."
    },
    {
      id: "miliary",
      name: "Miliary Tuberculosis",
      desc: "Diffuse, small (1-2mm) discrete nodular opacities ('millet-seed' pattern) distributed evenly throughout both lung fields.",
      imageUrl: "https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&q=80&w=600",
      annotation: "Bilateral hematogenous dissemination. Uniform fine nodular lesions spanning from apex to base."
    },
    {
      id: "consolidation",
      name: "Lobar Pneumonia Consolidation",
      desc: "Dense, homogeneous opacity in a lobar distribution with visible air bronchograms. Sharp margin at the minor fissure.",
      imageUrl: "https://images.unsplash.com/photo-1530026405186-ed1ea0ac7a63?auto=format&fit=crop&q=80&w=600",
      annotation: "Right Upper Lobe consolidation. Air bronchograms visible. Pleural boundary intact."
    },
    {
      id: "effusion",
      name: "Massive Pleural Effusion",
      desc: "Homogeneous dense opacity in the lower hemithorax with a characteristic concave upper border (Meniscus Sign) and blunting of the costophrenic angle.",
      imageUrl: "https://images.unsplash.com/photo-1584036561566-baf241f80216?auto=format&fit=crop&q=80&w=600",
      annotation: "Left hemithorax opacification with mediastinal shift to the opposite side. Costophrenic angle completely obliterated."
    }
  ];

  const [cxrCompareLeft, setCxrCompareLeft] = useState(cxrCases[0]);
  const [cxrCompareRight, setCxrCompareRight] = useState(cxrCases[1]);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [brightness, setBrightness] = useState(100);

  // CXR Interactive quiz
  const cxrQuiz = [
    {
      question: "Which sign is characterized by the loss of the normal interface between the lung and diaphragm or heart, indicating an adjacent opacity?",
      options: ["Silhouette Sign", "Meniscus Sign", "Golden S-Curve Sign", "Deep Sulcus Sign"],
      correct: 0,
      explain: "The Silhouette Sign is the loss of normal borders between thoracic structures. For example, a right middle lobe consolidation obliterates the right heart border."
    },
    {
      question: "A chest radiograph shows blunting of the right costophrenic angle. What is the minimum volume of pleural fluid required to be visible on an erect PA chest X-ray?",
      options: ["Approximately 150-200 mL", "Approximately 5-10 mL", "Approximately 500 mL", "Approximately 1 Liter"],
      correct: 0,
      explain: "On a standard erect PA chest radiograph, blunting of the costophrenic angle becomes apparent when pleural fluid accumulation reaches about 150-200 mL."
    }
  ];
  const [currentCxrQuizIndex, setCurrentCxrQuizIndex] = useState(0);
  const [selectedCxrQuizAns, setSelectedCxrQuizAns] = useState<number | null>(null);

  // 3. Laboratory Academy Smears and GeneXpert details
  const labGuides = [
    {
      test: "GeneXpert MTB/RIF",
      method: "Real-time PCR (Molecular)",
      timeframe: "2 Hours",
      interpretation: "MTB Detected (High/Medium/Low/Very Low) and Rifampicin Resistance status (Detected / Not Detected / Indeterminate). High sensitivity for pulmonary samples.",
      clinicalPearls: "A result of 'Rifampicin Resistance Detected' implies the patient likely has MDR-TB and requires immediate second-line diagnostic workup (LPA, culture) and referral."
    },
    {
      test: "AFB Smear Microscopy",
      method: "Ziehl-Neelsen (ZN) or Auramine O fluorescent staining",
      timeframe: "Same Day",
      interpretation: "Smear positive graded as: 3+ (>10 AFB/field), 2+ (1-10 AFB/field), 1+ (10-99 AFB/100 fields), or Scanty (1-9 AFB/100 fields).",
      clinicalPearls: "Smear positivity correlates directly with patient infectivity and sputum bacterial load. However, AFB cannot differentiate between M. tuberculosis and non-tuberculous mycobacteria (NTM)."
    },
    {
      test: "Mycobacterial Culture (MGIT / LJ)",
      method: "Liquid (MGIT) or Solid (Lowenstein-Jensen) media",
      timeframe: "2 to 6 Weeks",
      interpretation: "Positive or Negative growth of M. tuberculosis complex. Crucial gold-standard for phenotypic DST.",
      clinicalPearls: "Though highly sensitive, liquid culture takes 10-21 days while solid LJ takes up to 42 days, making molecular assays preferred for rapid clinical triage."
    }
  ];

  return (
    <div className="space-y-6" id="learning-academy-container">
      {/* Academy Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab("general")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === "general"
              ? "bg-blue-600 text-white shadow-lg"
              : "bg-slate-900 text-slate-400 hover:bg-slate-800"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Lung Disease General Academy
        </button>
        <button
          onClick={() => setActiveTab("tb")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === "tb"
              ? "bg-blue-600 text-white shadow-lg"
              : "bg-slate-900 text-slate-400 hover:bg-slate-800"
          }`}
        >
          <Activity className="h-4 w-4" />
          Tuberculosis Academy
        </button>
        <button
          onClick={() => setActiveTab("cxr")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === "cxr"
              ? "bg-blue-600 text-white shadow-lg"
              : "bg-slate-900 text-slate-400 hover:bg-slate-800"
          }`}
        >
          <ImageIcon className="h-4 w-4" />
          Chest X-ray Academy
        </button>
        <button
          onClick={() => setActiveTab("hrct")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === "hrct"
              ? "bg-blue-600 text-white shadow-lg"
              : "bg-slate-900 text-slate-400 hover:bg-slate-800"
          }`}
        >
          <Layers className="h-4 w-4" />
          HRCT & Lung Ultrasound
        </button>
        <button
          onClick={() => setActiveTab("lab")}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
            activeTab === "lab"
              ? "bg-blue-600 text-white shadow-lg"
              : "bg-slate-900 text-slate-400 hover:bg-slate-800"
          }`}
        >
          <FlaskConical className="h-4 w-4" />
          Laboratory Academy Guide
        </button>
      </div>

      {/* TABS CONTENT */}

      {/* Tab 1: General Lung Diseases Academy */}
      {activeTab === "general" && (
        <div className="grid gap-6 md:grid-cols-3">
          {/* Topics List */}
          <div className="space-y-2 md:col-span-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Select Respiratory Topic
            </h3>
            {generalTopics.map((topic) => (
              <button
                key={topic.id}
                onClick={() => {
                  setSelectedGeneralTopic(topic);
                  setQuizAnswerSelected(null);
                  setShowExplanation(false);
                }}
                className={`flex w-full gap-3 rounded-xl border p-3 text-left transition-all items-start ${
                  selectedGeneralTopic.id === topic.id
                    ? "border-blue-500 bg-blue-950/15"
                    : "border-slate-800 bg-slate-900/40 hover:bg-slate-900"
                }`}
              >
                <img
                  src={topic.imageUrl}
                  alt={topic.title}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 rounded-lg object-cover border border-slate-800 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-bold text-white truncate">{topic.title}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[8px] font-semibold text-blue-400 uppercase shrink-0">
                      {topic.category}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[10px] text-slate-400">
                    {topic.pearl}
                  </p>
                </div>
              </button>
            ))}
          </div>

          {/* Active Topic Study Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 md:col-span-2 space-y-6">
            <div className="flex gap-4 items-center border-b border-slate-800 pb-4">
              <img
                src={selectedGeneralTopic.imageUrl}
                alt={selectedGeneralTopic.title}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-xl object-cover border border-slate-700 shadow-md shrink-0"
              />
              <div>
                <span className="text-[10px] font-bold tracking-wider text-blue-400 uppercase">
                  Active Study Guide & Clinical Pearls
                </span>
                <h2 className="text-lg font-bold text-white">{selectedGeneralTopic.title}</h2>
                <span className="inline-block rounded bg-slate-800/80 px-2 py-0.5 text-[9px] font-semibold text-indigo-300 uppercase mt-1">
                  {selectedGeneralTopic.category}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <Info className="h-4 w-4" /> Key Clinical Pearl
              </h4>
              <p className="text-xs leading-relaxed text-slate-300">
                {selectedGeneralTopic.pearl}
              </p>
            </div>

            {/* Micro Knowledge Check Quiz */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4 text-indigo-400" /> Topic Knowledge Check
              </h4>
              <p className="text-xs text-slate-200 font-medium">
                {selectedGeneralTopic.question}
              </p>

              <div className="grid gap-2">
                {selectedGeneralTopic.options.map((option, idx) => {
                  const isCorrect = idx === selectedGeneralTopic.correctIndex;
                  const isSelected = idx === quizAnswerSelected;
                  let btnStyle = "border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-300";

                  if (quizAnswerSelected !== null) {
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
                      key={idx}
                      disabled={quizAnswerSelected !== null}
                      onClick={() => {
                        setQuizAnswerSelected(idx);
                        setShowExplanation(true);
                      }}
                      className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs transition-all ${btnStyle}`}
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-slate-400">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              {showExplanation && (
                <div className="rounded-xl bg-slate-950 p-4 border border-emerald-900/30 text-xs text-slate-300 space-y-1">
                  <span className="font-bold text-emerald-400">Explanation:</span>
                  <p className="leading-relaxed">{selectedGeneralTopic.explanation}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Tuberculosis Academy */}
      {activeTab === "tb" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="h-5 w-5 text-red-500" />
              Tuberculosis Academy: Treatment Guidelines & Drug Resistance
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Tuberculosis remains a critical focus of the Global Chest Medicine Ecosystem. Understanding the differences in treating drug-susceptible TB (DS-TB) and drug-resistant TB (DR-TB) is essential for modern clinic management.
            </p>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider border-b border-slate-900 pb-2">
                  1. Drug-Susceptible TB (DS-TB)
                </h4>
                <div className="space-y-2 text-xs text-slate-300">
                  <p>
                    <strong className="text-white">Intensive Phase (2 Months):</strong> HRZE (Isoniazid, Rifampicin, Pyrazinamide, Ethambutol). Taken daily under DOTS direct observation.
                  </p>
                  <p>
                    <strong className="text-white">Continuation Phase (4 Months):</strong> HR (Isoniazid, Rifampicin). Daily doses to eradicate persistent bacilli and prevent recurrence.
                  </p>
                  <div className="rounded bg-blue-950/20 p-2.5 border border-blue-900/30 text-[11px] text-blue-300">
                    💡 Sputum smear follow-up is recommended at the end of Month 2 (end of intensive phase) to evaluate bacteriologic conversion before starting continuation phase.
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-3">
                <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider border-b border-slate-900 pb-2">
                  2. Drug-Resistant TB (MDR / RR-TB)
                </h4>
                <div className="space-y-2 text-xs text-slate-300">
                  <p>
                    <strong className="text-white">Bedaquiline-based Shorter Regimen:</strong> Typically 9-11 months containing Bedaquiline (Bdq), Levofloxacin (Lfx) / Moxifloxacin (Mfx), Linezolid (Lzd), Clofazimine (Cfz), Ethambutol (E), Pyrazinamide (Z), and High-dose Isoniazid (Hh).
                  </p>
                  <p>
                    <strong className="text-white">All-Oral Longer Regimen:</strong> 18-20 months individualised regimen for patients with extensive resistance (including pre-XDR or fluoroquinolone resistance).
                  </p>
                  <div className="rounded bg-red-950/20 p-2.5 border border-red-900/30 text-[11px] text-red-300">
                    ⚠️ Fluoroquinolone susceptibility must be tested immediately using second-line Line Probe Assay (LPA) or phenotypic DST upon detecting Rifampicin Resistance.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pediatric TB Diagnostic Algorithm Tool */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Interactive Diagnostic Flow: Pediatric TB Screening
            </h3>
            <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-3">
              <p className="text-xs text-slate-300">
                Diagnosing TB in children can be challenging due to their paucibacillary nature. Use the standard WHO entry parameters to view the corresponding recommendation:
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Weight Loss / Failure to Thrive?</label>
                  <select className="w-full rounded bg-slate-900 border border-slate-800 text-xs text-white p-2">
                    <option>Yes (Severe weight loss or growth curve flattening)</option>
                    <option>No</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Persistent Cough &gt; 2 Weeks?</label>
                  <select className="w-full rounded bg-slate-900 border border-slate-800 text-xs text-white p-2">
                    <option>Yes (Unremitting cough)</option>
                    <option>No</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">History of TB Contact?</label>
                  <select className="w-full rounded bg-slate-900 border border-slate-800 text-xs text-white p-2">
                    <option>Yes (Close family member has active pulmonary TB)</option>
                    <option>No</option>
                  </select>
                </div>
              </div>
              <div className="rounded bg-emerald-950/20 border border-emerald-900/30 p-3 mt-2 text-xs text-slate-300">
                <strong className="text-emerald-400 uppercase text-[10px] tracking-wider block mb-1">GCMDE Pediatric Recommendation</strong>
                Collect gastric aspirate, induced sputum, or stool sample for <strong className="text-white">GeneXpert Ultra testing</strong>. Pediatric cases are highly suspect when presenting with unremitting cough, failure to thrive, and close contact. Always obtain a Chest X-ray.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Chest X-ray Academy */}
      {activeTab === "cxr" && (
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            
            {/* Left side: Interactive image simulator with Zoom and brightness */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  X-Ray Image Pathology Simulator
                </h3>
                <div className="flex gap-2">
                  {cxrCases.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setCxrCompareLeft(c)}
                      className={`rounded px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                        cxrCompareLeft.id === c.id
                          ? "bg-blue-600 text-white"
                          : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                      }`}
                    >
                      {c.name.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive Image Frame */}
              <div className="relative overflow-hidden rounded-xl border border-slate-950 bg-black h-80 flex items-center justify-center">
                <img
                  src={cxrCompareLeft.imageUrl}
                  alt={cxrCompareLeft.name}
                  referrerPolicy="no-referrer"
                  style={{
                    transform: `scale(${zoomLevel})`,
                    filter: `brightness(${brightness}%)`,
                    transition: "transform 0.1s ease-out, filter 0.1s ease-out"
                  }}
                  className="max-h-full max-w-full object-contain cursor-crosshair"
                />
                
                {/* Overlay details */}
                <div className="absolute bottom-2 left-2 right-2 rounded-lg bg-black/80 p-2.5 border border-slate-900 backdrop-blur-sm">
                  <p className="text-xs font-bold text-white">{cxrCompareLeft.name}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5 leading-relaxed">{cxrCompareLeft.desc}</p>
                </div>
              </div>

              {/* Adjustments toolbar */}
              <div className="grid gap-4 sm:grid-cols-2 bg-slate-950/60 p-3 rounded-xl border border-slate-850">
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-400 uppercase font-bold">
                    <span>Magnification (Zoom)</span>
                    <span>{zoomLevel.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.2"
                    value={zoomLevel}
                    onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
                    className="w-full accent-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-400 uppercase font-bold">
                    <span>Clinical Contrast / Brightness</span>
                    <span>{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="150"
                    step="10"
                    value={brightness}
                    onChange={(e) => setBrightness(parseInt(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-blue-950/20 border border-blue-900/30 p-3 text-xs text-slate-300">
                <strong className="text-blue-400 text-[10px] uppercase block mb-1">Anatomical Annotation:</strong>
                {cxrCompareLeft.annotation}
              </div>
            </div>

            {/* Right side: Interactive Radiology MCQ Quiz */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2 mb-4">
                  <ImageIcon className="h-5 w-5 text-blue-500" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Radiology Interpretation Challenge
                  </h3>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between text-[10px] font-mono text-slate-500">
                    <span>QUESTION {currentCxrQuizIndex + 1} OF {cxrQuiz.length}</span>
                    <span>RADIOLOGY PRACTICE</span>
                  </div>
                  
                  <p className="text-xs text-white font-semibold leading-relaxed">
                    {cxrQuiz[currentCxrQuizIndex].question}
                  </p>

                  <div className="grid gap-2">
                    {cxrQuiz[currentCxrQuizIndex].options.map((option, idx) => {
                      const isCorrect = idx === cxrQuiz[currentCxrQuizIndex].correct;
                      const isSelected = idx === selectedCxrQuizAns;
                      let btnStyle = "border-slate-800 bg-slate-950 hover:bg-slate-800 text-slate-300";

                      if (selectedCxrQuizAns !== null) {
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
                          key={idx}
                          disabled={selectedCxrQuizAns !== null}
                          onClick={() => setSelectedCxrQuizAns(idx)}
                          className={`flex items-center gap-2 rounded-xl border p-3.5 text-left text-xs transition-all ${btnStyle}`}
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-slate-400">
                            {idx + 1}
                          </span>
                          <span>{option}</span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedCxrQuizAns !== null && (
                    <div className="rounded-xl bg-slate-950 p-4 border border-blue-900/30 text-xs text-slate-300 space-y-1">
                      <span className="font-bold text-emerald-400">Answer Breakdown:</span>
                      <p className="leading-relaxed">{cxrQuiz[currentCxrQuizIndex].explain}</p>
                    </div>
                  )}
                </div>
              </div>

              {selectedCxrQuizAns !== null && (
                <button
                  onClick={() => {
                    setSelectedCxrQuizAns(null);
                    setCurrentCxrQuizIndex((prev) => (prev + 1) % cxrQuiz.length);
                  }}
                  className="w-full mt-4 flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/10 hover:bg-blue-500"
                >
                  <span>Next Challenge Question</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: HRCT & Lung Ultrasound */}
      {activeTab === "hrct" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="h-5 w-5 text-indigo-400" />
              HRCT Academy: High-Resolution Chest Computed Tomography
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              HRCT is vital for interpreting diffuse parenchymal lung diseases. It utilizes narrow collimation thin slices (usually 1 mm) to evaluate interstitial structures with high spatial resolution.
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-950 border border-slate-850 p-4 space-y-1.5">
                <span className="rounded bg-indigo-950 text-indigo-400 px-1.5 py-0.5 text-[9px] font-bold uppercase">ILD Pattern</span>
                <h4 className="text-xs font-bold text-white">Honeycombing</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Stacked thick-walled cystic spaces usually measuring 3-10 mm in diameter. Arranged in subpleural, basal layers. Confirms Usual Interstitial Pneumonia (UIP).
                </p>
              </div>
              <div className="rounded-xl bg-slate-950 border border-slate-850 p-4 space-y-1.5">
                <span className="rounded bg-teal-950 text-teal-400 px-1.5 py-0.5 text-[9px] font-bold uppercase">Alveolar Pattern</span>
                <h4 className="text-xs font-bold text-white">Ground Glass Opacity (GGO)</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Hazy areas of increased attenuation in the lung parenchyma without obscuring the underlying bronchovascular structures. Common in pneumonia and hypersensitivity pneumonitis.
                </p>
              </div>
              <div className="rounded-xl bg-slate-950 border border-slate-850 p-4 space-y-1.5">
                <span className="rounded bg-amber-950 text-amber-400 px-1.5 py-0.5 text-[9px] font-bold uppercase">Infectious Sign</span>
                <h4 className="text-xs font-bold text-white">Tree-in-Bud Sign</h4>
                <p className="text-xs text-slate-400 leading-normal">
                  Centrilobular branching nodular structures that resemble a budding tree. Indicates bronchiolar impaction with pus, mucus, or fluid. Highly specific for active pulmonary TB.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="h-5 w-5 text-emerald-400" />
              Lung Ultrasound Academy: Point-of-Care Ultrasound (POCUS)
            </h3>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-3">
                <p className="text-xs text-slate-300">
                  Lung ultrasound is a rapid, radiation-free point-of-care tool. In pleural disease and emergency triage, the following ultrasound signs are diagnostic:
                </p>
                <div className="space-y-2 text-xs">
                  <div className="rounded-lg bg-slate-950 p-3 border border-slate-800">
                    <strong className="text-emerald-400 block font-semibold mb-0.5">Seashore Sign:</strong>
                    Normal lung sliding on M-mode. Represents stationary chest wall tissues (stratified lines) and sliding lung tissue (granular pattern resembling sand).
                  </div>
                  <div className="rounded-lg bg-slate-950 p-3 border border-slate-800">
                    <strong className="text-red-400 block font-semibold mb-0.5">Barcode / Stratosphere Sign:</strong>
                    Absence of lung sliding on M-mode. Indicates there is no sliding between parietal and visceral pleura, pathognomonic of <strong className="text-white">Pneumothorax</strong>.
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center rounded-xl bg-slate-950 border border-slate-850 p-6 text-center">
                <div className="space-y-2">
                  <div className="h-12 w-12 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto text-lg font-bold">U</div>
                  <h4 className="text-xs font-bold text-white">Ultrasound Pleural Effusion Checklist</h4>
                  <p className="text-[11px] text-slate-400 max-w-xs">
                    Look for the 'quad sign' inside the intercostal window. Pleural fluid appears completely anechoic (black) and boundaries are defined by parietal/visceral pleura and diaphragm.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Laboratory Academy */}
      {activeTab === "lab" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FlaskConical className="h-5 w-5 text-emerald-400" />
              Laboratory Academy: Sputum Analysis & Molecular Profiling
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Correct lab result profiling is the cornerstone of evidence-based TB program management. View official WHO diagnostic criteria guidelines below.
            </p>

            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  <tr>
                    <th className="p-3">Laboratory Investigation</th>
                    <th className="p-3">Analysis Type</th>
                    <th className="p-3">Standard Turnaround</th>
                    <th className="p-3">Clinical Application</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900/50">
                  {labGuides.map((guide, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/80">
                      <td className="p-3 font-semibold text-white">{guide.test}</td>
                      <td className="p-3 text-slate-300">{guide.method}</td>
                      <td className="p-3 text-blue-400 font-mono font-medium">{guide.timeframe}</td>
                      <td className="p-3 text-slate-400 max-w-xs leading-normal">{guide.interpretation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Quick lab profiling tool */}
            <div className="rounded-xl bg-slate-950 p-4 border border-slate-850 space-y-3">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Microbiology Interpretation Trainer
              </h4>
              <p className="text-xs text-slate-300">
                To simulate lab technologist workflows, choose a positive result to view the direct clinical guidelines output:
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => alert("WHO Guideline: Initiate Standard DS-TB Regimen (2HRZE / 4HR) immediately. Log contact tracing.")}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 hover:border-blue-600 hover:text-white"
                >
                  GeneXpert: MTB Detected, Rif Resistance Not Detected
                </button>
                <button
                  onClick={() => alert("WHO Guideline: Refer immediately to MDR-TB panel. Request LPA (Line Probe Assay) for 2nd line drugs. Place in isolation.")}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 hover:border-red-600 hover:text-white"
                >
                  GeneXpert: MTB Detected, Rif Resistance Detected
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
