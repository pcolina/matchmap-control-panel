import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import * as icons from '@ng-icons/tabler-icons';
import { provideTranslateService, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { beforeEach, describe, expect, it, MockInstance, vi } from 'vitest';
import { catalogueLoader } from '../../../../core/i18n/catalogues';
import { NotificationStore } from '../../../../core/notifications/notification.store';
import { CreateUserInput } from '../../data/create-user.mutation';
import { UserCreateDialog } from './user-create-dialog';

describe('UserCreateDialog', () => {
  let fixture: ComponentFixture<UserCreateDialog>;
  let show: MockInstance;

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
    show = vi.spyOn(TestBed.inject(NotificationStore), 'show');
    fixture = TestBed.createComponent(UserCreateDialog);
    fixture.componentRef.setInput('visible', true);
    fixture.detectChanges();
  });

  it('refuses an invalid email with an error toast and submits nothing', () => {
    const submitted: CreateUserInput[] = [];
    fixture.componentInstance.submitted.subscribe((input) => submitted.push(input));
    fixture.componentInstance.email.set('not-an-email');

    fixture.componentInstance.submit();

    expect(submitted).toHaveLength(0);
    expect(fixture.componentInstance.emailInvalid()).toBe(true);
    expect(show).toHaveBeenCalledWith('error', 'users.error.emailInvalid');
  });

  it('submits the trimmed email and the chosen role', () => {
    const submitted: CreateUserInput[] = [];
    fixture.componentInstance.submitted.subscribe((input) => submitted.push(input));
    fixture.componentInstance.email.set('  ana@example.com ');
    fixture.componentInstance.role.set('ADMIN');

    fixture.componentInstance.submit();

    expect(submitted).toEqual([{ email: 'ana@example.com', role: 'ADMIN' }]);
  });

  it('marks the email when the server reports it is already in use', () => {
    fixture.componentRef.setInput('emailTaken', true);
    fixture.detectChanges();

    expect(fixture.componentInstance.emailInvalid()).toBe(true);
  });

  it('asks before closing when the form has values', () => {
    fixture.componentInstance.email.set('ana@example.com');
    fixture.componentInstance.requestClose();

    expect(fixture.componentInstance.confirmOpen()).toBe(true);
    expect(fixture.componentInstance.visible()).toBe(true);
  });

  it('closes without asking when the form is empty', () => {
    fixture.componentInstance.requestClose();

    expect(fixture.componentInstance.visible()).toBe(false);
  });
});
