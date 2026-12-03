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
import { UPDATE_PROHIBITED_WORD_MUTATION } from '../data/update-prohibited-word.mutation';
import { DELETE_PROHIBITED_WORD_MUTATION } from '../data/delete-prohibited-word.mutation';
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

  it('shows the duplicate toast and keeps the dialog open when the API rejects the create with DUPLICATE_WORD', async () => {
    const mutate = vi.fn(() =>
      throwError(() => ({ graphQLErrors: [{ extensions: { code: 'DUPLICATE_WORD' } }] })),
    );
    const { page, show } = setup({ master: 'prohibited-words', mutate });
    page.openCreate();

    await page.create(input);

    expect(show).toHaveBeenCalledWith('error', 'masters.create.error.duplicate');
    expect(page.createOpen()).toBe(true);
  });

  describe('editing and deleting prohibited words', () => {
    const twoWords = [
      { id: '1', word: 'Ejemplo', category: 'HATE', language: 'es', active: true },
      { id: '2', word: 'Other', category: 'VIOLENCE', language: 'en', active: true },
    ];
    const withTwoWords = (): ReturnType<typeof setup> =>
      setup({
        master: 'prohibited-words',
        watch: of({ loading: false, data: { prohibitedWords: twoWords } }),
      });
    const edit = {
      id: '1',
      word: ' Nueva ',
      category: 'SEXUAL',
      language: 'es',
      active: false,
    };
    const duplicate = { graphQLErrors: [{ extensions: { code: 'DUPLICATE_WORD' } }] };

    it('saves a valid edit with the trimmed word and every field, refetches and ends the edit', async () => {
      const { page, show, mutate } = withTwoWords();
      page.editingId.set('1');

      await page.saveEdit(edit);

      expect(mutate).toHaveBeenCalledWith(
        expect.objectContaining({
          mutation: UPDATE_PROHIBITED_WORD_MUTATION,
          variables: { id: '1', word: 'Nueva', category: 'SEXUAL', language: 'es', active: false },
          refetchQueries: [{ query: PROHIBITED_WORDS_QUERY }],
          awaitRefetchQueries: true,
        }),
      );
      expect(show).toHaveBeenCalledWith('info', 'masters.edit.success');
      expect(page.editingId()).toBeNull();
      expect(page.saving()).toBe(false);
    });

    it('refuses an edit that duplicates another word, shows the toast and sends nothing', async () => {
      const { page, show, mutate } = withTwoWords();
      page.editingId.set('1');

      await page.saveEdit({ ...edit, word: 'other', language: 'en' });

      expect(show).toHaveBeenCalledWith('error', 'masters.create.error.duplicate');
      expect(mutate).not.toHaveBeenCalled();
      expect(page.editingId()).toBe('1');
    });

    it('refuses an empty word and keeps the edit open', async () => {
      const { page, show, mutate } = withTwoWords();
      page.editingId.set('1');

      await page.saveEdit({ ...edit, word: '   ' });

      expect(show).toHaveBeenCalledWith('error', 'masters.create.error.wordRequired');
      expect(mutate).not.toHaveBeenCalled();
      expect(page.editingId()).toBe('1');
    });

    it('shows the duplicate toast when the API rejects the edit with DUPLICATE_WORD', async () => {
      const mutate = vi.fn(() => throwError(() => duplicate));
      const { page, show } = setup({ master: 'prohibited-words', mutate });
      page.editingId.set('1');

      await page.saveEdit(edit);

      expect(show).toHaveBeenCalledWith('error', 'masters.create.error.duplicate');
      expect(page.editingId()).toBe('1');
      expect(page.saving()).toBe(false);
    });

    it('shows the generic edit toast and keeps the edit when the update fails', async () => {
      const mutate = vi.fn(() => throwError(() => new Error('boom')));
      const { page, show } = setup({ master: 'prohibited-words', mutate });
      page.editingId.set('1');

      await page.saveEdit(edit);

      expect(show).toHaveBeenCalledWith('error', 'masters.edit.error.generic');
      expect(page.editingId()).toBe('1');
    });

    it('asks for confirmation before deleting, and the cancel path sends nothing', () => {
      const { page, mutate } = withTwoWords();

      page.askDelete({
        id: '2',
        word: 'Other',
        category: 'VIOLENCE',
        language: 'en',
        active: true,
      });

      expect(page.deleteTarget()?.id).toBe('2');
      page.deleteTarget.set(null);
      expect(mutate).not.toHaveBeenCalled();
    });

    it('deletes the confirmed word, shows the success toast and closes the modal', async () => {
      const { page, show, mutate } = withTwoWords();
      page.askDelete({
        id: '2',
        word: 'Other',
        category: 'VIOLENCE',
        language: 'en',
        active: true,
      });

      await page.confirmDelete();

      expect(mutate).toHaveBeenCalledWith(
        expect.objectContaining({
          mutation: DELETE_PROHIBITED_WORD_MUTATION,
          variables: { id: '2' },
          refetchQueries: [{ query: PROHIBITED_WORDS_QUERY }],
          awaitRefetchQueries: true,
        }),
      );
      expect(show).toHaveBeenCalledWith('info', 'masters.delete.success');
      expect(page.deleteTarget()).toBeNull();
      expect(page.deleting()).toBe(false);
    });

    it('shows the error toast and closes the modal when the delete fails', async () => {
      const mutate = vi.fn(() => throwError(() => new Error('boom')));
      const { page, show } = setup({
        master: 'prohibited-words',
        mutate,
        watch: of({ loading: false, data: { prohibitedWords: twoWords } }),
      });
      page.askDelete({
        id: '2',
        word: 'Other',
        category: 'VIOLENCE',
        language: 'en',
        active: true,
      });

      await page.confirmDelete();

      expect(show).toHaveBeenCalledWith('error', 'masters.delete.error.generic');
      expect(page.deleteTarget()).toBeNull();
    });

    it('ends the edit when the deleted row is the one being edited', async () => {
      const { page } = withTwoWords();
      page.editingId.set('2');
      page.askDelete({
        id: '2',
        word: 'Other',
        category: 'VIOLENCE',
        language: 'en',
        active: true,
      });

      await page.confirmDelete();

      expect(page.editingId()).toBeNull();
    });
  });
});
