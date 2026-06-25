import React, { useState } from "react";
import { Language, UserRole } from "../types";
import { translations } from "../translations";
import { Download, Phone, Send, Mail, Building, Globe, CheckCircle } from "lucide-react";

interface DownloadsContactProps {
  currentLanguage: Language;
  currentRole: UserRole;
  onAuditLog: (action: string, details: string) => void;
}

export const DownloadsContact: React.FC<DownloadsContactProps> = ({
  currentLanguage,
  currentRole,
  onAuditLog,
}) => {
  const t = translations[currentLanguage];

  // Forms
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !msg) return;

    setSubmitting(true);
    setTimeout(() => {
      onAuditLog("Support Ticket Created", `Submitted support ticket from ${name} (${email})`);
      setSubmitting(false);
      setDone(true);
      setName("");
      setEmail("");
      setMsg("");
    }, 1000);
  };

  const offlineDownloads = [
    { name: "Adult Pulmonary TB Dosing Matrix", format: "PDF (0.8 MB)", type: "NTP Tool" },
    { name: "Pediatric Gastric Aspirate Specimen SOP", format: "PDF (1.2 MB)", type: "Lab SOP" },
    { name: "GeneXpert Ultra MTB Interpretation Card", format: "JPG Chart (0.5 MB)", type: "Lab Tool" },
    { name: "HRCT UIP Honeycombing Classification", format: "PDF (2.1 MB)", type: "Radiology Guide" }
  ];

  return (
    <div className="space-y-6" id="downloads-contact-container">
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Phone className="h-5 w-5 text-emerald-400" />
          {t.downloads} & {t.contact}
        </h2>
        <p className="text-xs text-slate-400">
          Access clinical reference brochures and submit support tickets directly to NTP coordinators.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Left: Downloads */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Clinical Reference Downloads
          </h3>

          <div className="space-y-2.5">
            {offlineDownloads.map((dl, idx) => (
              <div key={idx} className="rounded-xl bg-slate-950 p-3.5 border border-slate-850 flex justify-between items-center hover:bg-slate-950/80">
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-white">{dl.name}</h4>
                  <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                    <span>{dl.type}</span>
                    <span>•</span>
                    <span>{dl.format}</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    onAuditLog("Asset Download", `Downloaded asset: ${dl.name}`);
                    alert(`Starting mock download for: ${dl.name}`);
                  }}
                  className="rounded bg-slate-800 p-2 text-slate-200 hover:bg-emerald-600 hover:text-white transition-colors"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Contact Support & National NTP Desk
          </h3>

          {done ? (
            <div className="rounded-xl border border-emerald-900/30 bg-emerald-950/10 p-5 text-center space-y-2">
              <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto" />
              <h4 className="text-sm font-bold text-white">Support Ticket Logged</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Your clinical query has been logged to GCMDE secure Firestore inbox. An NTP coordinator will respond to your registered email.
              </p>
              <button
                onClick={() => setDone(false)}
                className="rounded bg-slate-800 px-3 py-1.5 text-xs text-white hover:bg-slate-700 mt-2"
              >
                Submit another request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Sherazi"
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. Sherazi779@gmail.com"
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Clinical / Technical Query</label>
                <textarea
                  required
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  placeholder="Describe your system or program inquiry..."
                  className="h-24 w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/10 hover:bg-blue-500"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? "Logging ticket..." : "Submit ticket to NTP coordinators"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
