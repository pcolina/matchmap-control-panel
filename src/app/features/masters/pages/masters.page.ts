import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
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
import { MasterTable } from '../components/master-table/master-table';
import { ProhibitedWordDialog } from '../components/prohibited-word-dialog/prohibited-word-dialog';
import { MasterSource, queryFor, rowsFor } from '../master-rows';
import {
  DEFAULT_MASTER,
  isMasterSlug,
  MASTER_ACTIONS,
  MASTER_COLUMNS,
  MASTER_SLUGS,
  MasterSlug,
} from '../masters.model';

type MasterLoad =
  | { readonly status: 'loading' }
  | { readonly status: 'error' }
  | { readonly status: 'ready'; readonly master: MasterSlug; readonly source: MasterSource };

@Component({
  selector: 'app-masters-page',
  imports: [FormsModule, MasterTable, ProhibitedWordDialog, SelectModule, TranslatePipe],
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
    } catch {
      this.notifications.show('error', 'masters.create.error.generic');
    } finally {
      this.creating.set(false);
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
