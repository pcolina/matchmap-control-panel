import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import * as icons from '@ng-icons/tabler-icons';
import { provideTranslateService, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { catalogueLoader } from '../../../../core/i18n/catalogues';
import { NotificationStore } from '../../../../core/notifications/notification.store';
import { ProhibitedWordRecord } from '../../data/prohibited-words.query';
import { ProhibitedWordDialog } from './prohibited-word-dialog';

const existing: ProhibitedWordRecord[] = [
  { id: '1', word: 'Ejemplo', category: 'HATE', language: 'es', active: true },
];

describe('ProhibitedWordDialog', () => {
  let fixture: ComponentFixture<ProhibitedWordDialog>;
  let dialog: ProhibitedWordDialog;
  let show: ReturnType<typeof vi.fn>;

  const create = (language: string): void => {
    show = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideIcons(icons),
        provideTranslateService({
          fallbackLang: 'en',
          loader: { provide: TranslateLoader, useValue: catalogueLoader },
        }),
        { provide: NotificationStore, useValue: { show } },
      ],
    });
    TestBed.inject(TranslateService).use(language);
    fixture = TestBed.createComponent(ProhibitedWordDialog);
    dialog = fixture.componentInstance;
    fixture.componentRef.setInput('existing', existing);
    fixture.componentRef.setInput('visible', true);
    fixture.detectChanges();
  };

  beforeEach(() => {
    create('en');
  });

  it('offers English and Spanish only', () => {
    expect(dialog.languages).toEqual(['en', 'es']);
  });

  it('starts with the language of the panel', () => {
    TestBed.resetTestingModule();
    create('es');
    expect(dialog.language()).toBe('es');
  });

  it('closes an untouched form without the confirmation', () => {
    dialog.requestClose();

    expect(dialog.confirmOpen()).toBe(false);
    expect(dialog.visible()).toBe(false);
  });

  it('asks before leaving a changed form, and keeps the values when the user stays', () => {
    dialog.word.set('nueva');

    dialog.requestClose();
    expect(dialog.confirmOpen()).toBe(true);
    expect(dialog.visible()).toBe(true);

    dialog.stay();
    expect(dialog.confirmOpen()).toBe(false);
    expect(dialog.word()).toBe('nueva');
  });

  it('discards the values when the user leaves a changed form', () => {
    dialog.word.set('nueva');
    dialog.requestClose();

    dialog.leave();
    fixture.detectChanges();

    expect(dialog.visible()).toBe(false);
    expect(dialog.word()).toBe('');
    expect(dialog.confirmOpen()).toBe(false);
  });

  it('shows an error toast and emits nothing when the word is empty', () => {
    const submitted = vi.fn();
    dialog.submitted.subscribe(submitted);
    dialog.category.set('HATE');

    dialog.submit();

    expect(show).toHaveBeenCalledWith('error', 'masters.create.error.wordRequired');
    expect(submitted).not.toHaveBeenCalled();
  });

  it('shows an error toast and emits nothing when the category is missing', () => {
    const submitted = vi.fn();
    dialog.submitted.subscribe(submitted);
    dialog.word.set('nueva');

    dialog.submit();

    expect(show).toHaveBeenCalledWith('error', 'masters.create.error.required');
    expect(submitted).not.toHaveBeenCalled();
  });

  it('shows an error toast for a word that already exists in the same language, ignoring case and spaces', () => {
    const submitted = vi.fn();
    dialog.submitted.subscribe(submitted);
    dialog.word.set('  ejemplo ');
    dialog.language.set('es');
    dialog.category.set('VIOLENCE');

    dialog.submit();

    expect(show).toHaveBeenCalledWith('error', 'masters.create.error.duplicate');
    expect(dialog.wordInvalid()).toBe(true);
    expect(submitted).not.toHaveBeenCalled();
  });

  it('marks the word field when the API rejects it as a duplicate, and clears the mark when the word changes', () => {
    dialog.word.set('Nueva');
    dialog.markDuplicate();

    expect(dialog.wordInvalid()).toBe(true);

    dialog.onWordChange('Otra');

    expect(dialog.wordInvalid()).toBe(false);
  });

  it('accepts the same word in another language', () => {
    const submitted = vi.fn();
    dialog.submitted.subscribe(submitted);
    dialog.word.set('Ejemplo');
    dialog.language.set('en');
    dialog.category.set('HATE');

    dialog.submit();

    expect(show).not.toHaveBeenCalled();
    expect(submitted).toHaveBeenCalledWith({ word: 'Ejemplo', category: 'HATE', language: 'en' });
  });

  it('emits the trimmed word with category and language', () => {
    const submitted = vi.fn();
    dialog.submitted.subscribe(submitted);
    dialog.word.set('  nueva  ');
    dialog.category.set('SEXUAL');
    dialog.language.set('es');

    dialog.submit();

    expect(submitted).toHaveBeenCalledWith({ word: 'nueva', category: 'SEXUAL', language: 'es' });
  });

  it('clears the duplicate state when the language changes', () => {
    dialog.word.set('Ejemplo');
    dialog.language.set('es');
    dialog.category.set('HATE');
    dialog.submit();
    expect(dialog.wordInvalid()).toBe(true);

    dialog.language.set('en');

    expect(dialog.wordInvalid()).toBe(false);
  });

  it('closes with the X button and asks before leaving a changed form', () => {
    dialog.word.set('nueva');
    fixture.detectChanges();

    const close = fixture.nativeElement.querySelector(
      '.prohibited-word-dialog__close',
    ) as HTMLButtonElement;
    expect(close).not.toBeNull();
    expect(close.getAttribute('aria-label')).toBe('Close');

    close.click();
    fixture.detectChanges();

    expect(dialog.confirmOpen()).toBe(true);
    expect(dialog.visible()).toBe(true);
  });
});
