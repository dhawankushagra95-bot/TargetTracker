import { CellClickedEvent, ColDef, ValueFormatterParams } from 'ag-grid-community';

// Settings used by every table column.
export const DEFAULT_COLUMN: ColDef = { sortable: true, filter: true, resizable: true, flex: 1, minWidth: 130 };

// Shows a date as "4 Jul 2026".
export const formatDate = (params: ValueFormatterParams) =>
  new Date(params.value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// A coloured Low / Medium / High label.
export const RISK_COLUMN: ColDef = {
  field: 'risk',
  headerName: 'Risk',
  cellRenderer: (params: { value: string }) => `<span class="badge ${params.value.toLowerCase()}">${params.value}</span>`,
};

// The Edit and Delete buttons.
export const ACTIONS_COLUMN: ColDef = {
  colId: 'actions',
  headerName: 'Actions',
  sortable: false,
  filter: false,
  cellRenderer: () =>
    '<button type="button" class="link" data-action="edit">Edit</button> ' +
    '<button type="button" class="link danger" data-action="delete">Delete</button>',
};

// Tells which button was clicked: "edit", "delete" or nothing.
export function clickedAction(event: CellClickedEvent) {
  return (event.event?.target as HTMLElement).dataset['action'];
}
