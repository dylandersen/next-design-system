import { Fragment, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Button } from '../primitives/Button';

export interface TableColumn<T> {
  id: string;
  header: string;
  align?: 'left' | 'right';
  sortable?: boolean;
  accessor: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
}

export interface TableProps<T extends { id: string }> {
  columns: TableColumn<T>[];
  rows: T[];
  caption?: string;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  renderExpanded?: (row: T) => ReactNode;
  pendingIds?: string[];
  failedIds?: string[];
  emptyMessage?: string;
  className?: string;
}

export function Table<T extends { id: string }>({
  columns,
  rows,
  caption,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  renderExpanded,
  pendingIds = [],
  failedIds = [],
  emptyMessage = 'No rows match the current filter.',
  className,
}: TableProps<T>) {
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleSort = (colId: string) => {
    if (sortCol === colId) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(colId);
      setSortDir('asc');
    }
  };

  const sortedRows = (() => {
    if (!sortCol) return rows;
    const col = columns.find((c) => c.id === sortCol);
    if (!col || !col.sortValue) return rows;
    return [...rows].sort((a, b) => {
      const av = col.sortValue!(a);
      const bv = col.sortValue!(b);
      if (av === bv) return 0;
      const cmp = av > bv ? 1 : -1;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  })();

  const allSelected = rows.length > 0 && rows.every((r) => selectedIds.includes(r.id));

  const toggleAll = () => {
    if (!onSelectionChange) return;
    onSelectionChange(allSelected ? [] : rows.map((r) => r.id));
  };

  const toggleRow = (id: string) => {
    if (!onSelectionChange) return;
    onSelectionChange(
      selectedIds.includes(id) ? selectedIds.filter((x) => x !== id) : [...selectedIds, id],
    );
  };

  const colSpan = columns.length + (selectable ? 1 : 0) + (renderExpanded ? 1 : 0);

  return (
    <div className={['sf-table-wrap', className].filter(Boolean).join(' ')}>
      <table className="sf-table">
        {caption ? <caption className="sf-sr-only">{caption}</caption> : null}
        <thead>
          <tr>
            {selectable ? (
              <th className="sf-table__check-col">
                <input
                  type="checkbox"
                  aria-label="Select all rows"
                  checked={allSelected}
                  onChange={toggleAll}
                />
              </th>
            ) : null}
            {renderExpanded ? <th className="sf-table__exp-col" aria-label="Expand" /> : null}
            {columns.map((col) => (
              <th
                key={col.id}
                data-align={col.align ?? 'left'}
                aria-sort={
                  sortCol === col.id ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined
                }
              >
                {col.sortable ? (
                  <button
                    type="button"
                    className="sf-table__sort-btn"
                    onClick={() => toggleSort(col.id)}
                  >
                    <span>{col.header}</span>
                    {sortCol === col.id ? (
                      sortDir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} />
                    ) : null}
                  </button>
                ) : (
                  col.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedRows.length === 0 ? (
            <tr>
              <td colSpan={colSpan} className="sf-table__empty">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sortedRows.map((row) => {
              const selected = selectedIds.includes(row.id);
              const expanded = expandedId === row.id;
              const pending = pendingIds.includes(row.id);
              const failed = failedIds.includes(row.id);
              return (
                <Fragment key={row.id}>
                  <tr
                    data-selected={selected ? 'true' : undefined}
                    data-pending={pending ? 'true' : undefined}
                    data-failed={failed ? 'true' : undefined}
                  >
                    {selectable ? (
                      <td className="sf-table__check-col">
                        <input
                          type="checkbox"
                          aria-label={`Select row ${row.id}`}
                          checked={selected}
                          onChange={() => toggleRow(row.id)}
                        />
                      </td>
                    ) : null}
                    {renderExpanded ? (
                      <td className="sf-table__exp-col">
                        <button
                          type="button"
                          className="sf-table__exp-btn"
                          aria-expanded={expanded}
                          aria-label={`Toggle details for ${row.id}`}
                          onClick={() => setExpandedId(expanded ? null : row.id)}
                        >
                          <ChevronDown size={13} data-open={expanded ? 'true' : undefined} />
                        </button>
                      </td>
                    ) : null}
                    {columns.map((col) => (
                      <td key={col.id} data-align={col.align ?? 'left'}>
                        {col.accessor(row)}
                      </td>
                    ))}
                  </tr>
                  {renderExpanded && expanded ? (
                    <tr key={`${row.id}-expanded`} className="sf-table__expanded-row">
                      <td colSpan={colSpan}>{renderExpanded(row)}</td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export interface TableToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  placeholder?: string;
  filters?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function TableToolbar({
  query,
  onQueryChange,
  placeholder = 'Filter records',
  filters,
  actions,
  className,
}: TableToolbarProps) {
  return (
    <div className={['sf-table-toolbar', className].filter(Boolean).join(' ')}>
      <div className="sf-table-toolbar__left">
        <div className="sf-table-toolbar__search">
          <Search size={13} aria-hidden="true" />
          <input
            type="search"
            className="sf-table-toolbar__input"
            aria-label={placeholder}
            placeholder={placeholder}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />
        </div>
        {filters}
      </div>
      {actions ? <div className="sf-table-toolbar__actions">{actions}</div> : null}
    </div>
  );
}

export interface TableBarProps {
  selectedCount: number;
  onClear: () => void;
  actions: ReactNode;
  className?: string;
}

export function TableBar({ selectedCount, onClear, actions, className }: TableBarProps) {
  if (selectedCount === 0) return null;
  return (
    <div className={['sf-table-bar', className].filter(Boolean).join(' ')} role="region" aria-label="Bulk actions">
      <div className="sf-table-bar__left">
        <strong>{selectedCount} selected</strong>
        <Button variant="ghost" size="xs" onClick={onClear}>
          Clear selection
        </Button>
      </div>
      <div className="sf-table-bar__actions">{actions}</div>
    </div>
  );
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems?: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
  className,
}: PaginationProps) {
  return (
    <nav className={['sf-pagination', className].filter(Boolean).join(' ')} aria-label="Pagination">
      <span className="sf-pagination__info">
        Page {page} of {totalPages}
        {totalItems !== undefined ? ` (${totalItems} items)` : ''}
      </span>
      <div className="sf-pagination__controls">
        <Button
          variant="outline"
          size="xs"
          icon={<ChevronLeft size={13} />}
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="xs"
          iconRight={<ChevronRight size={13} />}
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}

export interface SavedViewItem {
  id: string;
  label: string;
  count?: number;
}

export interface SavedViewsProps {
  views: SavedViewItem[];
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}

export function SavedViews({ views, activeId, onSelect, className }: SavedViewsProps) {
  return (
    <div className={['sf-saved-views', className].filter(Boolean).join(' ')} role="tablist" aria-label="Saved views">
      {views.map((view) => {
        const active = view.id === activeId;
        return (
          <button
            key={view.id}
            type="button"
            role="tab"
            aria-selected={active}
            className="sf-saved-views__item"
            data-active={active ? 'true' : undefined}
            onClick={() => onSelect(view.id)}
          >
            <span>{view.label}</span>
            {view.count !== undefined ? (
              <span className="sf-saved-views__count">{view.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
