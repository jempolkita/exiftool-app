import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { transferBatchMetadata } from './components/transfer-batch-metadata/transfer-batch-metadata';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { DateOfFilename } from "./components/date-of-filename/date-of-filename";
import { NgIcon, provideIcons } from '@ng-icons/core';
import { bootstrapSunFill, bootstrapMoonStarsFill } from '@ng-icons/bootstrap-icons';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NgbNavModule, transferBatchMetadata, DateOfFilename, NgIcon, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  viewProviders: [provideIcons({ bootstrapSunFill, bootstrapMoonStarsFill })]
})
export class App {
  protected readonly title = signal('exiftool-app');
  active = 1;
  isLightTheme = signal(true);

  constructor() {
    document.documentElement.classList.add('light-theme');
  }

  toggleTheme() {
    this.isLightTheme.update(prev => !prev);
    if (this.isLightTheme()) {
      document.documentElement.classList.add('light-theme');
    } else {
      document.documentElement.classList.remove('light-theme');
    }
  }
}
