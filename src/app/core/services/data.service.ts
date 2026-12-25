import { Injectable } from '@angular/core';
import { delay, of } from 'rxjs';
import { IntelEvent, Report, Target } from '../models';
import { CASES, EVENTS, REPORTS, TARGETS } from './mock-data';

// A pretend API: starts with mock-data.ts and saves your changes in the browser.
@Injectable({ providedIn: 'root' })
export class DataService {
  // Saved data if there is any, otherwise the mock data.
  private targets: Target[] = this.load('targets', TARGETS);
  private events: IntelEvent[] = this.load('events', EVENTS);
  private reports: Report[] = this.load('reports', REPORTS);

  // ----- Read -----

  // All targets.
  getTargets() {
    return this.respond([...this.targets]);
  }

  // All events, except those of deleted targets.
  getEvents() {
    const targetIds = this.targets.map((s) => s.id);
    return this.respond(this.events.filter((e) => targetIds.includes(e.targetId)));
  }

  // All cases.
  getCases() {
    return this.respond(CASES);
  }

  // All reports.
  getReports() {
    return this.respond([...this.reports]);
  }

  // ----- Targets -----

  // Adds a new target (id 0) or updates an existing one.
  saveTarget(target: Target) {
    if (target.id === 0) {
      // Never reuse the id of a deleted target that still has events.
      const id = this.nextId([...this.targets.map((s) => s.id), ...this.events.map((e) => e.targetId)]);
      this.targets = [...this.targets, { ...target, id }];
    } else {
      this.targets = this.targets.map((s) => (s.id === target.id ? target : s));
    }
    return this.save('targets', this.targets);
  }

  // Removes a target.
  deleteTarget(id: number) {
    this.targets = this.targets.filter((s) => s.id !== id);
    return this.save('targets', this.targets);
  }

  // ----- Events -----

  // Adds a new event.
  addEvent(event: IntelEvent) {
    const id = this.nextId(this.events.map((e) => e.id));
    this.events = [...this.events, { ...event, id }];
    return this.save('events', this.events);
  }

  // Removes an event.
  deleteEvent(id: number) {
    this.events = this.events.filter((e) => e.id !== id);
    return this.save('events', this.events);
  }

  // ----- Reports -----

  // Adds a new report (id 0) or updates an existing one.
  saveReport(report: Report) {
    if (report.id === 0) {
      const id = this.nextId(this.reports.map((r) => r.id));
      this.reports = [...this.reports, { ...report, id }];
    } else {
      this.reports = this.reports.map((r) => (r.id === report.id ? report : r));
    }
    return this.save('reports', this.reports);
  }

  // Removes a report.
  deleteReport(id: number) {
    this.reports = this.reports.filter((r) => r.id !== id);
    return this.save('reports', this.reports);
  }

  // ----- Helpers -----

  // Returns data after a short wait, like a real server.
  private respond<T>(data: T) {
    return of(data).pipe(delay(200));
  }

  // The next free id number.
  private nextId(ids: number[]) {
    return Math.max(0, ...ids) + 1;
  }

  // Reads saved data from the browser.
  private load<T>(key: string, fallback: T): T {
    try {
      const saved = localStorage.getItem('tt2-' + key);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  }

  // Writes data to the browser.
  private save(key: string, data: unknown) {
    localStorage.setItem('tt2-' + key, JSON.stringify(data));
    return this.respond(true);
  }
}
