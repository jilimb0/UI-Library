import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CrudListPage } from './CrudListPage';

describe('CrudListPage', () => {
  it('renders title, description, create CTA, and table/list children', () => {
    const onCreateClick = vi.fn();
    render(
      <CrudListPage
        title="Team Members"
        description="Manage workspace access and roles."
        createLabel="Invite member"
        onCreateClick={onCreateClick}
      >
        <div>Rows content</div>
      </CrudListPage>
    );

    expect(
      screen.getByRole('heading', { name: 'Team Members' })
    ).toBeInTheDocument();
    expect(
      screen.getByText('Manage workspace access and roles.')
    ).toBeInTheDocument();
    expect(screen.getByText('Rows content')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Invite member' }));
    expect(onCreateClick).toHaveBeenCalledTimes(1);
  });

  it('handles search input and filter chip selection with aria-pressed', () => {
    const onSearchChange = vi.fn();
    const onFilterChange = vi.fn();

    render(
      <CrudListPage
        title="Invoices"
        searchValue=""
        onSearchChange={onSearchChange}
        searchPlaceholder="Search invoices..."
        filters={[
          { id: 'all', label: 'All', count: 12 },
          { id: 'paid', label: 'Paid', count: 8 },
        ]}
        activeFilterId="all"
        onFilterChange={onFilterChange}
      >
        <div>Table</div>
      </CrudListPage>
    );

    const searchInput = screen.getByPlaceholderText('Search invoices...');
    fireEvent.change(searchInput, { target: { value: 'INV-42' } });
    expect(onSearchChange).toHaveBeenCalledWith('INV-42');

    const allBtn = screen.getByRole('button', { name: /All/i });
    const paidBtn = screen.getByRole('button', { name: /Paid/i });
    expect(allBtn).toHaveAttribute('aria-pressed', 'true');
    expect(paidBtn).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(paidBtn);
    expect(onFilterChange).toHaveBeenCalledWith('paid');
  });

  it('displays bulk selection toolbar when selectedCount > 0 and clears selection', () => {
    const onClearSelection = vi.fn();
    render(
      <CrudListPage
        title="Orders"
        selectedCount={3}
        onClearSelection={onClearSelection}
        bulkActions={<button type="button">Archive selected</button>}
      >
        <div>Table</div>
      </CrudListPage>
    );

    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('3 selected');
    expect(
      screen.getByRole('button', { name: 'Archive selected' })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(onClearSelection).toHaveBeenCalledTimes(1);
  });

  it('renders empty state when isEmpty is true and paginates when configured', () => {
    const onPageChange = vi.fn();
    render(
      <CrudListPage
        title="Projects"
        isEmpty
        emptyTitle="No projects yet"
        emptyDescription="Create your first project to get started."
        pagination={{
          page: 2,
          pageSize: 10,
          totalItems: 35,
          onPageChange,
        }}
      >
        <div>Should not render</div>
      </CrudListPage>
    );

    expect(screen.getByText('No projects yet')).toBeInTheDocument();
    expect(screen.queryByText('Should not render')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPageChange).toHaveBeenCalledWith(3);

    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });
});
