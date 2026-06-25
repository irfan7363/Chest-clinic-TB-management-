import React, { useState } from "react";
import { UserRole, Language } from "../types";
import { translations } from "../translations";
import { Globe, ShieldAlert, Award, User, Bell, Clock, RefreshCw } from "lucide-react";

interface HeaderProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
  activeAlertCount: number;
  onAlertsToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onRoleChange,
  currentLanguage,
  onLanguageChange,
  activeAlertCount,
  onAlertsToggle,
}) => {
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const t = translations[currentLanguage];

  const rolesList: UserRole[] = [
    "Super Admin",
    "Country Admin",
    "District TB Coordinator",
    "Medical Officer",
    "Chest Physician",
    "Radiologist",
    "Laboratory Technologist",
    "Nurse",
    "Dispenser",
    "DOTS Facilitator",
    "Researcher",
    "Medical Student",
    "Guest",
  ];

  const languagesList: Language[] = [
    "English",
    "Urdu",
    "Arabic",
    "Punjabi",
    "Pashto",
    "Sindhi",
    "Balochi",
    "Saraiki",
    "Kashmiri",
    "Hindko",
  ];

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-6 py-4 backdrop-blur-md" id="app-header">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 font-bold text-white shadow-lg shadow-blue-500/20">
          G
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
            {t.dashboardTitle}
          </h1>
          <p className="hidden text-xs text-slate-400 sm:block">
            {t.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Real-time Clock */}
        <div className="hidden items-center gap-2 rounded-lg bg-slate-800/50 px-3 py-1.5 font-mono text-xs text-slate-400 lg:flex">
          <Clock className="h-3.5 w-3.5 text-blue-400" />
          <span>UTC: 2026-06-24 13:24:17</span>
        </div>

        {/* Language Switcher */}
        <div className="relative">
          <button
            onClick={() => {
              setShowLangDropdown(!showLangDropdown);
              setShowRoleDropdown(false);
            }}
            className="flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700"
            title={t.langSelector}
            id="lang-selector-btn"
          >
            <Globe className="h-4 w-4 text-emerald-400 animate-pulse" />
            <span className="hidden sm:inline">{currentLanguage}</span>
          </button>

          {showLangDropdown && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-800 bg-slate-950 p-1 shadow-2xl ring-1 ring-black/10">
              <div className="px-2 py-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                {t.langSelector}
              </div>
              <div className="max-h-60 overflow-y-auto">
                {languagesList.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      onLanguageChange(lang);
                      setShowLangDropdown(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs transition-colors ${
                      currentLanguage === lang
                        ? "bg-blue-600 text-white font-medium"
                        : "text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Role Switcher */}
        <div className="relative">
          <button
            onClick={() => {
              setShowRoleDropdown(!showRoleDropdown);
              setShowLangDropdown(false);
            }}
            className="flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-700"
            title={t.roleSelector}
            id="role-selector-btn"
          >
            <User className="h-4 w-4 text-blue-400" />
            <span className="hidden md:inline">{currentRole}</span>
          </button>

          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-800 bg-slate-950 p-1 shadow-2xl ring-1 ring-black/10">
              <div className="px-2 py-1.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                {t.selectRole}
              </div>
              <div className="max-h-80 overflow-y-auto">
                {rolesList.map((role) => (
                  <button
                    key={role}
                    onClick={() => {
                      onRoleChange(role);
                      setShowRoleDropdown(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs transition-colors ${
                      currentRole === role
                        ? "bg-emerald-600 text-white font-medium"
                        : "text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <span>{role}</span>
                    <ShieldAlert className={`h-3.5 w-3.5 ${currentRole === role ? "text-white" : "text-slate-500"}`} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Alerts Bell */}
        <button
          onClick={onAlertsToggle}
          className="relative rounded-lg bg-slate-800 p-2 text-slate-300 transition-colors hover:bg-slate-700"
          id="alerts-bell-btn"
        >
          <Bell className="h-4 w-4" />
          {activeAlertCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-slate-900 animate-bounce">
              {activeAlertCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
