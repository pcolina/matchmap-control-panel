import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import * as icons from '@ng-icons/tabler-icons';
import { provideTranslateService, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { catalogueLoader } from '../../../../core/i18n/catalogues';
import { UserRecord } from '../../users.model';
import { UserDeactivateDialog } from './user-deactivate-dialog';

const user: UserRecord = {
  id: '1',
  email: 'ana@example.com',
  username: 'ana',
  role: 'USER',
  status: 'ACTIVE',
  createdAt: '2026-11-01T10:00:00Z',
};

describe('UserDeactivateDialog', () => {
  let fixture: ComponentFixture<UserDeactivateDialog>;

  beforeEach(() => {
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
    fixture = TestBed.createComponent(UserDeactivateDialog);
    fixture.componentRef.setInput('target', user);
    fixture.detectChanges();
  });

  const host = (): HTMLElement => fixture.nativeElement as HTMLElement;

  it('names the account in the message', () => {
    expect(host().textContent).toContain('ana@example.com');
  });

  it('emits confirmed and cancelled from its buttons', () => {
    let confirmed = 0;
    let cancelled = 0;
    fixture.componentInstance.confirmed.subscribe(() => confirmed++);
    fixture.componentInstance.cancelled.subscribe(() => cancelled++);

    host().querySelector<HTMLButtonElement>('.user-deactivate__confirm')!.click();
    host().querySelector<HTMLButtonElement>('.user-deactivate__cancel')!.click();

    expect(confirmed).toBe(1);
    expect(cancelled).toBe(1);
  });
});
