import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CellClickedEvent, ColDef } from 'ag-grid-community';
import { IntelEvent, Target } from '../../core/models';
import { DataService } from '../../core/services/data.service';
import { CITIES, EVENT_TYPES } from '../../core/services/mock-data';
import { ACTIONS_COLUMN, clickedAction, DEFAULT_COLUMN, RISK_COLUMN } from '../../shared/grid';
import { pointNear } from '../../shared/map';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-targets',
  templateUrl: './targets.component.html',
})
export class TargetsComponent implements OnInit {
  // Choices for the drop-down lists.
  readonly cities = CITIES.map((c) => c.name);
  readonly organisations = ['North Group', 'River Group', 'Harbour Group'];
  readonly statuses = ['Active', 'Released', 'Missing', 'Inactive'];
  readonly risks = ['Low', 'Medium', 'High'];
  readonly eventTypes = EVENT_TYPES;
  readonly today = new Date().toLocaleDateString('en-CA'); // yyyy-mm-dd

  // Table columns.
  readonly defaultColumn = DEFAULT_COLUMN;
  readonly columns: ColDef[] = [
    { field: 'name', headerName: 'Name', cellClass: 'grid-link' },
    { field: 'organisation', headerName: 'Organisation' },
    { field: 'city', headerName: 'Home city' },
    { field: 'status', headerName: 'Status' },
    RISK_COLUMN,
    ACTIONS_COLUMN,
  ];

  targets: Target[] = []; // everyone
  rows: Target[] = []; // those shown in the table
  events: IntelEvent[] = [];
  search = '';
  riskFilter = 'All';

  form: Target | null = null; // the target being added or edited
  selected: Target | null = null; // the target whose profile is open
  selectedEvents: IntelEvent[] = []; // that target's events, newest first
  newEvent = { type: 'Seen', city: 'London', date: this.today };

  constructor(private data: DataService, private toast: ToastService, private route: ActivatedRoute) {}

  // Runs when the page opens.
  ngOnInit() {
    // The "High risk" card on the Dashboard opens this page already filtered.
    this.riskFilter = this.route.snapshot.queryParamMap.get('risk') ?? 'All';
    this.load();
  }

  // First letters of the name, for the round badge.
  get initials() {
    const words = this.selected?.name.split(' ') ?? [];
    return words.slice(0, 2).map((word) => word[0]).join('');
  }

  // Shows only the chosen risk level.
  applyRiskFilter() {
    this.rows = this.targets.filter((s) => this.riskFilter === 'All' || s.risk === this.riskFilter);
  }

  // Handles clicks on the table.
  onCellClicked(event: CellClickedEvent<Target>) {
    const action = clickedAction(event);
    if (action === 'edit') {
      this.edit(event.data!);
    } else if (action === 'delete') {
      this.remove(event.data!);
    } else if (event.colDef.field === 'name') {
      this.view(event.data!);
    }
  }

  // Opens an empty form.
  add() {
    this.close();
    this.form = { id: 0, name: '', organisation: 'North Group', city: 'London', status: 'Active', risk: 'Low' };
  }

  // Opens the form with a copy of the target.
  edit(target: Target) {
    this.close();
    this.form = { ...target };
    this.scrollToTop();
  }

  // Opens the target's profile.
  view(target: Target) {
    this.form = null;
    this.selected = target;
    this.newEvent = { type: 'Seen', city: target.city, date: this.today };
    this.showSelectedEvents();
    this.scrollToTop();
  }

  // Closes the profile.
  close() {
    this.selected = null;
  }

  // Saves the form.
  save() {
    const name = this.form?.name.trim();
    if (!this.form || !name) {
      return;
    }
    this.data.saveTarget({ ...this.form, name }).subscribe(() => this.done('Target saved'));
    this.form = null;
  }

  // Deletes a target after asking.
  remove(target: Target) {
    if (!confirm(`Delete ${target.name}?`)) {
      return;
    }
    this.form = null;
    this.close();
    this.data.deleteTarget(target.id).subscribe(() => this.done('Target deleted'));
  }

  // Adds an event to the open profile.
  addEvent() {
    const event = {
      id: 0,
      targetId: this.selected!.id,
      type: this.newEvent.type,
      date: this.newEvent.date,
      ...pointNear(this.newEvent.city, 2),
    };
    this.data.addEvent(event).subscribe(() => this.done('Event added'));
  }

  // Deletes an event after asking.
  removeEvent(event: IntelEvent) {
    if (confirm(`Delete the event "${event.type}"?`)) {
      this.data.deleteEvent(event.id).subscribe(() => this.done('Event deleted'));
    }
  }

  // Shows a message and reloads the data.
  private done(message: string) {
    this.toast.show(message);
    this.load();
  }

  // Gets the latest data.
  private load() {
    this.data.getTargets().subscribe((targets) => {
      this.targets = targets;
      this.applyRiskFilter();
    });
    this.data.getEvents().subscribe((events) => {
      this.events = events;
      this.showSelectedEvents();
    });
  }

  // Picks the events of the open profile.
  private showSelectedEvents() {
    this.selectedEvents = this.events
      .filter((e) => e.targetId === this.selected?.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  private scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
