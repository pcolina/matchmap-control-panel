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
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { LANGUAGES, Language, pickLanguage } from '../../../../core/i18n/language';
import { ProhibitedWordRecord } from '../../data/prohibited-words.query';
import { CreateProhibitedWordInput } from '../../data/create-prohibited-word.mutation';
import {
  findDuplicate,
  PROHIBITED_WORD_ERROR_KEYS,
  validateProhibitedWord,
} from '../../prohibited-word-form';
import { PROHIBITED_CATEGORIES, ProhibitedCategory } from '../../masters.model';
import { NotificationStore } from '../../../../core/notifications/notification.store';

@Component({
  selector: 'app-prohibited-word-dialog',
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
  templateUrl: './prohibited-word-dialog.html',
  styleUrl: './prohibited-word-dialog.css',
})
export class ProhibitedWordDialog {
  private readonly translate = inject(TranslateService);
  private readonly notifications = inject(NotificationStore);

  readonly visible = model(false);
  readonly existing = input.required<readonly ProhibitedWordRecord[]>();
  readonly saving = input(false);
  readonly submitted = output<CreateProhibitedWordInput>();

  readonly categories: ProhibitedCategory[] = [...PROHIBITED_CATEGORIES];
  readonly languages: Language[] = [...LANGUAGES];

  private readonly defaultLanguage = (): Language =>
    pickLanguage(this.translate.currentLang() ?? undefined);

  readonly word = signal('');
  readonly category = signal<ProhibitedCategory | null>(null);
  readonly language = signal<Language>(this.defaultLanguage());
  readonly attempted = signal(false);
  readonly confirmOpen = signal(false);
  readonly serverDuplicate = signal(false);

  readonly duplicate = computed(() =>
    this.attempted() ? findDuplicate(this.existing(), this.word(), this.language()) : undefined,
  );

  readonly dirty = computed(
    () =>
      this.word() !== '' || this.category() !== null || this.language() !== this.defaultLanguage(),
  );

  readonly wordInvalid = computed(
    () =>
      this.serverDuplicate() ||
      (this.attempted() && (this.word().trim() === '' || this.duplicate() !== undefined)),
  );

  readonly categoryInvalid = computed(() => this.attempted() && this.category() === null);

  constructor() {
    effect(() => {
      if (!this.visible()) {
        this.reset();
      }
    });
  }

  onWordChange(value: string): void {
    this.word.set(value);
    this.serverDuplicate.set(false);
  }

  markDuplicate(): void {
    this.serverDuplicate.set(true);
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submit();
  }

  submit(): void {
    this.attempted.set(true);
    const category = this.category();
    const error = validateProhibitedWord(
      { word: this.word(), category, language: this.language() },
      this.existing(),
    );
    if (error !== null) {
      this.notifications.show('error', PROHIBITED_WORD_ERROR_KEYS[error]);
      return;
    }
    if (category === null) {
      return;
    }
    this.submitted.emit({
      word: this.word().trim(),
      category,
      language: this.language(),
    });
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
    this.word.set('');
    this.category.set(null);
    this.language.set(this.defaultLanguage());
    this.attempted.set(false);
    this.confirmOpen.set(false);
    this.serverDuplicate.set(false);
  }
}
