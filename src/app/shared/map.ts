import * as L from 'leaflet';
import { Target } from '../core/models';
import { CITIES } from '../core/services/mock-data';

// Dot colour for each risk level.
export const RISK_COLORS = { Low: '#0aac23', Medium: '#fbb315', High: '#dc3c3d' };

// Creates a real street map from OpenStreetMap (needs internet).
export function createMap(element: HTMLElement): L.Map {
  // The mouse wheel scrolls the page instead of zooming the map.
  const map = L.map(element, { scrollWheelZoom: false }).setView([20, 0], 2);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    minZoom: 1,
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',
  }).addTo(map);
  return map;
}

// A random point near a city, so that dots don't sit on top of each other.
export function pointNear(cityName: string, spread: number) {
  const city = CITIES.find((c) => c.name === cityName) ?? CITIES[0];
  const offset = () => (Math.random() - 0.5) * spread;
  return { lat: city.lat + offset(), lng: city.lng + offset() };
}

// The name of the city closest to a point.
export function nearestCity(lat: number, lng: number) {
  const distance = (c: { lat: number; lng: number }) => Math.hypot(c.lat - lat, c.lng - lng);
  return [...CITIES].sort((a, b) => distance(a) - distance(b))[0].name;
}

// Makes typed text safe to show inside a map popup.
function escapeHtml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// A coloured dot with details about one event.
export function createDot(lat: number, lng: number, target: Target, eventType: string, when: string) {
  const name = escapeHtml(target.name);
  const details =
    `<b>${name}</b><br>Event: ${eventType}<br>When: ${when}<br>` +
    `Home city: ${target.city}<br>Status: ${target.status}<br>Risk: ${target.risk}`;

  return L.circleMarker([lat, lng], {
    radius: 8,
    weight: 2,
    color: '#fff',
    fillColor: RISK_COLORS[target.risk],
    fillOpacity: 1,
  })
    .bindTooltip(`${name} - ${eventType}`) // shown on hover
    .bindPopup(details); // shown on click
}
