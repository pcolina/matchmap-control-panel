import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { Apollo } from 'apollo-angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { SelectModule } from 'primeng/select';
import { NotificationStore } from '../../../core/notifications/notification.store';
import { catchError, firstValueFrom, map, of, switchMap } from 'rxjs';
import { CountriesData } from '../data/countries.query';
import {
  PROHIBITED_WORDS_QUERY,
  ProhibitedWordRecord,
  ProhibitedWordsData,
} from '../data/prohibited-words.query';
import {
  CREATE_PROHIBITED_WORD_MUTATION,
  CreateProhibitedWordData,
  CreateProhibitedWordInput,
} from '../data/create-prohibited-word.mutation';
import {
  DELETE_PROHIBITED_WORD_MUTATION,
  DeleteProhibitedWordData,
  DeleteProhibitedWordInput,
} from '../data/delete-prohibited-word.mutation';
import {
  UPDATE_PROHIBITED_WORD_MUTATION,
  UpdateProhibitedWordData,
  UpdateProhibitedWordInput,
} from '../data/update-prohibited-word.mutation';
import { graphQLErrorCode } from '../../../core/graphql/graphql-error';
import { MasterTable } from '../components/master-table/master-table';
import { ProhibitedWordDeleteDialog } from '../components/prohibited-word-delete-dialog/prohibited-word-delete-dialog';
import { ProhibitedWordDialog } from '../components/prohibited-word-dialog/prohibited-word-dialog';
import { MasterRow, MasterSource, queryFor, rowsFor } from '../master-rows';
import { PROHIBITED_WORD_ERROR_KEYS, validateProhibitedWord } from '../prohibited-word-form';
import {
  DEFAULT_MASTER,
  isMasterSlug,
  MASTER_ACTIONS,
  MASTER_COLUMNS,
  MASTER_SLUGS,
  MasterSlug,
  PROHIBITED_CATEGORIES,
} from '../masters.model';

type MasterLoad =
  | { readonly status: 'loading' }
  | { readonly status: 'error' }
  | { readonly status: 'ready'; readonly master: MasterSlug; readonly source: MasterSource };

@Component({
  selector: 'app-masters-page',
  imports: [
    FormsModule,
    MasterTable,
    ProhibitedWordDeleteDialog,
    ProhibitedWordDialog,
    SelectModule,
    TranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './masters.page.html',
  styleUrl: './masters.page.css',
})
export class MastersPage {
  private readonly apollo = inject(Apollo);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly notifications = inject(NotificationStore);

  private failed(): MasterLoad {
    this.notifications.show('error', 'masters.error');
    return { status: 'error' };
  }

  private readonly translate = inject(TranslateService);
  private readonly createDialog = viewChild(ProhibitedWordDialog);

  readonly masterOptions = computed(() => {
    this.translate.currentLang();
    return MASTER_SLUGS.map((slug) => ({
      value: slug,
      label: this.translate.instant('breadcrumb.' + slug),
    }));
  });

  readonly master = toSignal(
    this.route.data.pipe(
      map((data) => (isMasterSlug(data['master']) ? data['master'] : DEFAULT_MASTER)),
    ),
    { initialValue: DEFAULT_MASTER },
  );

  readonly columns = computed<readonly string[]>(() => MASTER_COLUMNS[this.master()]);

  readonly state = toSignal<MasterLoad, MasterLoad>(
    this.route.data.pipe(
      map((data) => (isMasterSlug(data['master']) ? data['master'] : DEFAULT_MASTER)),
      switchMap((master) =>
        this.apollo.watchQuery<MasterData>({ query: queryFor(master) }).valueChanges.pipe(
          map((result): MasterLoad => {
            if (result.error) {
              return this.failed();
            }
            const source = sourceFor(master, result.data as MasterData | undefined);
            if (source) {
              return { status: 'ready', master, source };
            }
            return result.loading ? { status: 'loading' } : this.failed();
          }),
        ),
      ),
      catchError(() => of<MasterLoad>(this.failed())),
    ),
    { initialValue: { status: 'loading' } },
  );

  readonly rows = computed(() => {
    const state = this.state();
    return state.status === 'ready' ? rowsFor(state.master, state.source) : [];
  });

  readonly actions = computed(() => MASTER_ACTIONS[this.master()]);
  readonly canCreate = computed(() => this.master() === 'prohibited-words');
  readonly existingWords = computed<readonly ProhibitedWordRecord[]>(() => {
    const state = this.state();
    return state.status === 'ready' && 'prohibitedWords' in state.source
      ? state.source.prohibitedWords
      : [];
  });

  readonly createOpen = signal(false);
  readonly creating = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly saving = signal(false);
  readonly deleteTarget = signal<ProhibitedWordRecord | null>(null);
  readonly deleting = signal(false);

  open(slug: MasterSlug): void {
    void this.router.navigate(['/masters', slug]);
  }

  openCreate(): void {
    if (this.canCreate()) {
      this.createOpen.set(true);
    }
  }

  async create(input: CreateProhibitedWordInput): Promise<void> {
    this.creating.set(true);
    try {
      await firstValueFrom(
        this.apollo.mutate<CreateProhibitedWordData, CreateProhibitedWordInput>({
          mutation: CREATE_PROHIBITED_WORD_MUTATION,
          variables: input,
          refetchQueries: [{ query: PROHIBITED_WORDS_QUERY }],
          awaitRefetchQueries: true,
        }),
      );
      this.notifications.show('info', 'masters.create.success');
      this.createOpen.set(false);
    } catch (failure) {
      if (graphQLErrorCode(failure) === 'DUPLICATE_WORD') {
        this.notifications.show('error', PROHIBITED_WORD_ERROR_KEYS.duplicate);
        this.createDialog()?.markDuplicate();
      } else {
        this.notifications.show('error', 'masters.create.error.generic');
      }
    } finally {
      this.creating.set(false);
    }
  }

  async saveEdit(row: MasterRow): Promise<void> {
    if (this.saving()) {
      return;
    }
    const id = String(row['id']);
    const word = String(row['word']);
    const language = String(row['language']);
    const category = PROHIBITED_CATEGORIES.find((value) => value === row['category']);
    const error = validateProhibitedWord(
      { word, category: category ?? null, language },
      this.existingWords(),
      id,
    );
    if (error !== null || category === undefined) {
      this.notifications.show('error', PROHIBITED_WORD_ERROR_KEYS[error ?? 'required']);
      return;
    }
    this.saving.set(true);
    try {
      await firstValueFrom(
        this.apollo.mutate<UpdateProhibitedWordData, UpdateProhibitedWordInput>({
          mutation: UPDATE_PROHIBITED_WORD_MUTATION,
          variables: {
            id,
            word: word.trim(),
            category,
            language,
            active: row['active'] === true,
          },
          refetchQueries: [{ query: PROHIBITED_WORDS_QUERY }],
          awaitRefetchQueries: true,
        }),
      );
      this.notifications.show('info', 'masters.edit.success');
      this.editingId.set(null);
    } catch (failure) {
      const key =
        graphQLErrorCode(failure) === 'DUPLICATE_WORD'
          ? PROHIBITED_WORD_ERROR_KEYS.duplicate
          : 'masters.edit.error.generic';
      this.notifications.show('error', key);
    } finally {
      this.saving.set(false);
    }
  }

  askDelete(row: MasterRow): void {
    const id = String(row['id']);
    this.deleteTarget.set(this.existingWords().find((word) => word.id === id) ?? null);
  }

  async confirmDelete(): Promise<void> {
    const target = this.deleteTarget();
    if (target === null || this.deleting()) {
      return;
    }
    this.deleting.set(true);
    try {
      await firstValueFrom(
        this.apollo.mutate<DeleteProhibitedWordData, DeleteProhibitedWordInput>({
          mutation: DELETE_PROHIBITED_WORD_MUTATION,
          variables: { id: target.id },
          refetchQueries: [{ query: PROHIBITED_WORDS_QUERY }],
          awaitRefetchQueries: true,
        }),
      );
      this.notifications.show('info', 'masters.delete.success');
      if (this.editingId() === target.id) {
        this.editingId.set(null);
      }
    } catch {
      this.notifications.show('error', 'masters.delete.error.generic');
    } finally {
      this.deleteTarget.set(null);
      this.deleting.set(false);
    }
  }
}

type MasterData = Partial<CountriesData & ProhibitedWordsData>;

const sourceFor = (master: MasterSlug, data: MasterData | undefined): MasterSource | undefined => {
  if (!data) {
    return undefined;
  }
  if (master === 'prohibited-words') {
    return data.prohibitedWords ? { prohibitedWords: data.prohibitedWords } : undefined;
  }
  return data.countries ? { countries: data.countries } : undefined;
};
