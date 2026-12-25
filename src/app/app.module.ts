import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { AgGridModule } from 'ag-grid-angular';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { GeoComponent } from './features/geo/geo.component';
import { ReportsComponent } from './features/reports/reports.component';
import { TargetsComponent } from './features/targets/targets.component';

// Everything the app is made of.
@NgModule({
  declarations: [AppComponent, DashboardComponent, TargetsComponent, GeoComponent, ReportsComponent],
  imports: [BrowserModule, FormsModule, AgGridModule, AppRoutingModule],
  bootstrap: [AppComponent],
})
export class AppModule {}
