import { Component } from '@angular/core';
import { ToastService } from './core/services/toast.service';

// The frame around every page: menu, top bar and messages.
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  darkMode = false;

  constructor(readonly toast: ToastService) {
    // Use the saved theme, or the computer's setting on the first visit.
    const saved = localStorage.getItem('theme');
    const computerIsDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.setTheme(saved ? saved === 'dark' : computerIsDark);
  }

  // Switches between light and dark, and remembers the choice.
  toggleTheme() {
    this.setTheme(!this.darkMode);
    localStorage.setItem('theme', this.darkMode ? 'dark' : 'light');
  }

  // Applies the theme to the page.
  private setTheme(dark: boolean) {
    this.darkMode = dark;
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }
}
