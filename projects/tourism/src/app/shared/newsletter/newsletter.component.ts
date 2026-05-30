import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-newsletter',
  standalone: true,
  imports: [FormsModule, TranslatePipe, IconComponent],
  templateUrl: './newsletter.component.html',
  styleUrl: './newsletter.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewsletterComponent {
  email = '';
  readonly submitted = signal(false);
  readonly loading = signal(false);

  onSubmit(): void {
    if (!this.email || !this.email.includes('@')) return;
    this.loading.set(true);
    setTimeout(() => {
      this.loading.set(false);
      this.submitted.set(true);
    }, 800);
  }
}
