import React from "react";
import { Language } from "../types";
import { translations } from "../translations";
import {
  Home,
  BookOpen,
  Activity,
  Image,
  Layers,
  Radio,
  FlaskConical,
  Cpu,
  FolderHeart,
  ClipboardList,
  Search,
  Library,
  LayoutDashboard,
  TrendingUp,
  Download,
  Phone,
  LogOut,
} from "lucide-react";

interface SidebarProps {
  currentModule: string;
  onModuleSelect: (module: string) => void;
  currentLanguage: Language;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentModule,
  onModuleSelect,
  currentLanguage,
}) => {
  const t = translations[currentLanguage];

  // List of all 16 modules
  const menuItems = [
    { name: "Home", label: t.home, icon: Home },
    { name: "Learning Academy", label: t.learningAcademy, icon: BookOpen },
    { name: "Tuberculosis Academy", label: t.tbAcademy, icon: Activity },
    { name: "Chest X-ray Academy", label: t.cxrAcademy, icon: Image },
    { name: "HRCT Academy", label: t.hrctAcademy, icon: Layers },
    { name: "Lung Ultrasound Academy", label: t.ultrasoundAcademy, icon: Radio },
    { name: "Laboratory Academy", label: t.laboratoryAcademy, icon: FlaskConical },
    { name: "Clinical Decision Support", label: t.clinicalDecision, icon: Cpu },
    { name: "Clinical Case Library", label: t.caseLibrary, icon: FolderHeart },
    { name: "TB Program Management", label: t.tbProgram, icon: ClipboardList },
    { name: "Research Center", label: t.researchCenter, icon: Search },
    { name: "Digital Library", label: t.digitalLibrary, icon: Library },
    { name: "Admin Dashboard", label: t.adminDashboard, icon: LayoutDashboard },
    { name: "Analytics", label: t.analytics, icon: TrendingUp },
    { name: "Downloads", label: t.downloads, icon: Download },
    { name: "Contact", label: t.contact, icon: Phone },
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900/40 p-4" id="app-sidebar">
      <div className="mb-4 flex items-center px-2">
        <span className="text-[10px] font-bold tracking-widest text-slate-500 uppercase">
          Ecosystem Modules
        </span>
      </div>

      <nav className="space-y-1 overflow-y-auto max-h-[calc(100vh-180px)] pr-1 scrollbar-thin">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentModule === item.name;

          return (
            <button
              key={item.name}
              onClick={() => onModuleSelect(item.name)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-xs font-medium transition-all ${
                isActive
                  ? "bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 font-semibold"
                  : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
              }`}
              id={`sidebar-item-${item.name.toLowerCase().replace(/\s+/g, "-")}`}
            >
              <IconComponent className={`h-4.5 w-4.5 ${isActive ? "text-blue-500" : "text-slate-500"}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Static Support Badge */}
      <div className="mt-8 rounded-xl border border-blue-900/30 bg-blue-950/20 p-3 text-center">
        <p className="text-[10px] font-semibold tracking-wide text-blue-400 uppercase">
          Clinical Guidance Only
        </p>
        <p className="mt-1 text-[9px] text-slate-500">
          Not a treatment prescriber. Ver v1.0.
        </p>
      </div>
    </aside>
  );
};
