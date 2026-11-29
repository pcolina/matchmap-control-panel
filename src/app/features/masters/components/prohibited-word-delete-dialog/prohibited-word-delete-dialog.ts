import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { ProhibitedWordRecord } from '../../data/prohibited-words.query';

@Component({
  selector: 'app-prohibited-word-delete-dialog',
  imports: [ButtonModule, DialogModule, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './prohibited-word-delete-dialog.html',
  styleUrl: './prohibited-word-delete-dialog.css',
})
export class ProhibitedWordDeleteDialog {
  readonly target = input<ProhibitedWordRecord | null>(null);
  readonly deleting = input(false);
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
