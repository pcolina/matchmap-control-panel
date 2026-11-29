import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import * as icons from '@ng-icons/tabler-icons';
import { provideTranslateService, TranslateLoader, TranslateService } from '@ngx-translate/core';
import { beforeEach, describe, expect, it } from 'vitest';
import { catalogueLoader } from '../../../../core/i18n/catalogues';
import { MasterRow } from '../../master-rows';
import { MasterTable } from './master-table';

const cities = (count: number): MasterRow[] =>
  Array.from({ length: count }, (_, index) => ({
    id: String(index),
    country: index % 2 ? 'Spain' : 'France',
    city: index < 12 ? `Madrid ${index}` : `Lyon ${index}`,
    latitude: index,
    longitude: -index,
  }));

const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 400));

describe('MasterTable', () => {
  let fixture: ComponentFixture<MasterTable>;
  const columns = ['country', 'city', 'latitude', 'longitude'];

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
    fixture = TestBed.createComponent(MasterTable);
    fixture.componentRef.setInput('columns', columns);
  });

  const host = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => host().textContent ?? '';
  const bodyRows = (): HTMLElement[] =>
    Array.from(host().querySelectorAll<HTMLElement>('tbody tr')).filter(
      (row) => !row.querySelector('.master-table__empty'),
    );

  const render = async (rows: MasterRow[]): Promise<void> => {
    fixture.componentRef.setInput('rows', rows);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  const typeInFilter = async (label: string, value: string): Promise<void> => {
    const filter = host().querySelector<HTMLInputElement>(`input[aria-label="${label}"]`);
    expect(filter).not.toBeNull();
    filter!.value = value;
    filter!.dispatchEvent(new Event('input'));
    await settle();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };

  it('shows the header and the empty message when the master has no rows', async () => {
    await render([]);
    expect(text()).toContain('No data in this master table');
    expect(text()).toContain('Country');
    expect(bodyRows()).toHaveLength(0);
  });

  it('paginates 10 rows by default', async () => {
    await render(cities(15));
    expect(bodyRows()).toHaveLength(10);
  });

  it('filters all rows, not only the visible page', async () => {
    await render(cities(15));
    await typeInFilter('Filter by City', 'lyon');
    expect(bodyRows()).toHaveLength(3);
    expect(text()).not.toContain('Madrid');
  });

  it('shows the no-match message when filters match nothing', async () => {
    await render(cities(3));
    await typeInFilter('Filter by City', 'nowhere');
    expect(text()).toContain('No results match the filters');
  });

  it('disables the toolbar and the row action buttons', async () => {
    await render(cities(2));
    const buttons = Array.from(
      host().querySelectorAll<HTMLButtonElement>(
        '.master-table__toolbar button, .master-table__actions button',
      ),
    );
    expect(buttons.length).toBeGreaterThan(0);
    for (const button of buttons) {
      expect(button.disabled).toBe(true);
      expect(button.getAttribute('aria-label')).toBeTruthy();
    }
  });

  it('shows only the row actions listed for the master', async () => {
    fixture.componentRef.setInput('actions', ['edit', 'delete']);
    await render(cities(2));

    const labels = Array.from(
      host().querySelectorAll<HTMLButtonElement>('.master-table__actions button'),
    )
      .slice(0, 2)
      .map((button) => button.getAttribute('aria-label'));
    expect(labels).toEqual(['Edit', 'Delete']);
    expect(text()).not.toContain('View details');
  });

  it('keeps the create button disabled unless the master enables it', async () => {
    await render(cities(2));
    const create = host().querySelector<HTMLButtonElement>(
      '.master-table__toolbar button[aria-label="Create record"]',
    );
    expect(create?.disabled).toBe(true);
  });

  it('emits create when the enabled create button is pressed', async () => {
    const emitted: void[] = [];
    fixture.componentInstance.create.subscribe(() => emitted.push(undefined));
    fixture.componentRef.setInput('createEnabled', true);
    await render(cities(2));

    const create = host().querySelector<HTMLButtonElement>(
      '.master-table__toolbar button[aria-label="Create record"]',
    );
    expect(create?.disabled).toBe(false);
    create?.click();

    expect(emitted).toHaveLength(1);
  });

  describe('inline edit', () => {
    const prohibited: MasterRow[] = [
      { id: '1', word: 'Ejemplo', category: 'HATE', language: 'es', active: true },
      { id: '2', word: 'Other', category: 'VIOLENCE', language: 'en', active: false },
    ];
    const wordColumns = ['word', 'category', 'language', 'active'];

    const editable = async (): Promise<void> => {
      fixture.componentRef.setInput('columns', wordColumns);
      fixture.componentRef.setInput('actions', ['edit', 'delete']);
      fixture.componentRef.setInput('editable', true);
      await render(prohibited);
    };

    const rowButton = (index: number, label: string): HTMLButtonElement | null =>
      bodyRows()[index]?.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`) ?? null;

    const editedWord = (): HTMLInputElement | null =>
      host().querySelector<HTMLInputElement>('.master-table__edit-word');

    const typeWord = (value: string): void => {
      const input = editedWord();
      expect(input).not.toBeNull();
      input!.value = value;
      input!.dispatchEvent(new Event('input'));
    };

    it('shows the four editable fields with the saved values when edit is pressed', async () => {
      await editable();

      rowButton(0, 'Edit')!.click();
      fixture.detectChanges();

      expect(fixture.componentInstance.editingId()).toBe('1');
      expect(editedWord()?.value).toBe('Ejemplo');
      expect(bodyRows()[0].querySelectorAll('p-select')).toHaveLength(3);
    });

    it('restores the row and emits nothing when cancel is pressed', async () => {
      await editable();
      const saved: MasterRow[] = [];
      fixture.componentInstance.save.subscribe((row) => saved.push(row));
      rowButton(0, 'Edit')!.click();
      fixture.detectChanges();
      typeWord('changed');

      rowButton(0, 'Cancel')!.click();
      fixture.detectChanges();

      expect(fixture.componentInstance.editingId()).toBeNull();
      expect(saved).toHaveLength(0);
      expect(bodyRows()[0].textContent).toContain('Ejemplo');
    });

    it('replaces the draft with the other row without a message when edit is pressed on it', async () => {
      await editable();
      rowButton(0, 'Edit')!.click();
      fixture.detectChanges();
      typeWord('changed');

      rowButton(1, 'Edit')!.click();
      fixture.detectChanges();

      expect(fixture.componentInstance.editingId()).toBe('2');
      expect(editedWord()?.value).toBe('Other');
      expect(bodyRows()[0].textContent).toContain('Ejemplo');
      expect(bodyRows()[0].textContent).not.toContain('changed');
    });

    it('emits the draft with every changed value when save is pressed', async () => {
      await editable();
      const saved: MasterRow[] = [];
      fixture.componentInstance.save.subscribe((row) => saved.push(row));
      rowButton(0, 'Edit')!.click();
      fixture.detectChanges();
      typeWord('Nueva');
      fixture.componentInstance.setDraft('active', false);

      rowButton(0, 'Save')!.click();

      expect(saved).toEqual([
        { id: '1', word: 'Nueva', category: 'HATE', language: 'es', active: false },
      ]);
    });

    it('shows save and cancel on the edited row only', async () => {
      await editable();
      rowButton(0, 'Edit')!.click();
      fixture.detectChanges();

      expect(rowButton(0, 'Save')).not.toBeNull();
      expect(rowButton(0, 'Cancel')).not.toBeNull();
      expect(rowButton(0, 'Edit')).toBeNull();
      expect(rowButton(1, 'Edit')).not.toBeNull();
    });

    it('uses small edit controls so the edited row keeps the height of the others', async () => {
      await editable();

      rowButton(0, 'Edit')!.click();
      fixture.detectChanges();

      const row = bodyRows()[0];
      expect(row.querySelector('.p-inputtext-sm')).not.toBeNull();
      expect(row.querySelectorAll('.p-select-sm')).toHaveLength(3);
    });

    it('keeps the column widths fixed, so editing a row does not move the table', async () => {
      await editable();
      const table = host().querySelector<HTMLTableElement>('table');
      expect(table?.style.tableLayout).toBe('fixed');

      rowButton(0, 'Edit')!.click();
      fixture.detectChanges();

      expect(host().querySelector<HTMLTableElement>('table')?.style.tableLayout).toBe('fixed');
    });

    it('ends the edit when a filter hides the edited row', async () => {
      await editable();
      rowButton(0, 'Edit')!.click();
      fixture.detectChanges();

      await typeInFilter('Filter by Word', 'other');

      expect(fixture.componentInstance.editingId()).toBeNull();
    });
  });
});
