import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { NgIcon } from '@ng-icons/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { ROLE_OPTIONS } from '../../user-form';
import { USER_PAGE_SIZES, UserRecord, UserRole } from '../../users.model';

@Component({
  selector: 'app-users-table',
  imports: [ButtonModule, FormsModule, NgIcon, SelectModule, TableModule, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './users-table.html',
  styleUrl: './users-table.css',
})
export class UsersTable {
  private readonly translate = inject(TranslateService);

  readonly users = input.required<readonly UserRecord[]>();
  readonly page = input(1);
  readonly pageSize = input(10);
  readonly totalItems = input(0);

  readonly pageChange = output<{ page: number; pageSize: number }>();
  readonly create = output<void>();
  readonly roleSave = output<{ user: UserRecord; role: UserRole }>();
  readonly deactivate = output<UserRecord>();
  readonly reactivate = output<UserRecord>();

  readonly pageSizes = [...USER_PAGE_SIZES];
  readonly roles = ROLE_OPTIONS;
  readonly rows = computed(() => [...this.users()]);
  readonly first = computed(() => (this.page() - 1) * this.pageSize());

  readonly editingId = signal<string | null>(null);
  readonly draftRole = signal<UserRole | null>(null);

  onLazyLoad(event: TableLazyLoadEvent): void {
    const pageSize = event.rows ?? this.pageSize();
    const page = Math.floor((event.first ?? 0) / pageSize) + 1;
    if (page !== this.page() || pageSize !== this.pageSize()) {
      this.pageChange.emit({ page, pageSize });
    }
  }

  isEditing(user: UserRecord): boolean {
    return this.editingId() === user.id;
  }

  startEdit(user: UserRecord): void {
    this.editingId.set(user.id);
    this.draftRole.set(user.role);
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.draftRole.set(null);
  }

  saveRole(user: UserRecord): void {
    const role = this.draftRole();
    this.cancelEdit();
    if (role !== null && role !== user.role) {
      this.roleSave.emit({ user, role });
    }
  }

  createdLabel(value: string): string {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleString(this.translate.currentLang() ?? undefined);
  }
}
