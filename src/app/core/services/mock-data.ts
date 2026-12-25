import { CaseFile, IntelEvent, Report, Target } from '../models';

// All of this data is made up.

// People on file.
export const TARGETS: Target[] = [
  { id: 1, name: 'John Carter', organisation: 'North Group', city: 'London', status: 'Active', risk: 'High' },
  { id: 2, name: 'David Miller', organisation: 'River Group', city: 'Paris', status: 'Released', risk: 'Low' },
  { id: 3, name: 'Sarah Wilson', organisation: 'Harbour Group', city: 'Tokyo', status: 'Active', risk: 'Medium' },
  { id: 4, name: 'Michael Brown', organisation: 'North Group', city: 'New York', status: 'Missing', risk: 'High' },
  { id: 5, name: 'Emma Davis', organisation: 'River Group', city: 'Berlin', status: 'Inactive', risk: 'Low' },
];

// What they did, where and when.
export const EVENTS: IntelEvent[] = [
  { id: 1, targetId: 1, type: 'Seen', date: '2026-08-05', lat: 51.51, lng: -0.13 },
  { id: 2, targetId: 2, type: 'Missed meeting', date: '2026-09-12', lat: 48.86, lng: 2.35 },
  { id: 3, targetId: 3, type: 'Travel', date: '2026-10-08', lat: 35.68, lng: 139.69 },
  { id: 4, targetId: 4, type: 'Phone call', date: '2026-11-15', lat: 40.71, lng: -74.01 },
  { id: 5, targetId: 1, type: 'Payment', date: '2026-12-18', lat: 40.42, lng: -3.7 },
];

// Investigations.
export const CASES: CaseFile[] = [
  { id: 1, title: 'Madrid payment', status: 'Open' },
  { id: 2, title: 'New York phone call', status: 'Open' },
  { id: 3, title: 'Paris missed meeting', status: 'Closed' },
];

// Sample reports.
export const REPORTS: Report[] = [
  {
    id: 1,
    title: 'John Carter review',
    targetName: 'John Carter',
    status: 'Final',
    date: '2026-12-20',
    summary: 'John Carter (North Group) is based in London. Status: Active. Risk: High.',
    findings: 'Seen in London in August. A payment was recorded in Madrid in December.',
    recommendation: 'Keep the risk level High and check again next month.',
  },
  {
    id: 2,
    title: 'Michael Brown missing',
    targetName: 'Michael Brown',
    status: 'Draft',
    date: '2026-11-25',
    summary: 'Michael Brown (North Group) is based in New York. Status: Missing. Risk: High.',
    findings: 'A phone call was recorded in New York in November.',
    recommendation: 'Find the current address.',
  },
  {
    id: 3,
    title: 'Monthly summary',
    targetName: 'All targets',
    status: 'Final',
    date: '2026-12-22',
    summary: '5 targets are on file, 2 of them high risk. Events recorded: 5.',
    findings: 'John Carter has two events since August. Emma Davis has none.',
    recommendation: 'Review the high risk targets first.',
  },
];

// Cities that targets can live in.
export const CITIES: { name: string; lat: number; lng: number }[] = [
  { name: 'London', lat: 51.51, lng: -0.13 },
  { name: 'Paris', lat: 48.86, lng: 2.35 },
  { name: 'Berlin', lat: 52.52, lng: 13.41 },
  { name: 'Madrid', lat: 40.42, lng: -3.7 },
  { name: 'Rome', lat: 41.9, lng: 12.5 },
  { name: 'Dubai', lat: 25.2, lng: 55.27 },
  { name: 'Delhi', lat: 28.61, lng: 77.21 },
  { name: 'Singapore', lat: 1.35, lng: 103.82 },
  { name: 'Tokyo', lat: 35.68, lng: 139.69 },
  { name: 'Sydney', lat: -33.87, lng: 151.21 },
  { name: 'New York', lat: 40.71, lng: -74.01 },
  { name: 'Toronto', lat: 43.65, lng: -79.38 },
];

// Kinds of event.
export const EVENT_TYPES = ['Seen', 'Travel', 'Phone call', 'Payment', 'Missed meeting'];
