import {
  Badge,
  Button,
  Card,
  CrudListPage,
  ThemeProvider,
  useTheme,
} from '@ui-construction-library/core';
import { useState } from 'react';
import { AuthExample } from './examples/auth/AuthExample';
import { DashboardExample } from './examples/dashboard/DashboardExample';
import { SettingsExample } from './examples/settings/SettingsExample';
import { ButtonsPage } from './pages/ButtonsPage';
import { FormsPage } from './pages/FormsPage';
import { ModalsPage } from './pages/ModalsPage';
import { TablesPage } from './pages/TablesPage';

type PlaygroundTab =
  | 'workbench'
  | 'crud'
  | 'buttons'
  | 'forms'
  | 'modals'
  | 'tables'
  | 'auth'
  | 'dashboard'
  | 'settings';

const TABS: Array<{ id: PlaygroundTab; label: string }> = [
  { id: 'workbench', label: 'Workbench' },
  { id: 'crud', label: 'CRUD List' },
  { id: 'buttons', label: 'Buttons' },
  { id: 'forms', label: 'Forms' },
  { id: 'modals', label: 'Modals' },
  { id: 'tables', label: 'Tables' },
  { id: 'auth', label: 'Auth Example' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'settings', label: 'Settings' },
];

const CRUD_SAMPLE_ROWS = [
  {
    id: 'mod-1',
    name: 'Core Buttons & Inputs',
    status: 'active',
    owner: 'Design System',
  },
  {
    id: 'mod-2',
    name: 'Terminal UI Kit',
    status: 'active',
    owner: 'Workspace',
  },
  {
    id: 'mod-3',
    name: 'Billing Checkout Drawer',
    status: 'draft',
    owner: 'Payments',
  },
];

function InteractiveWorkbench() {
  const [variant, setVariant] = useState<
    'default' | 'secondary' | 'outline' | 'ghost'
  >('default');
  const [size, setSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [disabled, setDisabled] = useState(false);
  const [copied, setCopied] = useState(false);

  const codeSnippet = `<Button variant="${variant}" size="${size}"${disabled ? ' disabled' : ''}>\n  Trigger Action\n</Button>`;

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(codeSnippet);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Live Prop Controls</h2>
          <Badge variant="info">Interactive</Badge>
        </div>
        <div className="space-y-3 text-sm">
          <div>
            <p className="mb-1.5 font-medium">Variant</p>
            <div className="flex flex-wrap gap-2">
              {(['default', 'secondary', 'outline', 'ghost'] as const).map(
                (v) => (
                  <Button
                    key={v}
                    size="sm"
                    variant={variant === v ? 'default' : 'outline'}
                    onClick={() => setVariant(v)}
                  >
                    {v}
                  </Button>
                )
              )}
            </div>
          </div>
          <div>
            <p className="mb-1.5 font-medium">Size</p>
            <div className="flex flex-wrap gap-2">
              {(['sm', 'md', 'lg'] as const).map((s) => (
                <Button
                  key={s}
                  size="sm"
                  variant={size === s ? 'default' : 'outline'}
                  onClick={() => setSize(s)}
                >
                  {s}
                </Button>
              ))}
            </div>
          </div>
          <div className="pt-1">
            <Button
              size="sm"
              variant={disabled ? 'default' : 'outline'}
              onClick={() => setDisabled((prev) => !prev)}
            >
              {disabled ? 'Disabled: true' : 'Disabled: false'}
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Preview & JSX</h2>
          <Button size="sm" variant="outline" onClick={handleCopy}>
            {copied ? 'Copied' : 'Copy JSX'}
          </Button>
        </div>
        <div
          className="flex min-h-24 items-center justify-center rounded-md border p-6"
          style={{ borderColor: 'var(--ucl-color-border, #e5e7eb)' }}
        >
          <Button variant={variant} size={size} disabled={disabled}>
            Trigger Action
          </Button>
        </div>
        <pre
          className="overflow-x-auto rounded-md border p-3 text-xs"
          style={{
            backgroundColor: 'var(--ucl-color-muted, #f3f4f6)',
            borderColor: 'var(--ucl-color-border, #e5e7eb)',
          }}
        >
          <code>{codeSnippet}</code>
        </pre>
      </Card>
    </div>
  );
}

function CrudListDemo() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const visible = CRUD_SAMPLE_ROWS.filter(
    (row) =>
      (filter === 'all' || row.status === filter) &&
      row.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <CrudListPage
      title="Modules Directory"
      description="Interactive CrudListPage template preview."
      createLabel="New module"
      onCreateClick={() => {}}
      searchValue={search}
      onSearchChange={setSearch}
      filters={[
        { id: 'all', label: 'All', count: CRUD_SAMPLE_ROWS.length },
        { id: 'active', label: 'Active', count: 2 },
        { id: 'draft', label: 'Draft', count: 1 },
      ]}
      activeFilterId={filter}
      onFilterChange={setFilter}
      selectedCount={selectedIds.length}
      onClearSelection={() => setSelectedIds([])}
      isEmpty={visible.length === 0}
      pagination={{
        page,
        pageSize: 10,
        totalItems: visible.length,
        onPageChange: setPage,
      }}
    >
      <div className="divide-y">
        {visible.map((row) => (
          <div
            key={row.id}
            className="flex items-center justify-between px-4 py-3 text-sm"
          >
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedIds.includes(row.id)}
                onChange={() => toggleRow(row.id)}
              />
              <span className="font-medium">{row.name}</span>
            </label>
            <Badge variant={row.status === 'active' ? 'success' : 'warning'}>
              {row.status}
            </Badge>
          </div>
        ))}
      </div>
    </CrudListPage>
  );
}

function PlaygroundShell() {
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<PlaygroundTab>('workbench');

  return (
    <div className="min-h-screen p-6 space-y-6">
      <header
        className="flex flex-wrap items-center justify-between gap-4 border-b pb-4"
        style={{ borderColor: 'var(--ucl-color-border, #e5e7eb)' }}
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            UI Construction Library Playground
          </h1>
          <p className="text-sm opacity-75">
            Interactive component workbench, templates, and theme switcher.
          </p>
        </div>
        <fieldset
          className="m-0 flex items-center gap-2 border-0 p-0"
          aria-label="Theme switcher"
        >
          {(['light', 'dark', 'neutral'] as const).map((t) => (
            <Button
              key={t}
              size="sm"
              variant={theme === t ? 'default' : 'outline'}
              onClick={() => setTheme(t)}
            >
              {t}
            </Button>
          ))}
        </fieldset>
      </header>

      <nav aria-label="Playground sections" className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Button
            key={tab.id}
            size="sm"
            variant={activeTab === tab.id ? 'default' : 'ghost'}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </Button>
        ))}
      </nav>

      <main>
        {activeTab === 'workbench' && <InteractiveWorkbench />}
        {activeTab === 'crud' && <CrudListDemo />}
        {activeTab === 'buttons' && <ButtonsPage />}
        {activeTab === 'forms' && <FormsPage />}
        {activeTab === 'modals' && <ModalsPage />}
        {activeTab === 'tables' && <TablesPage />}
        {activeTab === 'auth' && <AuthExample />}
        {activeTab === 'dashboard' && <DashboardExample />}
        {activeTab === 'settings' && <SettingsExample />}
      </main>
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider defaultTheme="light">
      <PlaygroundShell />
    </ThemeProvider>
  );
}
