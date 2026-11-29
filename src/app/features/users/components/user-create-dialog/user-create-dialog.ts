import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { NgIcon } from '@ng-icons/core';
import { TranslatePipe } from '@ngx-translate/core';
import { NotificationStore } from '../../../../core/notifications/notification.store';
import { ROLE_OPTIONS, USER_EMAIL_ERROR_KEYS, validateUserEmail } from '../../user-form';
import { CreateUserInput } from '../../data/create-user.mutation';
import { UserRole } from '../../users.model';

const DEFAULT_ROLE: UserRole = 'USER';

@Component({
  selector: 'app-user-create-dialog',
  imports: [
    ButtonModule,
    DialogModule,
    FormsModule,
    InputTextModule,
    NgIcon,
    SelectModule,
    TranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './user-create-dialog.html',
  styleUrl: './user-create-dialog.css',
})
export class UserCreateDialog {
  private readonly notifications = inject(NotificationStore);

  readonly visible = model(false);
  readonly saving = input(false);
  readonly emailTaken = input(false);
  readonly submitted = output<CreateUserInput>();

  readonly roles = ROLE_OPTIONS;

  readonly email = signal('');
  readonly role = signal<UserRole>(DEFAULT_ROLE);
  readonly attempted = signal(false);
  readonly confirmOpen = signal(false);

  readonly emailInvalid = computed(
    () => this.emailTaken() || (this.attempted() && validateUserEmail(this.email()) !== null),
  );
  readonly dirty = computed(() => this.email() !== '' || this.role() !== DEFAULT_ROLE);

  constructor() {
    effect(() => {
      if (!this.visible()) {
        this.reset();
      }
    });
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submit();
  }

  submit(): void {
    this.attempted.set(true);
    const error = validateUserEmail(this.email());
    if (error !== null) {
      this.notifications.show('error', USER_EMAIL_ERROR_KEYS[error]);
      return;
    }
    this.submitted.emit({ email: this.email().trim(), role: this.role() });
  }

  requestClose(): void {
    if (this.dirty()) {
      this.confirmOpen.set(true);
      return;
    }
    this.visible.set(false);
  }

  leave(): void {
    this.visible.set(false);
  }

  stay(): void {
    this.confirmOpen.set(false);
  }

  private reset(): void {
    this.email.set('');
    this.role.set(DEFAULT_ROLE);
    this.attempted.set(false);
    this.confirmOpen.set(false);
  }
}
