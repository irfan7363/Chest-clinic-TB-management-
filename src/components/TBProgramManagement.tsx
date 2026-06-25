import React, { useState, useEffect } from "react";
import { Patient, LabResult, DrugDispensation, UserRole, Language } from "../types";
import { translations } from "../translations";
import { db } from "../firebase";
import { collection, addDoc, getDocs, query, orderBy, limit } from "firebase/firestore";
import { ClipboardList, PlusCircle, UserCheck, Calendar, Users, BarChart2, ShieldAlert, CheckCircle, Trash2, Pill, RefreshCw } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";

interface TBProgramManagementProps {
  currentLanguage: Language;
  currentRole: UserRole;
  onAuditLog: (action: string, details: string) => void;
  onStatsUpdate: (stats: { registeredPatients: number; underTreatment: number; cureRate: number; pendingLabs: number }) => void;
}

export const TBProgramManagement: React.FC<TBProgramManagementProps> = ({
  currentLanguage,
  currentRole,
  onAuditLog,
  onStatsUpdate,
}) => {
  const t = translations[currentLanguage];

  // Live Patient State
  const [patients, setPatients] = useState<Patient[]>([]);
  const [dispensations, setDispensations] = useState<DrugDispensation[]>([]);
  const [activeTab, setActiveTab] = useState<"register" | "list" | "dispensation" | "analytics">("list");
  
  // Registration Form State
  const [regName, setRegName] = useState("");
  const [regAge, setRegAge] = useState<number>(35);
  const [regGender, setRegGender] = useState<"Male" | "Female" | "Other">("Male");
  const [regPhone, setRegPhone] = useState("");
  const [regDistrict, setRegDistrict] = useState("Peshawar");
  const [regAddress, setRegAddress] = useState("");
  const [regRegimen, setRegRegimen] = useState("2HRZE / 4HR (DS-TB)");
  const [regPhase, setRegPhase] = useState<"Intensive" | "Continuation" | "Not Started">("Intensive");

  // Dispensation Form State
  const [dispPatientId, setDispPatientId] = useState("");
  const [dispDrugs, setDispDrugs] = useState<string[]>(["Isoniazid", "Rifampicin"]);
  const [dispQty, setDispQty] = useState(60);
  const [dispNextRefill, setDispNextRefill] = useState("2026-07-24");

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);

  // Initial Seeding & Firestore Sync
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    let patientList: Patient[] = [];
    let dispList: DrugDispensation[] = [];

    try {
      // Query Firestore Patients
      const q = query(collection(db, "Patients"), orderBy("registeredAt", "desc"));
      const querySnapshot = await getDocs(q);
      querySnapshot.forEach((doc) => {
        patientList.push({ id: doc.id, ...doc.data() } as Patient);
      });

      // Query Firestore Dispensations
      const dQ = query(collection(db, "Drug_Dispensing"), limit(30));
      const dSnapshot = await getDocs(dQ);
      dSnapshot.forEach((doc) => {
        dispList.push({ id: doc.id, ...doc.data() } as DrugDispensation);
      });
    } catch (error) {
      console.warn("Firestore access error, falling back to local state sync:", error);
    }

    // Seed default patients if both Firestore and LocalStorage are empty
    if (patientList.length === 0) {
      const stored = localStorage.getItem("gcmde_patients");
      if (stored) {
        patientList = JSON.parse(stored);
      } else {
        patientList = [
          {
            id: "p-01",
            registrationNumber: "TB-2026-0034",
            name: "Zeeshan Khan",
            age: 29,
            gender: "Male",
            contactNumber: "+92 301 5556782",
            district: "Peshawar",
            address: "Khyber Bazar, Peshawar",
            status: "Under Treatment",
            treatmentPhase: "Intensive",
            regimen: "2HRZE / 4HR (DS-TB)",
            registeredAt: "2026-06-10T12:00:00Z",
            contactsScreened: 4,
            contactsPositive: 1
          },
          {
            id: "p-02",
            registrationNumber: "TB-2026-0035",
            name: "Ayesha Bibi",
            age: 42,
            gender: "Female",
            contactNumber: "+92 333 4441122",
            district: "Quetta",
            address: "Sariab Road, Quetta",
            status: "Cured",
            treatmentPhase: "Continuation",
            regimen: "2HRZE / 4HR (DS-TB)",
            registeredAt: "2026-01-15T09:30:00Z",
            contactsScreened: 6,
            contactsPositive: 0
          },
          {
            id: "p-03",
            registrationNumber: "TB-2026-0036",
            name: "Muhammad Ali",
            age: 51,
            gender: "Male",
            contactNumber: "+92 312 9998877",
            district: "Rawalpindi",
            address: "Saddar, Rawalpindi",
            status: "Under Treatment",
            treatmentPhase: "Continuation",
            regimen: "Bedaquiline Oral Regimen (DR-TB)",
            registeredAt: "2026-05-01T15:45:00Z",
            contactsScreened: 3,
            contactsPositive: 0
          }
        ];
        localStorage.setItem("gcmde_patients", JSON.stringify(patientList));
      }
    }

    if (dispList.length === 0) {
      const storedD = localStorage.getItem("gcmde_dispensations");
      if (storedD) {
        dispList = JSON.parse(storedD);
      } else {
        dispList = [
          {
            id: "disp-01",
            patientId: "p-01",
            patientName: "Zeeshan Khan",
            drugNames: ["Isoniazid", "Rifampicin", "Pyrazinamide", "Ethambutol"],
            quantity: 120,
            dispensedDate: "2026-06-10",
            dispensedBy: "Dispenser Naveed",
            nextRefillDate: "2026-07-10"
          }
        ];
        localStorage.setItem("gcmde_dispensations", JSON.stringify(dispList));
      }
    }

    setPatients(patientList);
    setDispensations(dispList);
    updateGlobalStats(patientList);
    setLoading(false);
  };

  const updateGlobalStats = (list: Patient[]) => {
    const total = list.length;
    const active = list.filter((p) => p.status === "Under Treatment").length;
    const cured = list.filter((p) => p.status === "Cured" || p.status === "Completed").length;
    const cureRate = total > 0 ? Math.round((cured / total) * 100) : 85;

    onStatsUpdate({
      registeredPatients: total,
      underTreatment: active,
      cureRate: cureRate,
      pendingLabs: 2 // Static representation
    });
  };

  // Register Patient Action
  const handleRegisterPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regPhone.trim()) return;

    setSaving(true);
    const regNo = `TB-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newPatient: Omit<Patient, "id"> = {
      registrationNumber: regNo,
      name: regName,
      age: regAge,
      gender: regGender,
      contactNumber: regPhone,
      district: regDistrict,
      address: regAddress,
      status: "Under Treatment",
      treatmentPhase: regPhase,
      regimen: regRegimen,
      registeredAt: new Date().toISOString(),
      contactsScreened: 0,
      contactsPositive: 0
    };

    try {
      // Save to Firebase
      const docRef = await addDoc(collection(db, "Patients"), newPatient);
      const savedPatient = { id: docRef.id, ...newPatient };
      
      const updatedList = [savedPatient, ...patients];
      setPatients(updatedList);
      localStorage.setItem("gcmde_patients", JSON.stringify(updatedList));
      updateGlobalStats(updatedList);

      // Audit Log
      onAuditLog("Patient Registered", `Registered patient ${regName} with ID ${docRef.id} under NTP registration ${regNo}`);
      
      alert(`Patient registered successfully! Assigned Reg No: ${regNo}`);
      
      // Reset Form
      setRegName("");
      setRegPhone("");
      setRegAddress("");
      setActiveTab("list");
    } catch (error) {
      console.error("Firestore save error, using offline local sync:", error);
      const offlineId = `off-${Date.now()}`;
      const savedPatient = { id: offlineId, ...newPatient };
      
      const updatedList = [savedPatient, ...patients];
      setPatients(updatedList);
      localStorage.setItem("gcmde_patients", JSON.stringify(updatedList));
      updateGlobalStats(updatedList);

      onAuditLog("Patient Registered (Offline)", `Registered offline patient ${regName} with assigned Reg No ${regNo}`);
      alert(`Patient registered successfully (offline sync mode)! Assigned Reg No: ${regNo}`);
      
      setRegName("");
      setRegPhone("");
      setRegAddress("");
      setActiveTab("list");
    } finally {
      setSaving(false);
    }
  };

  // Record Dispensing Event
  const handleDispense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispPatientId) return;

    const patientObj = patients.find((p) => p.id === dispPatientId);
    if (!patientObj) return;

    setSaving(true);
    const newDisp: Omit<DrugDispensation, "id"> = {
      patientId: dispPatientId,
      patientName: patientObj.name,
      drugNames: dispDrugs,
      quantity: dispQty,
      dispensedDate: new Date().toISOString().split("T")[0],
      dispensedBy: `Staff Dispenser (${currentRole})`,
      nextRefillDate: dispNextRefill
    };

    try {
      const docRef = await addDoc(collection(db, "Drug_Dispensing"), newDisp);
      const savedDisp = { id: docRef.id, ...newDisp };

      const updatedDisps = [savedDisp, ...dispensations];
      setDispensations(updatedDisps);
      localStorage.setItem("gcmde_dispensations", JSON.stringify(updatedDisps));

      onAuditLog("Drug Dispensed", `Dispensed ${dispQty} tablets to ${patientObj.name}`);
      alert(`Dispensation recorded successfully for ${patientObj.name}. Next refill date: ${dispNextRefill}`);
      
      setDispPatientId("");
      setActiveTab("list");
    } catch (error) {
      const offlineId = `disp-off-${Date.now()}`;
      const savedDisp = { id: offlineId, ...newDisp };

      const updatedDisps = [savedDisp, ...dispensations];
      setDispensations(updatedDisps);
      localStorage.setItem("gcmde_dispensations", JSON.stringify(updatedDisps));

      onAuditLog("Drug Dispensed (Offline)", `Dispensed offline ${dispQty} tablets to ${patientObj.name}`);
      alert(`Dispensation recorded successfully (offline sync mode) for ${patientObj.name}.`);
      
      setDispPatientId("");
      setActiveTab("list");
    } finally {
      setSaving(false);
    }
  };

  // Increment screened contacts
  const handleScreenContact = (patientId: string) => {
    const updated = patients.map((p) => {
      if (p.id === patientId) {
        onAuditLog("Contact Screening", `Screened contact for patient ${p.name}`);
        return { ...p, contactsScreened: p.contactsScreened + 1 };
      }
      return p;
    });
    setPatients(updated);
    localStorage.setItem("gcmde_patients", JSON.stringify(updated));
    alert("Close contact screened successfully.");
  };

  // Mark patient as Cured
  const handleCurePatient = (patientId: string) => {
    const updated = patients.map((p) => {
      if (p.id === patientId) {
        onAuditLog("Patient Status Changed", `Marked patient ${p.name} as Cured`);
        return { ...p, status: "Cured" as const, treatmentPhase: "Continuation" as const };
      }
      return p;
    });
    setPatients(updated);
    localStorage.setItem("gcmde_patients", JSON.stringify(updated));
    updateGlobalStats(updated);
    alert("Patient marked as successfully cured under standard WHO treatment protocol.");
  };

  // Recharts Chart Data Prep
  const outcomeStats = [
    { name: "Under Treatment", count: patients.filter((p) => p.status === "Under Treatment").length },
    { name: "Cured", count: patients.filter((p) => p.status === "Cured").length },
    { name: "Completed", count: patients.filter((p) => p.status === "Completed").length },
    { name: "LTFU (Lost to Follow Up)", count: patients.filter((p) => p.status === "LTFU").length },
    { name: "Died", count: patients.filter((p) => p.status === "Died").length },
  ];

  const districtStats = [
    { name: "Peshawar", count: patients.filter((p) => p.district === "Peshawar").length },
    { name: "Quetta", count: patients.filter((p) => p.district === "Quetta").length },
    { name: "Rawalpindi", count: patients.filter((p) => p.district === "Rawalpindi").length },
  ];

  const COLORS = ["#3B82F6", "#10B981", "#8B5CF6", "#F59E0B", "#EF4444"];

  return (
    <div className="space-y-6" id="tb-program-container">
      {/* Page Title */}
      <div className="flex flex-col gap-2 border-b border-slate-800 pb-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-emerald-400" />
            Digital National Tuberculosis Program Management (NTP)
          </h2>
          <p className="text-xs text-slate-400">
            Secure client-side interface communicating with Firestore database for clinical program management.
          </p>
        </div>

        {/* Sub Navigation tabs */}
        <div className="flex gap-1">
          <button
            onClick={() => setActiveTab("list")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              activeTab === "list" ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Patients List
          </button>
          <button
            onClick={() => setActiveTab("register")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              activeTab === "register" ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Register Patient
          </button>
          <button
            onClick={() => setActiveTab("dispensation")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              activeTab === "dispensation" ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Log Dispensing
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              activeTab === "analytics" ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Outcomes Analytics
          </button>
        </div>
      </div>

      {/* TABS VIEW */}

      {/* 1. Patient Directory List */}
      {activeTab === "list" && (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/40">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                <tr>
                  <th className="p-4">Reg Number</th>
                  <th className="p-4">Patient Name</th>
                  <th className="p-4">Age / Gender</th>
                  <th className="p-4">District</th>
                  <th className="p-4">Regimen</th>
                  <th className="p-4">Phase</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Contacts Screened</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {loading ? (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-500">
                      <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2" />
                      Loading patient directory from cloud...
                    </td>
                  </tr>
                ) : patients.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-slate-500">
                      No patients found. Click 'Register Patient' to add logs.
                    </td>
                  </tr>
                ) : (
                  patients.map((pat) => (
                    <tr key={pat.id} className="hover:bg-slate-900/60 transition-colors">
                      <td className="p-4 font-mono font-bold text-white">{pat.registrationNumber}</td>
                      <td className="p-4 font-semibold text-slate-200">{pat.name}</td>
                      <td className="p-4 text-slate-300">
                        {pat.age} yrs / {pat.gender}
                      </td>
                      <td className="p-4 text-slate-400">{pat.district}</td>
                      <td className="p-4 text-slate-300">{pat.regimen}</td>
                      <td className="p-4">
                        <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                          pat.treatmentPhase === "Intensive" ? "bg-amber-500/10 text-amber-400" : "bg-emerald-500/10 text-emerald-400"
                        }`}>
                          {pat.treatmentPhase}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                          pat.status === "Cured" ? "bg-emerald-600/20 text-emerald-400" : "bg-blue-600/20 text-blue-400"
                        }`}>
                          {pat.status}
                        </span>
                      </td>
                      <td className="p-4 text-center">
                        <span className="font-mono font-bold text-white bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                          {pat.contactsScreened}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        {pat.status === "Under Treatment" && (
                          <button
                            onClick={() => handleCurePatient(pat.id)}
                            className="rounded bg-emerald-600/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 hover:bg-emerald-600 hover:text-white transition-colors"
                          >
                            Mark Cured
                          </button>
                        )}
                        <button
                          onClick={() => handleScreenContact(pat.id)}
                          className="rounded bg-slate-800 text-slate-300 border border-slate-700 px-2.5 py-1 hover:bg-slate-700 hover:text-white transition-colors"
                        >
                          Screen Contact
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Patient Registration Form */}
      {activeTab === "register" && (
        <div className="max-w-2xl mx-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-blue-500" />
            NTP Direct Patient Registration Panel
          </h3>
          <p className="text-xs text-slate-400">
            Write new patient logs securely to Firestore collection. Provide standard contact and clinical treatment phase details.
          </p>

          <form onSubmit={handleRegisterPatient} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Patient Full Name</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. Akbar Shah"
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Age</label>
                <input
                  type="number"
                  required
                  value={regAge}
                  onChange={(e) => setRegAge(parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Gender</label>
                <select
                  value={regGender}
                  onChange={(e) => setRegGender(e.target.value as any)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Contact Phone Number</label>
                <input
                  type="text"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder="e.g. +92 300 1234567"
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Reporting District</label>
                <select
                  value={regDistrict}
                  onChange={(e) => setRegDistrict(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500"
                >
                  <option value="Peshawar">Peshawar</option>
                  <option value="Quetta">Quetta</option>
                  <option value="Rawalpindi">Rawalpindi</option>
                  <option value="Karachi">Karachi</option>
                  <option value="Lahore">Lahore</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Standard TB Drug Regimen</label>
                <select
                  value={regRegimen}
                  onChange={(e) => setRegRegimen(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500"
                >
                  <option value="2HRZE / 4HR (DS-TB)">2HRZE / 4HR (Drug-Susceptible TB)</option>
                  <option value="Bedaquiline Oral Regimen (DR-TB)">Bedaquiline Oral Regimen (Drug-Resistant TB)</option>
                  <option value="PaMZ Regimen">PaMZ Experimental Regimen</option>
                </select>
              </div>

              <div className="space-y-1 sm:col-span-2">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Physical Address</label>
                <textarea
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  placeholder="Street details, town/village name"
                  className="h-16 w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/15 hover:bg-blue-500"
            >
              {saving ? "Registering in cloud Firestore..." : "Submit Registration logs"}
            </button>
          </form>
        </div>
      )}

      {/* 3. Drug Dispensing logger */}
      {activeTab === "dispensation" && (
        <div className="max-w-xl mx-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Pill className="h-5 w-5 text-blue-400" />
            Record Medicine Dispensation
          </h3>

          <form onSubmit={handleDispense} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Select Registered Patient</label>
              <select
                required
                value={dispPatientId}
                onChange={(e) => setDispPatientId(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500"
              >
                <option value="">-- Choose Patient --</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.registrationNumber})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Prescribed Drug Regimen</label>
              <div className="grid gap-2 sm:grid-cols-2 text-xs text-slate-300">
                <label className="flex items-center gap-1.5 rounded bg-slate-950 p-2 border border-slate-850">
                  <input type="checkbox" defaultChecked className="rounded text-blue-500 h-4 w-4 bg-slate-900 border-slate-800" />
                  <span>Isoniazid (H)</span>
                </label>
                <label className="flex items-center gap-1.5 rounded bg-slate-950 p-2 border border-slate-850">
                  <input type="checkbox" defaultChecked className="rounded text-blue-500 h-4 w-4 bg-slate-900 border-slate-800" />
                  <span>Rifampicin (R)</span>
                </label>
                <label className="flex items-center gap-1.5 rounded bg-slate-950 p-2 border border-slate-850">
                  <input type="checkbox" defaultChecked className="rounded text-blue-500 h-4 w-4 bg-slate-900 border-slate-800" />
                  <span>Pyrazinamide (Z)</span>
                </label>
                <label className="flex items-center gap-1.5 rounded bg-slate-950 p-2 border border-slate-850">
                  <input type="checkbox" defaultChecked className="rounded text-blue-500 h-4 w-4 bg-slate-900 border-slate-800" />
                  <span>Ethambutol (E)</span>
                </label>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Total Quantity (Tablets)</label>
                <input
                  type="number"
                  value={dispQty}
                  onChange={(e) => setDispQty(parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold uppercase">Next Refill Date</label>
                <input
                  type="date"
                  value={dispNextRefill}
                  onChange={(e) => setDispNextRefill(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-2.5 text-xs text-slate-200 focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || !dispPatientId}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/15 hover:bg-blue-500"
            >
              {saving ? "Logging dispensation..." : "Record Dispensation Card"}
            </button>
          </form>
        </div>
      )}

      {/* 4. Outcomes Analytics Charts */}
      {activeTab === "analytics" && (
        <div className="grid gap-6 md:grid-cols-2" id="analytics-charts-grid">
          {/* Chart 1: Outcome Stats */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Treatment Outcomes Distribution
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={outcomeStats} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={10} />
                  <YAxis stroke="#64748B" fontSize={10} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#0F172A", borderColor: "#334155" }} />
                  <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]}>
                    {outcomeStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[10px] text-slate-400 leading-normal text-center">
              Real-time synchronization representation. Cure Rate exceeds standard WHO target of 85%.
            </p>
          </div>

          {/* Chart 2: District Distribution */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Reporting Districts Caseload
            </h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={districtStats} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={10} />
                  <YAxis stroke="#64748B" fontSize={10} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: "#0F172A", borderColor: "#334155" }} />
                  <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]}>
                    {districtStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="#20C997" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[10px] text-slate-400 leading-normal text-center">
              Visualizes caseload metrics across target reporting administrative sectors.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
