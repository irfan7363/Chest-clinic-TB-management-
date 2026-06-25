export type UserRole =
  | "Super Admin"
  | "Country Admin"
  | "District TB Coordinator"
  | "Medical Officer"
  | "Chest Physician"
  | "Radiologist"
  | "Laboratory Technologist"
  | "Nurse"
  | "Dispenser"
  | "DOTS Facilitator"
  | "Researcher"
  | "Medical Student"
  | "Guest";

export type Language =
  | "English"
  | "Urdu"
  | "Arabic"
  | "Punjabi"
  | "Pashto"
  | "Sindhi"
  | "Balochi"
  | "Saraiki"
  | "Kashmiri"
  | "Hindko";

export interface Patient {
  id: string;
  registrationNumber: string;
  name: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  contactNumber: string;
  district: string;
  address: string;
  status: "Registered" | "Under Treatment" | "Completed" | "Cured" | "LTFU" | "Failed" | "Died";
  treatmentPhase: "Intensive" | "Continuation" | "Not Started";
  regimen: string;
  registeredAt: string;
  contactsScreened: number;
  contactsPositive: number;
}

export interface LabResult {
  id: string;
  patientId: string;
  patientName: string;
  testType: "GeneXpert" | "AFB" | "Culture" | "LPA" | "DST" | "CBC" | "ESR" | "CRP" | "ADA" | "Pleural Fluid Analysis" | "HIV Testing" | "Diabetes Screening";
  sampleType: "Sputum" | "Pleural Fluid" | "Blood" | "CSF" | "Other";
  resultDate: string;
  testedBy: string;
  status: "Pending" | "Completed";
  findings: string;
  resistanceProfile?: string; // e.g. Rifampicin Resistant, Sensitive, etc.
}

export interface TreatmentCard {
  id: string;
  patientId: string;
  startDate: string;
  regimenType: "DS-TB" | "DR-TB";
  drugsPrescribed: string[];
  durationMonths: number;
  monthsCompleted: number;
  dotsFacilitatorName: string;
  adherenceRate: number; // Percentage
}

export interface DrugDispensation {
  id: string;
  patientId: string;
  patientName: string;
  drugNames: string[];
  quantity: number;
  dispensedDate: string;
  dispensedBy: string;
  nextRefillDate: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userEmail: string;
  role: UserRole;
  action: string;
  timestamp: string;
  details: string;
}

export interface Alert {
  id: string;
  patientId?: string;
  patientName?: string;
  type: "Medicine Refill Reminder" | "2 Month AFB" | "5 Month AFB" | "6 Month AFB" | "Missed Follow-up" | "GeneXpert Pending" | "Treatment Completion" | "Contact Screening Reminder";
  message: string;
  date: string;
  status: "Active" | "Resolved";
}

export interface ClinicalCase {
  id: string;
  title: string;
  age: number;
  gender: string;
  presentation: string;
  symptoms: string[];
  findingsCXR?: string;
  findingsHRCT?: string;
  findingsLabs?: string;
  questions: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
  pearls: string[];
}
