import { Component, OnInit } from '@angular/core';
import { CellClickedEvent, ColDef } from 'ag-grid-community';
import { IntelEvent, Report, Target } from '../../core/models';
import { DataService } from '../../core/services/data.service';
import { ACTIONS_COLUMN, clickedAction, DEFAULT_COLUMN, formatDate } from '../../shared/grid';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
})
export class ReportsComponent implements OnInit {
  // Table columns.
  readonly defaultColumn = DEFAULT_COLUMN;
  readonly columns: ColDef[] = [
    { field: 'title', headerName: 'Title', cellClass: 'grid-link', flex: 2 },
    { field: 'targetName', headerName: 'Target' },
    { field: 'status', headerName: 'Status' },
    { field: 'date', headerName: 'Date', valueFormatter: formatDate, filter: false },
    ACTIONS_COLUMN,
  ];

  targets: Target[] = [];
  events: IntelEvent[] = [];
  reports: Report[] = [];
  search = '';
  form: Report | null = null; // the report being written
  selected: Report | null = null; // the report being read

  constructor(private data: DataService, private toast: ToastService) {}

  // Runs when the page opens.
  ngOnInit() {
    this.data.getTargets().subscribe((targets) => (this.targets = targets));
    this.data.getEvents().subscribe((events) => (this.events = events));
    this.load();
  }

  // Handles clicks on the table.
  onCellClicked(event: CellClickedEvent<Report>) {
    const action = clickedAction(event);
    if (action === 'edit') {
      this.edit(event.data!);
    } else if (action === 'delete') {
      this.remove(event.data!);
    } else if (event.colDef.field === 'title') {
      this.view(event.data!);
    }
  }

  // Opens an empty form.
  add() {
    this.selected = null;
    this.form = {
      id: 0,
      title: '',
      targetName: 'All targets',
      status: 'Draft',
      date: new Date().toISOString(),
      summary: '',
      findings: '',
      recommendation: '',
    };
  }

  // Opens the form with a copy of the report.
  edit(report: Report) {
    this.selected = null;
    this.form = { ...report };
  }

  // Opens a report for reading.
  view(report: Report) {
    this.form = null;
    this.selected = report;
  }

  // Writes a first draft of the summary from the data.
  fillSummary() {
    if (!this.form) {
      return;
    }
    const target = this.targets.find((s) => s.name === this.form!.targetName);
    this.form.summary = target ? this.summaryOfOne(target) : this.summaryOfAll();
  }

  // Saves the form.
  save() {
    const title = this.form?.title.trim();
    if (!this.form || !title) {
      return;
    }
    this.data.saveReport({ ...this.form, title }).subscribe(() => this.done('Report saved'));
    this.form = null;
  }

  // Deletes a report after asking.
  remove(report: Report) {
    if (!confirm(`Delete the report "${report.title}"?`)) {
      return;
    }
    this.form = null;
    this.selected = null;
    this.data.deleteReport(report.id).subscribe(() => this.done('Report deleted'));
  }

  // Opens the print window, where you can also save as PDF.
  print() {
    window.print();
  }

  // Summary of one target.
  private summaryOfOne(target: Target) {
    const count = this.events.filter((e) => e.targetId === target.id).length;
    return (
      `${target.name} (${target.organisation}) is based in ${target.city}. ` +
      `Status: ${target.status}. Risk: ${target.risk}. Events recorded: ${count}.`
    );
  }

  // Summary of everyone.
  private summaryOfAll() {
    const high = this.targets.filter((s) => s.risk === 'High').length;
    return `${this.targets.length} targets are on file, ${high} of them high risk. Events recorded: ${this.events.length}.`;
  }

  // Shows a message and reloads the table.
  private done(message: string) {
    this.toast.show(message);
    this.load();
  }

  // Gets the reports, newest first.
  private load() {
    this.data.getReports().subscribe((reports) => (this.reports = reports.reverse()));
  }
}
