import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { UserRecord } from '../../users.model';

@Component({
  selector: 'app-user-deactivate-dialog',
  imports: [ButtonModule, DialogModule, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-deactivate-dialog.html',
  styleUrl: './user-deactivate-dialog.css',
})
export class UserDeactivateDialog {
  readonly target = input<UserRecord | null>(null);
  readonly deactivating = input(false);
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
