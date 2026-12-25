import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { GeoComponent } from './features/geo/geo.component';
import { ReportsComponent } from './features/reports/reports.component';
import { TargetsComponent } from './features/targets/targets.component';

// Which page opens for which address.
const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'targets', component: TargetsComponent },
  { path: 'geo', component: GeoComponent },
  { path: 'reports', component: ReportsComponent },
  { path: '**', redirectTo: 'dashboard' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
