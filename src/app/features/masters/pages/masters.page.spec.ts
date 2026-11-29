import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { Apollo } from 'apollo-angular';
import { provideIcons } from '@ng-icons/core';
import * as icons from '@ng-icons/tabler-icons';
import { provideTranslateService, TranslateLoader } from '@ngx-translate/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { of, throwError } from 'rxjs';
import { catalogueLoader } from '../../../core/i18n/catalogues';
import { NotificationStore } from '../../../core/notifications/notification.store';
import { PROHIBITED_WORDS_QUERY } from '../data/prohibited-words.query';
import { CREATE_PROHIBITED_WORD_MUTATION } from '../data/create-prohibited-word.mutation';
import { MastersPage } from './masters.page';

const words = [{ id: '1', word: 'Ejemplo', category: 'HATE', language: 'es', active: true }];

const input = { word: 'nueva', category: 'HATE' as const, language: 'es' };

interface Setup {
  readonly fixture: ComponentFixture<MastersPage>;
  readonly page: MastersPage;
  readonly show: ReturnType<typeof vi.fn>;
  readonly mutate: ReturnType<typeof vi.fn>;
}

const setup = (options: {
  master: string;
  watch?: unknown;
  mutate?: ReturnType<typeof vi.fn>;
}): Setup => {
  const show = vi.fn();
  const mutate = options.mutate ?? vi.fn(() => of({ data: {} }));
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideRouter([]),
      provideIcons(icons),
      provideTranslateService({
        fallbackLang: 'en',
        loader: { provide: TranslateLoader, useValue: catalogueLoader },
      }),
      {
        provide: Apollo,
        useValue: {
          watchQuery: () => ({
            valueChanges: options.watch ?? of({ loading: false, data: { prohibitedWords: words } }),
          }),
          mutate,
        },
      },
      { provide: ActivatedRoute, useValue: { data: of({ master: options.master }) } },
      { provide: NotificationStore, useValue: { show } },
    ],
  });
  const fixture = TestBed.createComponent(MastersPage);
  return { fixture, page: fixture.componentInstance, show, mutate };
};

describe('MastersPage', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('reports a failed load as an error notification', () => {
    const { show } = setup({
      master: 'countries',
      watch: of({ loading: false, error: new Error('boom'), data: undefined }),
    });

    expect(show).toHaveBeenCalledWith('error', 'masters.error');
  });

  it('does not open the create dialog on a master other than prohibited words', () => {
    const { page } = setup({ master: 'countries' });

    page.openCreate();

    expect(page.canCreate()).toBe(false);
    expect(page.createOpen()).toBe(false);
  });

  it('opens the create dialog on prohibited words', () => {
    const { page } = setup({ master: 'prohibited-words' });

    page.openCreate();

    expect(page.canCreate()).toBe(true);
    expect(page.createOpen()).toBe(true);
  });

  it('refetches the list, closes the dialog and shows a success notification after a create', async () => {
    const { page, show, mutate } = setup({ master: 'prohibited-words' });
    page.openCreate();

    await page.create(input);

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        mutation: CREATE_PROHIBITED_WORD_MUTATION,
        variables: input,
        refetchQueries: [{ query: PROHIBITED_WORDS_QUERY }],
        awaitRefetchQueries: true,
      }),
    );
    expect(show).toHaveBeenCalledWith('info', 'masters.create.success');
    expect(page.createOpen()).toBe(false);
    expect(page.creating()).toBe(false);
  });

  it('keeps the dialog open and shows an error notification when the create fails', async () => {
    const mutate = vi.fn(() => throwError(() => new Error('boom')));
    const { page, show } = setup({ master: 'prohibited-words', mutate });
    page.openCreate();

    await page.create(input);

    expect(show).toHaveBeenCalledWith('error', 'masters.create.error.generic');
    expect(page.createOpen()).toBe(true);
    expect(page.creating()).toBe(false);
  });
});
