import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import * as icons from '@ng-icons/tabler-icons';
import { provideTranslateService, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { catalogueLoader } from '../../../../core/i18n/catalogues';
import { TemporaryPasswordDialog } from './temporary-password-dialog';

describe('TemporaryPasswordDialog', () => {
  let fixture: ComponentFixture<TemporaryPasswordDialog>;
  const writeText = vi.fn<(value: string) => Promise<void>>();

  beforeEach(() => {
    writeText.mockReset();
    writeText.mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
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
    fixture = TestBed.createComponent(TemporaryPasswordDialog);
    fixture.componentRef.setInput('password', 'Abcdef1!');
    fixture.detectChanges();
  });

  afterEach(() => {
    Reflect.deleteProperty(globalThis.navigator, 'clipboard');
  });

  const host = (): HTMLElement => fixture.nativeElement as HTMLElement;

  it('shows the temporary password and the notice that it will not be shown again', () => {
    expect(host().querySelector('.temporary-password__value')?.textContent).toContain('Abcdef1!');
    expect(host().textContent).toContain('It will not be shown again');
  });

  it('does not close with the Escape key or a click on the mask', () => {
    const dialog = fixture.debugElement.query((el) => el.name === 'p-dialog');
    expect(dialog.componentInstance.closeOnEscape).toBe(false);
    expect(dialog.componentInstance.dismissableMask).toBe(false);
    expect(dialog.componentInstance.closable).toBe(false);
  });

  it('closes only when its close button is pressed', () => {
    let closed = 0;
    fixture.componentInstance.closed.subscribe(() => closed++);

    host().querySelector<HTMLButtonElement>('.temporary-password__close')!.click();

    expect(closed).toBe(1);
  });

  it('copies the password to the clipboard', async () => {
    await fixture.componentInstance.copy('Abcdef1!');

    expect(writeText).toHaveBeenCalledWith('Abcdef1!');
  });

  it('does not store the password in browser storage', () => {
    const before = { ...localStorage };
    fixture.componentInstance.copy('Abcdef1!');
    expect({ ...localStorage }).toEqual(before);
  });
});
