# TargetTracker

A demo web app for investigation and threat assessment. It lets you keep target profiles, see events on a map and write reports.

**All people, groups, events and cases are sample data.** The app is a learning project and has no connection to real people or real investigations.

## Features

| Page | What you can do |
|---|---|
| Dashboard | See the key numbers, an event map with a risk filter, two charts and the five newest events |
| Targets | Add, edit, delete and search targets; open a profile; add or delete events |
| Geo Intelligence | Watch simulated events arrive every 3 seconds, for everyone or for one person |
| Reports | Write, edit, delete, print or save reports as PDF |

The app also has a light and dark mode.

## Screenshots

### Dashboard
![Dashboard](docs/dashboard.png)

### Targets
![Targets](docs/targets.png)

### Geo Intelligence (one person)
![Geo Intelligence](docs/geo.png)

### Reports
![Reports](docs/reports.png)

## Getting started

You need [Node.js](https://nodejs.org). Angular 15 officially supports Node 14.20, 16.13 and 18.10 or their later minor versions. The app also builds and runs on Node 22.

```bash
npm install     # download the libraries (first time only)
npm start       # run at http://localhost:4200
npm run build   # make the production version in dist/
```

The map needs an internet connection. Everything else works offline.

## How to use

**Add a target:** open Targets, press **+ Add target**, fill in the form and press **Save**.

**See a person's history:** open Targets and click the name. The profile shows a timeline of their events.

**Follow a person on the map:** press **Live map history** in the profile, or choose the name at the top of Geo Intelligence. Past events are joined by a dashed line, and new simulated events extend it.

**Write a report:** open Reports and press **+ New report**. **Fill summary from data** writes the first draft. Open a saved report to print it or save it as PDF.

## Built with

| Library | Used for |
|---|---|
| Angular 15 and TypeScript | The app |
| Leaflet with OpenStreetMap | Maps |
| Chart.js | Charts |
| AG Grid Community | Tables |
| Inter (`@fontsource/inter`) | Font |

## Project structure

```
src/
  app/
    core/                    Used across the whole app
      models.ts              What a target, event, case and report are
      services/
        mock-data.ts         The sample data, city list and event types
        data.service.ts      Reads and saves data (a pretend API)
        toast.service.ts     Short messages such as "Event added"
    shared/                  Reusable helpers for the pages
      map.ts                 Map and map dots
      grid.ts                Common table settings
    features/                One folder for each page
      dashboard/
      targets/
      geo/                   Geo Intelligence
      reports/
    app.component.*          Menu, top bar and theme switch
    app.module.ts            Lists everything the app is made of
    app-routing.module.ts    Which page opens for which address
  styles.scss                Colours and common styles
docs/                        Screenshots for this file
```

## Data

There is no server. `data.service.ts` behaves like one: it returns data after a short delay.

- On first use it shows the data in `mock-data.ts`.
- Your changes are saved in the browser (`localStorage`), separately for targets, events and reports.
- Once one of these is saved, the browser copy is used instead of `mock-data.ts`.
- The simulated live events are not saved.

To go back to the sample data, open the browser console (F12) and run the line below. **This erases everything you added.**

```js
localStorage.clear(); location.reload();
```

### Data model

| Type | Fields |
|---|---|
| Target | id, name, organisation, city, status (Active, Released, Missing, Inactive), risk (Low, Medium, High) |
| IntelEvent | id, targetId, type, date, lat, lng |
| CaseFile | id, title, status |
| Report | id, title, targetName, status (Draft, Final), date, summary, findings, recommendation |

### Changing the sample data

Edit `src/app/core/services/mock-data.ts`, then reset the browser data as shown above.

- Give each record a new `id`.
- An event's `targetId` must match a target's `id`.
- A target's city must be in the `CITIES` list.

## Limitations

- No login or user roles.
- Data stays in one browser and is not shared.
- Reports refer to a target by name, so renaming a target does not update old reports.
- Cases are only counted on the Dashboard; there is no Cases page.
- There are no automated tests.
- The free OpenStreetMap tiles are meant for light use. See their [tile usage policy](https://operations.osmfoundation.org/policies/tiles/).
