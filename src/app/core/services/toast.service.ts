import { Injectable } from '@angular/core';

// Shows a short message, such as "Event added", at the bottom of the screen.
@Injectable({ providedIn: 'root' })
export class ToastService {
  message = '';
  private timer?: number;

  // Shows the message and hides it after 2.5 seconds.
  show(message: string) {
    this.message = message;
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => (this.message = ''), 2500);
  }
}
