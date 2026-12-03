import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Apollo } from 'apollo-angular';
import { TranslatePipe } from '@ngx-translate/core';
import { catchError, EMPTY, filter, firstValueFrom, map } from 'rxjs';
import { NotificationStore } from '../../../core/notifications/notification.store';
import { userErrorKey } from '../user-form';
import { graphQLErrorCode } from '../../../core/graphql/graphql-error';
import { UserCreateDialog } from '../components/user-create-dialog/user-create-dialog';
import { TemporaryPasswordDialog } from '../components/temporary-password-dialog/temporary-password-dialog';
import { UserDeactivateDialog } from '../components/user-deactivate-dialog/user-deactivate-dialog';
import { UsersTable } from '../components/users-table/users-table';
import {
  CREATE_USER_MUTATION,
  CreateUserData,
  CreateUserInput,
} from '../data/create-user.mutation';
import { USERS_QUERY, UsersData, UsersVariables } from '../data/users.query';
import {
  UPDATE_USER_MUTATION,
  UpdateUserData,
  UpdateUserInput,
  UpdateUserVariables,
} from '../data/update-user.mutation';
import { UserPageRecord, UserRecord, UserRole } from '../users.model';

const DEFAULT_PAGE_SIZE = 10;

@Component({
  selector: 'app-users-page',
  imports: [
    TemporaryPasswordDialog,
    TranslatePipe,
    UserCreateDialog,
    UserDeactivateDialog,
    UsersTable,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './users.page.html',
  styleUrl: './users.page.css',
})
export class UsersPage {
  private readonly apollo = inject(Apollo);
  private readonly notifications = inject(NotificationStore);

  private readonly list = this.apollo.watchQuery<UsersData, UsersVariables>({
    query: USERS_QUERY,
    variables: { page: 1, pageSize: DEFAULT_PAGE_SIZE },
  });

  private readonly loaded = toSignal(
    this.list.valueChanges.pipe(
      map((result) => result.data?.users),
      filter((page): page is UserPageRecord => page !== undefined),
      catchError((error: unknown) => {
        this.notifications.show('error', userErrorKey(error));
        return EMPTY;
      }),
    ),
    { initialValue: null },
  );

  readonly data = computed(() => this.loaded());
  readonly page = signal(1);
  readonly pageSize = signal(DEFAULT_PAGE_SIZE);

  readonly createOpen = signal(false);
  readonly creating = signal(false);
  readonly emailTaken = signal(false);
  readonly temporaryPassword = signal<string | null>(null);

  readonly deactivateTarget = signal<UserRecord | null>(null);
  readonly deactivating = signal(false);

  openCreate(): void {
    this.emailTaken.set(false);
    this.createOpen.set(true);
  }

  onPageChange(change: { page: number; pageSize: number }): void {
    this.page.set(change.page);
    this.pageSize.set(change.pageSize);
    void this.list.refetch({ page: change.page, pageSize: change.pageSize });
  }

  async create(input: CreateUserInput): Promise<void> {
    this.creating.set(true);
    this.emailTaken.set(false);
    try {
      const result = await firstValueFrom(
        this.apollo.mutate<CreateUserData, { input: CreateUserInput }>({
          mutation: CREATE_USER_MUTATION,
          variables: { input },
          refetchQueries: [this.refetchUsers()],
          awaitRefetchQueries: true,
        }),
      );
      this.createOpen.set(false);
      this.temporaryPassword.set(result.data?.createUser.temporaryPassword ?? null);
      this.notifications.show('info', 'users.create.success');
    } catch (error) {
      if (userErrorKey(error) === 'users.error.emailTaken') {
        this.emailTaken.set(true);
      }
      this.notifications.show('error', userErrorKey(error));
    } finally {
      this.creating.set(false);
    }
  }

  async saveRole(change: { user: UserRecord; role: UserRole }): Promise<void> {
    await this.update(change.user.id, { role: change.role }, 'users.edit.success');
  }

  async confirmDeactivate(): Promise<void> {
    const target = this.deactivateTarget();
    if (target === null || this.deactivating()) {
      return;
    }
    this.deactivating.set(true);
    try {
      const done = await this.update(target.id, { status: 'INACTIVE' }, 'users.deactivate.success');
      if (done) {
        this.deactivateTarget.set(null);
      }
    } finally {
      this.deactivating.set(false);
    }
  }

  async reactivate(user: UserRecord): Promise<void> {
    await this.update(user.id, { status: 'ACTIVE' }, 'users.reactivate.success');
  }

  closePassword(): void {
    this.temporaryPassword.set(null);
  }

  private async update(id: string, input: UpdateUserInput, successKey: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.apollo.mutate<UpdateUserData, UpdateUserVariables>({
          mutation: UPDATE_USER_MUTATION,
          variables: { id, input },
          refetchQueries: [this.refetchUsers()],
          awaitRefetchQueries: true,
        }),
      );
      this.notifications.show('info', successKey);
      return true;
    } catch (error) {
      if (graphQLErrorCode(error) === 'NOT_FOUND') {
        void this.list.refetch({ page: this.page(), pageSize: this.pageSize() });
      }
      this.notifications.show('error', userErrorKey(error));
      return false;
    }
  }

  private refetchUsers() {
    return { query: USERS_QUERY, variables: { page: this.page(), pageSize: this.pageSize() } };
  }
}
