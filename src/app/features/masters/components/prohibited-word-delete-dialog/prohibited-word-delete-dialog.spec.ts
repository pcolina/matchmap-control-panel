import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import * as icons from '@ng-icons/tabler-icons';
import { provideTranslateService, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { catalogueLoader } from '../../../../core/i18n/catalogues';
import { ProhibitedWordRecord } from '../../data/prohibited-words.query';
import { ProhibitedWordDeleteDialog } from './prohibited-word-delete-dialog';

const target: ProhibitedWordRecord = {
  id: '1',
  word: 'Ejemplo',
  category: 'HATE',
  language: 'es',
  active: true,
};

describe('ProhibitedWordDeleteDialog', () => {
  let fixture: ComponentFixture<ProhibitedWordDeleteDialog>;
  let dialog: ProhibitedWordDeleteDialog;
  const cancelled: void[] = [];
  const confirmed: void[] = [];

  const host = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const button = (selector: string): HTMLButtonElement | null =>
    host().querySelector<HTMLButtonElement>(selector);

  beforeEach(() => {
    cancelled.length = 0;
    confirmed.length = 0;
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideIcons(icons),
        provideTranslateService({
          fallbackLang: 'en',
          loader: { provide: TranslateLoader, useValue: catalogueLoader },
        }),
      ],
    });
    TestBed.inject(TranslateService).use('en');
    fixture = TestBed.createComponent(ProhibitedWordDeleteDialog);
    dialog = fixture.componentInstance;
    dialog.cancelled.subscribe(() => cancelled.push(undefined));
    dialog.confirmed.subscribe(() => confirmed.push(undefined));
    fixture.componentRef.setInput('target', target);
    fixture.componentRef.setInput('deleting', false);
    fixture.detectChanges();
  });

  it('names the word in the message', () => {
    expect(host().textContent).toContain('"Ejemplo"');
  });

  it('emits cancelled from the cancel button', () => {
    button('.prohibited-word-delete__cancel')?.click();

    expect(cancelled).toHaveLength(1);
    expect(confirmed).toHaveLength(0);
  });

  it('emits cancelled on Escape', () => {
    const content = host().querySelector<HTMLElement>('.prohibited-word-delete__content');
    content?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(cancelled).toHaveLength(1);
  });

  it('emits confirmed from the delete button', () => {
    button('.prohibited-word-delete__confirm')?.click();

    expect(confirmed).toHaveLength(1);
    expect(cancelled).toHaveLength(0);
  });

  it('disables the delete button while the request runs', () => {
    fixture.componentRef.setInput('deleting', true);
    fixture.detectChanges();

    expect(button('.prohibited-word-delete__confirm')?.disabled).toBe(true);
  });
});
