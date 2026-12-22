import type { ReactNode } from 'react';
import { cn } from '../../../utils';
import { Button } from '../../atoms/Button';
import { Input } from '../../atoms/Input';

export interface CrudListFilterOption {
  id: string;
  label: string;
  count?: number;
}

export interface CrudListPaginationConfig {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export interface CrudListPageProps {
  title: string;
  description?: string;
  createLabel?: string;
  onCreateClick?: () => void;
  headerActions?: ReactNode;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  filters?: CrudListFilterOption[];
  activeFilterId?: string;
  onFilterChange?: (filterId: string) => void;
  selectedCount?: number;
  bulkActions?: ReactNode;
  onClearSelection?: () => void;
  isEmpty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  pagination?: CrudListPaginationConfig;
  children?: ReactNode;
  className?: string;
}

/**
 * Accessible, token-driven CRUD list page template with search, filters,
 * bulk selection toolbar, empty state, and pagination controls.
 */
export function CrudListPage({
  title,
  description,
  createLabel = 'Create new',
  onCreateClick,
  headerActions,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search items...',
  filters,
  activeFilterId,
  onFilterChange,
  selectedCount = 0,
  bulkActions,
  onClearSelection,
  isEmpty = false,
  emptyTitle = 'No items found',
  emptyDescription = 'Try adjusting your search or filter criteria.',
  emptyAction,
  pagination,
  children,
  className,
}: CrudListPageProps) {
  const totalPages = pagination
    ? Math.max(
        1,
        Math.ceil(pagination.totalItems / Math.max(1, pagination.pageSize))
      )
    : 1;

  return (
    <section
      aria-label={title}
      className={cn('space-y-4', className)}
      style={{
        color: 'var(--foreground)',
      }}
    >
      <header
        className="flex flex-wrap items-start justify-between gap-4 border-b pb-4"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {description && (
            <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
              {description}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {headerActions}
          {onCreateClick && (
            <Button variant="default" onClick={onCreateClick}>
              {createLabel}
            </Button>
          )}
        </div>
      </header>

      {(onSearchChange || (filters && filters.length > 0)) && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {onSearchChange && (
            <search className="w-full max-w-sm">
              <Input
                type="search"
                aria-label={searchPlaceholder}
                placeholder={searchPlaceholder}
                value={searchValue ?? ''}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </search>
          )}
          {filters && filters.length > 0 && (
            <fieldset
              aria-label="List filters"
              className="m-0 flex flex-wrap items-center gap-2 border-0 p-0"
            >
              {filters.map((filter) => {
                const active = filter.id === activeFilterId;
                return (
                  <Button
                    key={filter.id}
                    type="button"
                    size="sm"
                    variant={active ? 'default' : 'outline'}
                    aria-pressed={active}
                    onClick={() => onFilterChange?.(filter.id)}
                  >
                    {filter.label}
                    {filter.count !== undefined ? ` (${filter.count})` : ''}
                  </Button>
                );
              })}
            </fieldset>
          )}
        </div>
      )}

      {selectedCount > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border px-4 py-2.5"
          style={{
            backgroundColor: 'var(--card)',
            borderColor: 'var(--border)',
          }}
        >
          <span className="text-sm font-medium">{selectedCount} selected</span>
          <div className="flex flex-wrap items-center gap-2">
            {bulkActions}
            {onClearSelection && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={onClearSelection}
              >
                Clear selection
              </Button>
            )}
          </div>
        </div>
      )}

      <div
        className="rounded-md border"
        style={{
          backgroundColor: 'var(--card)',
          borderColor: 'var(--border)',
        }}
      >
        {isEmpty ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <h2 className="text-base font-semibold">{emptyTitle}</h2>
            {emptyDescription && (
              <p
                className="mt-1 max-w-md text-sm"
                style={{ color: 'var(--muted-foreground)' }}
              >
                {emptyDescription}
              </p>
            )}
            {emptyAction && <div className="mt-4">{emptyAction}</div>}
          </div>
        ) : (
          children
        )}
      </div>

      {pagination && (
        <nav
          aria-label="Pagination"
          className="flex flex-wrap items-center justify-between gap-3 pt-1 text-sm"
        >
          <span style={{ color: 'var(--muted-foreground)' }}>
            Page {pagination.page} of {totalPages} ({pagination.totalItems}{' '}
            items)
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-label="Previous page"
              disabled={pagination.page <= 1}
              onClick={() => pagination.onPageChange(pagination.page - 1)}
            >
              Previous
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-label="Next page"
              disabled={pagination.page >= totalPages}
              onClick={() => pagination.onPageChange(pagination.page + 1)}
            >
              Next
            </Button>
          </div>
        </nav>
      )}
    </section>
  );
}
