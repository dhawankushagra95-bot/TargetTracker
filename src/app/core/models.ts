// How risky a target is.
export type RiskLevel = 'Low' | 'Medium' | 'High';

// A person on file.
export interface Target {
  id: number;
  name: string;
  organisation: string;
  city: string;
  status: 'Active' | 'Released' | 'Missing' | 'Inactive';
  risk: RiskLevel;
}

// Something a target did, at a place on the map.
export interface IntelEvent {
  id: number;
  targetId: number;
  type: string;
  date: string;
  lat: number;
  lng: number;
}

// An investigation.
export interface CaseFile {
  id: number;
  title: string;
  status: string;
}

// A written report.
export interface Report {
  id: number;
  title: string;
  targetName: string;
  status: 'Draft' | 'Final';
  date: string;
  summary: string;
  findings: string;
  recommendation: string;
}
