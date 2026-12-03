import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import * as icons from '@ng-icons/tabler-icons';
import { provideTranslateService, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { catalogueLoader } from '../../../../core/i18n/catalogues';
import { USER_STATUSES, UserRecord } from '../../users.model';
import { UsersTable } from './users-table';

const users: UserRecord[] = [
  {
    id: '1',
    email: 'ana@example.com',
    username: 'ana',
    role: 'USER',
    status: 'ACTIVE',
    createdAt: '2026-11-01T10:00:00Z',
  },
  {
    id: '2',
    email: 'bo@example.com',
    username: 'bo',
    role: 'ADMIN',
    status: 'INACTIVE',
    createdAt: '2026-11-02T10:00:00Z',
  },
];

describe('UsersTable', () => {
  let fixture: ComponentFixture<UsersTable>;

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
    fixture = TestBed.createComponent(UsersTable);
    fixture.componentRef.setInput('users', users);
    fixture.componentRef.setInput('totalItems', users.length);
    fixture.detectChanges();
  });

  const host = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const bodyRows = (): HTMLElement[] =>
    Array.from(host().querySelectorAll<HTMLElement>('tbody tr')).filter(
      (row) => !row.querySelector('.users-table__empty'),
    );
  const rowButton = (index: number, label: string): HTMLButtonElement | null =>
    bodyRows()[index]?.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`) ?? null;

  it('shows the email, the role and the translated status of every user', () => {
    expect(bodyRows()).toHaveLength(2);
    expect(bodyRows()[0].textContent).toContain('ana@example.com');
    expect(bodyRows()[0].textContent).toContain('Active');
    expect(bodyRows()[1].textContent).toContain('Inactive');
  });

  it('has a label for every status the API returns', () => {
    const translate = TestBed.inject(TranslateService);
    for (const status of USER_STATUSES) {
      expect(translate.instant(`users.status.${status}`)).not.toBe(`users.status.${status}`);
    }
  });

  it('disables deactivation for an inactive user only', () => {
    expect(rowButton(0, 'Deactivate')?.disabled).toBe(false);
    expect(rowButton(1, 'Deactivate')?.disabled).toBe(true);
  });

  it('emits the new role when an edited role is saved', () => {
    const saved: { user: UserRecord; role: string }[] = [];
    fixture.componentInstance.roleSave.subscribe((change) => saved.push(change));

    rowButton(0, 'Edit role')!.click();
    fixture.detectChanges();
    fixture.componentInstance.draftRole.set('ADMIN');
    fixture.detectChanges();
    rowButton(0, 'Save')!.click();

    expect(saved).toEqual([{ user: users[0], role: 'ADMIN' }]);
  });

  it('emits nothing when the role is not changed', () => {
    const saved: unknown[] = [];
    fixture.componentInstance.roleSave.subscribe((change) => saved.push(change));

    rowButton(0, 'Edit role')!.click();
    fixture.detectChanges();
    rowButton(0, 'Save')!.click();

    expect(saved).toHaveLength(0);
  });

  it('restores the saved role when edit is cancelled', () => {
    rowButton(0, 'Edit role')!.click();
    fixture.detectChanges();
    fixture.componentInstance.draftRole.set('ADMIN');
    fixture.detectChanges();
    rowButton(0, 'Cancel')!.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.editingId()).toBeNull();
    expect(bodyRows()[0].textContent).toContain('USER');
  });

  it('emits the user when deactivate is pressed', () => {
    const targets: UserRecord[] = [];
    fixture.componentInstance.deactivate.subscribe((user) => targets.push(user));

    rowButton(0, 'Deactivate')!.click();

    expect(targets).toEqual([users[0]]);
  });

  it('offers reactivation for inactive users only', () => {
    expect(rowButton(0, 'Reactivate')).toBeNull();
    expect(rowButton(1, 'Reactivate')).not.toBeNull();
  });

  it('emits the user when reactivate is pressed', () => {
    const targets: UserRecord[] = [];
    fixture.componentInstance.reactivate.subscribe((user) => targets.push(user));

    rowButton(1, 'Reactivate')!.click();

    expect(targets).toEqual([users[1]]);
  });

  it('emits the create request from the toolbar', () => {
    let created = 0;
    fixture.componentInstance.create.subscribe(() => created++);

    host().querySelector<HTMLButtonElement>('button[aria-label="Create user"]')!.click();

    expect(created).toBe(1);
  });
});
