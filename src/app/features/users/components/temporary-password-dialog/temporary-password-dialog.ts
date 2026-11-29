import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { NotificationStore } from '../../../../core/notifications/notification.store';

@Component({
  selector: 'app-temporary-password-dialog',
  imports: [ButtonModule, DialogModule, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './temporary-password-dialog.html',
  styleUrl: './temporary-password-dialog.css',
})
export class TemporaryPasswordDialog {
  private readonly notifications = inject(NotificationStore);

  readonly password = input<string | null>(null);
  readonly closed = output<void>();

  async copy(value: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
      this.notifications.show('info', 'users.password.copied');
    } catch {
      this.notifications.show('error', 'users.password.copyError');
    }
  }
}
