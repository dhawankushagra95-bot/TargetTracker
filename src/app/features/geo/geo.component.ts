import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import * as L from 'leaflet';
import { forkJoin } from 'rxjs';
import { IntelEvent, Target } from '../../core/models';
import { DataService } from '../../core/services/data.service';
import { EVENT_TYPES } from '../../core/services/mock-data';
import { createDot, createMap, nearestCity, pointNear } from '../../shared/map';

// one line in the live feed
interface LiveEvent {
  time: Date;
  type: string;
  target: Target;
  city: string; // closest city to where it happened
  dot: L.CircleMarker;
}

// one past event of the chosen person
interface PastEvent {
  date: string;
  type: string;
  city: string;
  dot: L.CircleMarker;
}

@Component({
  selector: 'app-geo',
  templateUrl: './geo.component.html',
})
export class GeoComponent implements AfterViewInit, OnDestroy {
  @ViewChild('map') mapBox!: ElementRef<HTMLDivElement>;

  targets: Target[] = [];
  selectedId = 0; // 0 means everyone
  feed: LiveEvent[] = []; // newest first
  history: PastEvent[] = []; // newest first
  running = true;

  private map!: L.Map;
  private events: IntelEvent[] = [];
  private path = L.polyline([], { color: '#257de0', weight: 2, dashArray: '6 6' });
  private timer?: number;

  constructor(private data: DataService, private route: ActivatedRoute) {}

  ngAfterViewInit() {
    this.map = createMap(this.mapBox.nativeElement);
    this.path.addTo(this.map);

    forkJoin([this.data.getTargets(), this.data.getEvents()]).subscribe(([targets, events]) => {
      this.targets = targets;
      this.events = events;

      // the Targets page can open this page for one person: /geo?target=1
      const id = Number(this.route.snapshot.queryParamMap.get('target'));
      this.selectTarget(targets.some((t) => t.id === id) ? id : 0);

      // a new event every 3 seconds, unless paused
      this.timer = window.setInterval(() => {
        if (this.running) {
          this.addLiveEvent();
        }
      }, 3000);
    });
  }

  ngOnDestroy() {
    window.clearInterval(this.timer);
    this.map.remove();
  }

  // show everyone, or only one person with their history
  selectTarget(id: number) {
    this.selectedId = id;
    this.clear();
    this.showHistory();
    this.addLiveEvent();
  }

  // zoom to an event picked from a list
  show(dot: L.CircleMarker) {
    this.map.setView(dot.getLatLng(), 6);
    dot.openPopup();
  }

  // removes the live events only
  clear() {
    this.feed.forEach((event) => event.dot.remove());
    this.feed = [];
    this.drawPath();
  }

  private showHistory() {
    this.history.forEach((event) => event.dot.remove());
    this.history = [];

    const target = this.selectedTarget();
    if (!target) {
      this.map.setView([20, 0], 2);
      this.drawPath();
      return;
    }

    const past = this.events.filter((e) => e.targetId === target.id);
    past.sort((a, b) => b.date.localeCompare(a.date));

    for (const event of past) {
      const date = new Date(event.date).toLocaleDateString('en-GB');
      const dot = createDot(event.lat, event.lng, target, event.type, date).addTo(this.map);
      this.history.push({ date: event.date, type: event.type, city: nearestCity(event.lat, event.lng), dot });
    }

    this.drawPath();

    if (this.history.length > 0) {
      const points = this.history.map((event) => event.dot.getLatLng());
      this.map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 5 });
    }
  }

  // joins one person's events in time order
  private drawPath() {
    if (!this.selectedTarget()) {
      this.path.setLatLngs([]);
      return;
    }

    const dots = [...this.history].reverse().map((e) => e.dot);
    dots.push(...[...this.feed].reverse().map((e) => e.dot));
    this.path.setLatLngs(dots.map((dot) => dot.getLatLng()));
  }

  private selectedTarget() {
    return this.targets.find((t) => t.id === this.selectedId);
  }

  // makes up one new event
  private addLiveEvent() {
    if (this.targets.length === 0) {
      return;
    }

    const selected = this.selectedTarget();
    const target = selected ?? this.randomItem(this.targets);
    const type = this.randomItem(EVENT_TYPES);
    const time = new Date();

    let point = pointNear(target.city, 3);

    // one person moves a small step from where they were last seen
    const last = this.feed[0]?.dot ?? this.history[0]?.dot;
    if (selected && last) {
      const from = last.getLatLng();
      point = {
        lat: from.lat + (Math.random() - 0.5) * 2,
        lng: from.lng + (Math.random() - 0.5) * 2,
      };
    }

    const dot = createDot(point.lat, point.lng, target, type, time.toLocaleTimeString('en-GB')).addTo(this.map);
    const city = nearestCity(point.lat, point.lng);
    this.feed.unshift({ time, type, target, city, dot });

    // keep only the latest 15
    this.feed.splice(15).forEach((old) => old.dot.remove());
    this.drawPath();
  }

  private randomItem<T>(list: T[]) {
    return list[Math.floor(Math.random() * list.length)];
  }
}
