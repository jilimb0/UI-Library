import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Button } from '../../atoms/Button';
import { CrudListPage } from './CrudListPage';

const meta: Meta<typeof CrudListPage> = {
  title: 'Templates/CrudListPage',
  component: CrudListPage,
};

export default meta;
type Story = StoryObj<typeof CrudListPage>;

const SAMPLE_ITEMS = [
  { id: '1', name: 'Design Tokens Pipeline', status: 'active', owner: 'Core' },
  { id: '2', name: 'Checkout Flow Modal', status: 'draft', owner: 'Payments' },
  { id: '3', name: 'Analytics DataTable', status: 'active', owner: 'Insights' },
];

export const Default: Story = {
  render: () => {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');
    const [page, setPage] = useState(1);

    const visible = SAMPLE_ITEMS.filter(
      (item) =>
        (filter === 'all' || item.status === filter) &&
        item.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
      <CrudListPage
        title="Workspace Modules"
        description="Search, filter, and manage published UI modules."
        createLabel="New module"
        onCreateClick={() => {}}
        searchValue={search}
        onSearchChange={setSearch}
        filters={[
          { id: 'all', label: 'All', count: SAMPLE_ITEMS.length },
          { id: 'active', label: 'Active', count: 2 },
          { id: 'draft', label: 'Draft', count: 1 },
        ]}
        activeFilterId={filter}
        onFilterChange={setFilter}
        isEmpty={visible.length === 0}
        emptyAction={
          <Button variant="outline" onClick={() => setSearch('')}>
            Reset search
          </Button>
        }
        pagination={{
          page,
          pageSize: 10,
          totalItems: visible.length,
          onPageChange: setPage,
        }}
      >
        <div className="divide-y">
          {visible.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between px-4 py-3 text-sm"
            >
              <span>{item.name}</span>
              <span className="opacity-70">{item.owner}</span>
            </div>
          ))}
        </div>
      </CrudListPage>
    );
  },
};
