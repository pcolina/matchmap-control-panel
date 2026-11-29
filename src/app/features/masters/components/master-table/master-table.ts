import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { Table, TableModule } from 'primeng/table';
import { NgIcon } from '@ng-icons/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LANGUAGES } from '../../../../core/i18n/language';
import { MasterRow } from '../../master-rows';
import { MasterAction, PROHIBITED_CATEGORIES } from '../../masters.model';

@Component({
  selector: 'app-master-table',
  imports: [
    ButtonModule,
    FormsModule,
    InputTextModule,
    NgIcon,
    SelectModule,
    TableModule,
    TranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './master-table.html',
  styleUrl: './master-table.css',
})
export class MasterTable {
  private readonly translate = inject(TranslateService);

  readonly columns = input.required<readonly string[]>();
  readonly rows = input.required<readonly MasterRow[]>();
  readonly actions = input<readonly MasterAction[]>(['view', 'edit', 'delete']);
  readonly createEnabled = input(false);
  readonly editable = input(false);
  readonly editingId = model<string | null>(null);
  readonly create = output<void>();
  readonly save = output<MasterRow>();
  readonly remove = output<MasterRow>();

  readonly tableRows = computed(() => [...this.rows()]);
  readonly hasSourceRows = computed(() => this.rows().length > 0);
  readonly pageSizes = [10, 50, 100];

  readonly categories: string[] = [...PROHIBITED_CATEGORIES];
  readonly languages: string[] = [...LANGUAGES];
  readonly activeOptions = computed(() => {
    this.translate.currentLang();
    return [
      { value: true, label: this.translate.instant('masters.active.yes') },
      { value: false, label: this.translate.instant('masters.active.no') },
    ];
  });

  readonly draft = signal<MasterRow | null>(null);

  filterColumn(table: Table, field: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    table.filter(value, field, 'contains');
  }

  isEditing(row: MasterRow): boolean {
    return this.editable() && this.editingId() === String(row['id']);
  }

  startEdit(row: MasterRow): void {
    this.draft.set({ ...row });
    this.editingId.set(String(row['id']));
  }

  cancelEdit(): void {
    this.draft.set(null);
    this.editingId.set(null);
  }

  setDraft(field: string, value: string | boolean): void {
    const current = this.draft();
    if (current) {
      this.draft.set({ ...current, [field]: value });
    }
  }

  draftText(column: string): string {
    const value = this.draft()?.[column];
    return value === undefined ? '' : String(value);
  }

  inputText(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  saveEdit(): void {
    const draft = this.draft();
    if (draft) {
      this.save.emit(draft);
    }
  }

  settleEdit(table: Table): void {
    const id = this.editingId();
    if (id === null) {
      return;
    }
    const filtered: readonly MasterRow[] = table.filteredValue ?? table.value ?? [];
    const first = table.first ?? 0;
    const end = table.rows ? first + table.rows : undefined;
    const shown = filtered.slice(first, end);
    if (!shown.some((row) => String(row['id']) === id)) {
      this.cancelEdit();
    }
  }
}
