import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { ColDef } from 'ag-grid-community';
import Chart from 'chart.js/auto';
import * as L from 'leaflet';
import { forkJoin } from 'rxjs';
import { CaseFile, IntelEvent, RiskLevel, Target } from '../../core/models';
import { DataService } from '../../core/services/data.service';
import { DEFAULT_COLUMN, formatDate, RISK_COLUMN } from '../../shared/grid';
import { createDot, createMap, RISK_COLORS } from '../../shared/map';

// chart font and colors (ok for both light and dark mode)
Chart.defaults.font.family = 'Inter, "Segoe UI", sans-serif';
Chart.defaults.color = '#8b95a9';
Chart.defaults.borderColor = 'rgba(139, 149, 169, 0.2)';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements AfterViewInit {
  @ViewChild('map') mapBox!: ElementRef<HTMLDivElement>;
  @ViewChild('riskChart') riskCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('monthChart') monthCanvas!: ElementRef<HTMLCanvasElement>;

  // card counts
  totalTargets = 0;
  highRisk = 0;
  openCases = 0;
  totalEvents = 0;

  // map filter
  filters = ['All', 'High', 'Medium', 'Low'];
  selectedRisk = 'All';
  shownEvents = 0;

  // recent events table
  recentEvents: any[] = [];
  defaultColumn = DEFAULT_COLUMN;
  columns: ColDef[] = [
    { field: 'date', headerName: 'Date', valueFormatter: formatDate, filter: false },
    { field: 'type', headerName: 'Event' },
    { field: 'name', headerName: 'Target' },
    { field: 'city', headerName: 'Home city' },
    { field: 'status', headerName: 'Status' },
    RISK_COLUMN,
  ];

  private map!: L.Map;
  private dotLayer = L.layerGroup();
  private dots: { risk: RiskLevel; marker: L.CircleMarker }[] = [];

  constructor(private dataService: DataService) {}

  ngAfterViewInit() {
    this.map = createMap(this.mapBox.nativeElement);
    this.dotLayer.addTo(this.map);
    this.loadData();
  }

  // get everything first, then fill the page
  loadData() {
    forkJoin([
      this.dataService.getTargets(),
      this.dataService.getEvents(),
      this.dataService.getCases(),
    ]).subscribe(([targets, events, cases]) => {
      this.setCounts(targets, events, cases);
      this.setRecentEvents(targets, events);
      this.addDots(targets, events);
      this.showRiskChart(targets);
      this.showMonthChart(events);
    });
  }

  setCounts(targets: Target[], events: IntelEvent[], cases: CaseFile[]) {
    this.totalTargets = targets.length;
    this.highRisk = targets.filter((t) => t.risk === 'High').length;
    this.openCases = cases.filter((c) => c.status === 'Open').length;
    this.totalEvents = events.length;
  }

  // latest 5 events
  setRecentEvents(targets: Target[], events: IntelEvent[]) {
    const sorted = [...events].sort((a, b) => b.date.localeCompare(a.date));

    this.recentEvents = sorted.slice(0, 5).map((event) => {
      const target = targets.find((t) => t.id === event.targetId)!;
      return {
        date: event.date,
        type: event.type,
        name: target.name,
        city: target.city,
        status: target.status,
        risk: target.risk,
      };
    });
  }

  addDots(targets: Target[], events: IntelEvent[]) {
    this.dots = [];

    for (const event of events) {
      const target = targets.find((t) => t.id === event.targetId)!;
      const date = new Date(event.date).toLocaleDateString('en-GB');
      const marker = createDot(event.lat, event.lng, target, event.type, date);
      this.dots.push({ risk: target.risk, marker });
    }

    this.filterMap('All');
  }

  filterMap(risk: string) {
    this.selectedRisk = risk;
    this.shownEvents = 0;
    this.dotLayer.clearLayers();

    for (const dot of this.dots) {
      if (risk === 'All' || dot.risk === risk) {
        this.dotLayer.addLayer(dot.marker);
        this.shownEvents++;
      }
    }

    this.resetView();
  }

  // zoom to fit the dots
  resetView() {
    const points = this.dotLayer.getLayers().map((layer) => (layer as L.CircleMarker).getLatLng());
    if (points.length > 0) {
      this.map.fitBounds(L.latLngBounds(points), { padding: [30, 30], maxZoom: 4 });
    }
  }

  showRiskChart(targets: Target[]) {
    const low = targets.filter((t) => t.risk === 'Low').length;
    const medium = targets.filter((t) => t.risk === 'Medium').length;
    const high = targets.filter((t) => t.risk === 'High').length;

    new Chart(this.riskCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: ['Low', 'Medium', 'High'],
        datasets: [
          {
            label: 'Targets',
            data: [low, medium, high],
            backgroundColor: [RISK_COLORS.Low, RISK_COLORS.Medium, RISK_COLORS.High],
            borderRadius: 6,
            maxBarThickness: 48,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { grid: { display: false } }, y: { ticks: { precision: 0 } } },
      },
    });
  }

  // events per month, last 6 months (counted back from the newest event)
  showMonthChart(events: IntelEvent[]) {
    const dates = events.map((e) => e.date).sort();
    const newest = new Date(dates[dates.length - 1] ?? Date.now());

    const labels: string[] = [];
    const counts: number[] = [];

    for (let i = 5; i >= 0; i--) {
      const month = new Date(newest.getFullYear(), newest.getMonth() - i, 1);
      const key = month.toLocaleDateString('en-CA').slice(0, 7); // like 2026-07

      labels.push(month.toLocaleDateString('en-GB', { month: 'short' }));
      counts.push(dates.filter((d) => d.startsWith(key)).length);
    }

    new Chart(this.monthCanvas.nativeElement, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Events',
            data: counts,
            borderColor: '#257de0',
            backgroundColor: 'rgba(37, 125, 224, 0.12)',
            pointBackgroundColor: '#257de0',
            fill: true,
            tension: 0.3,
          },
        ],
      },
      options: {
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { precision: 0 } } },
      },
    });
  }
}
