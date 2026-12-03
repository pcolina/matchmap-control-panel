import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';
import * as icons from '@ng-icons/tabler-icons';
import { provideTranslateService, TranslateLoader } from '@ngx-translate/core';
import { Apollo } from 'apollo-angular';
import { beforeEach, describe, expect, it, MockInstance, vi } from 'vitest';
import { of, throwError } from 'rxjs';
import { catalogueLoader } from '../../../core/i18n/catalogues';
import { NotificationStore } from '../../../core/notifications/notification.store';
import { UserRecord } from '../users.model';
import { UsersPage } from './users.page';

const ana: UserRecord = {
  id: '1',
  email: 'ana@example.com',
  username: 'ana',
  role: 'USER',
  status: 'ACTIVE',
  createdAt: '2026-11-01T10:00:00Z',
};

const page = {
  items: [ana],
  page: 1,
  pageSize: 10,
  totalItems: 1,
  totalPages: 1,
};

const graphQLError = (code: string): unknown => ({
  graphQLErrors: [{ extensions: { code } }],
});

describe('UsersPage', () => {
  let fixture: ComponentFixture<UsersPage>;
  let mutate: ReturnType<typeof vi.fn>;
  let refetch: ReturnType<typeof vi.fn>;
  let show: MockInstance;

  beforeEach(() => {
    refetch = vi.fn().mockResolvedValue({});
    mutate = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideIcons(icons),
        provideTranslateService({
          fallbackLang: 'en',
          loader: { provide: TranslateLoader, useValue: catalogueLoader },
        }),
        {
          provide: Apollo,
          useValue: {
            watchQuery: () => ({ valueChanges: of({ data: { users: page } }), refetch }),
            mutate,
          },
        },
      ],
    });
    show = vi.spyOn(TestBed.inject(NotificationStore), 'show');
    fixture = TestBed.createComponent(UsersPage);
    fixture.detectChanges();
  });

  const page$ = (): UsersPage => fixture.componentInstance;

  it('loads the first page of users', () => {
    expect(page$().data()?.totalItems).toBe(1);
    expect(page$().data()?.items[0].email).toBe('ana@example.com');
  });

  it('refetches the page the table asks for', () => {
    page$().onPageChange({ page: 2, pageSize: 25 });

    expect(refetch).toHaveBeenCalledWith({ page: 2, pageSize: 25 });
    expect(page$().page()).toBe(2);
  });

  it('shows the temporary password once after a successful create', async () => {
    mutate.mockReturnValue(
      of({
        data: {
          createUser: { user: { ...ana, email: 'new@example.com' }, temporaryPassword: 'Abcdef1!' },
        },
      }),
    );

    await page$().create({ email: 'new@example.com', role: 'USER' });

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ variables: { input: { email: 'new@example.com', role: 'USER' } } }),
    );
    expect(page$().temporaryPassword()).toBe('Abcdef1!');
    expect(page$().createOpen()).toBe(false);
    expect(show).toHaveBeenCalledWith('info', 'users.create.success');
  });

  it('clears the password when its popup closes', async () => {
    mutate.mockReturnValue(
      of({ data: { createUser: { user: ana, temporaryPassword: 'Abcdef1!' } } }),
    );
    await page$().create({ email: 'ana@example.com', role: 'USER' });

    page$().closePassword();

    expect(page$().temporaryPassword()).toBeNull();
  });

  it('marks the email and keeps the dialog open when the email is taken', async () => {
    mutate.mockReturnValue(throwError(() => graphQLError('EMAIL_TAKEN')));

    await page$().create({ email: 'ana@example.com', role: 'USER' });

    expect(page$().emailTaken()).toBe(true);
    expect(page$().temporaryPassword()).toBeNull();
    expect(show).toHaveBeenCalledWith('error', 'users.error.emailTaken');
  });

  it('saves a changed role', async () => {
    mutate.mockReturnValue(of({ data: { updateUser: { ...ana, role: 'ADMIN' } } }));

    await page$().saveRole({ user: ana, role: 'ADMIN' });

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ variables: { id: '1', input: { role: 'ADMIN' } } }),
    );
    expect(show).toHaveBeenCalledWith('info', 'users.edit.success');
  });

  it('shows the self-change error when the API refuses a self demotion', async () => {
    mutate.mockReturnValue(throwError(() => graphQLError('SELF_CHANGE_NOT_ALLOWED')));

    await page$().saveRole({ user: ana, role: 'USER' });

    expect(show).toHaveBeenCalledWith('error', 'users.error.selfChange');
  });

  it('deactivates the confirmed user with status INACTIVE', async () => {
    mutate.mockReturnValue(of({ data: { updateUser: { ...ana, status: 'INACTIVE' } } }));
    page$().deactivateTarget.set(ana);

    await page$().confirmDeactivate();

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ variables: { id: '1', input: { status: 'INACTIVE' } } }),
    );
    expect(page$().deactivateTarget()).toBeNull();
    expect(show).toHaveBeenCalledWith('info', 'users.deactivate.success');
  });

  it('keeps the confirmation open when deactivation is forbidden', async () => {
    mutate.mockReturnValue(
      throwError(() => ({ graphQLErrors: [{ extensions: { classification: 'FORBIDDEN' } }] })),
    );
    page$().deactivateTarget.set(ana);

    await page$().confirmDeactivate();

    expect(page$().deactivateTarget()).toEqual(ana);
    expect(show).toHaveBeenCalledWith('error', 'users.error.forbidden');
  });

  it('reactivates an inactive user with status ACTIVE only', async () => {
    const inactive: UserRecord = { ...ana, status: 'INACTIVE' };
    mutate.mockReturnValue(of({ data: { updateUser: { ...ana, status: 'ACTIVE' } } }));

    await page$().reactivate(inactive);

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ variables: { id: '1', input: { status: 'ACTIVE' } } }),
    );
    expect(show).toHaveBeenCalledWith('info', 'users.reactivate.success');
  });

  it('keeps the inactive status and shows the forbidden error when reactivation is forbidden', async () => {
    mutate.mockReturnValue(
      throwError(() => ({ graphQLErrors: [{ extensions: { classification: 'FORBIDDEN' } }] })),
    );

    await page$().reactivate({ ...ana, status: 'INACTIVE' });

    expect(show).toHaveBeenCalledWith('error', 'users.error.forbidden');
    expect(refetch).not.toHaveBeenCalled();
  });

  it('shows the not-found error and refetches the page when the account no longer exists', async () => {
    mutate.mockReturnValue(throwError(() => graphQLError('NOT_FOUND')));

    await page$().reactivate({ ...ana, status: 'INACTIVE' });

    expect(show).toHaveBeenCalledWith('error', 'users.error.notFound');
    expect(refetch).toHaveBeenCalledWith({ page: 1, pageSize: 10 });
  });
});
