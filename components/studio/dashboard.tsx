'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  Plus,
  Search,
  Download,
  LogOut,
  ClipboardList,
  Users,
  CalendarClock,
  Archive,
  Trophy,
  Check,
  RotateCcw,
} from 'lucide-react';
import { logoutAction, updateOrderFlag } from '@/app/studio/actions';
import {
  formatMoney,
  itemsSummary,
  followupDate,
  followupDue,
  orderTotals,
  todayIndia,
  type OrderRecord,
  type ClientRecord,
} from '@/lib/crm';
import { formatPercent, marginPercent } from '@/lib/pricing';
import { OrderEditor } from './order-editor';

type View = 'orders' | 'clients' | 'followups' | 'archive';
type Period = 'all' | 'this-month' | 'last-month' | 'this-fy' | 'last-fy' | 'custom';

const periodLabels: Record<Period, string> = {
  all: 'All time',
  'this-month': 'This month',
  'last-month': 'Last month',
  'this-fy': 'This financial year',
  'last-fy': 'Last financial year',
  custom: 'Custom dates',
};

/** Date range for a preset. Indian financial year runs 1 April – 31 March. */
function periodRange(period: Period, today: string): [string, string] {
  const [year, month] = today.split('-').map(Number);
  const pad = (n: number) => String(n).padStart(2, '0');
  const monthEnd = (y: number, m: number) =>
    `${y}-${pad(m)}-${pad(new Date(Date.UTC(y, m, 0)).getUTCDate())}`;
  const fyStart = month >= 4 ? year : year - 1;
  switch (period) {
    case 'this-month':
      return [`${year}-${pad(month)}-01`, monthEnd(year, month)];
    case 'last-month': {
      const y = month === 1 ? year - 1 : year;
      const m = month === 1 ? 12 : month - 1;
      return [`${y}-${pad(m)}-01`, monthEnd(y, m)];
    }
    case 'this-fy':
      return [`${fyStart}-04-01`, `${fyStart + 1}-03-31`];
    case 'last-fy':
      return [`${fyStart - 1}-04-01`, `${fyStart}-03-31`];
    default:
      return ['', ''];
  }
}

export function Dashboard({
  orders,
  clients,
}: {
  orders: OrderRecord[];
  clients: ClientRecord[];
}) {
  const [view, setView] = useState<View>('orders');
  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState<Period>('all');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [status, setStatus] = useState('All statuses');
  const [editor, setEditor] = useState<OrderRecord | 'new' | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const today = todayIndia();
  const due = orders.filter((order) => followupDue(order, today));
  const visible = useMemo(
    () =>
      orders.filter((order) => {
        const matchesSearch =
          `${order.name} ${order.phone} ${order.organisation} ${order.title} ${order.items
            .map((item) => `${item.model_code} ${item.description}`)
            .join(' ')}`
            .toLowerCase()
            .includes(search.toLowerCase());
        return (
          matchesSearch &&
          Boolean(order.archived) === (view === 'archive') &&
          (!from || order.order_date >= from) &&
          (!to || order.order_date <= to) &&
          (status === 'All statuses' || order.status === status)
        );
      }),
    [orders, search, from, to, status, view],
  );
  const totals = orderTotals(visible);
  const titles = [...new Set(orders.map((order) => order.title))].sort();
  const nav = [
    { id: 'orders' as const, label: 'Orders', icon: ClipboardList },
    { id: 'clients' as const, label: 'Customers', icon: Users },
    { id: 'followups' as const, label: 'Follow-ups', icon: CalendarClock },
    { id: 'archive' as const, label: 'Archive', icon: Archive },
  ];

  function choosePeriod(next: Period) {
    setPeriod(next);
    if (next !== 'custom') {
      const [start, end] = periodRange(next, today);
      setFrom(start);
      setTo(end);
    }
  }

  function flag(order: OrderRecord, field: 'archived' | 'followup_done', value: boolean) {
    startTransition(async () => {
      try {
        const result = await updateOrderFlag(order.id, order.version, field, value);
        if (result.error) toast.error(result.error);
        else {
          toast.success(
            field === 'archived'
              ? value
                ? 'Order archived. You can restore it from Archive.'
                : 'Order restored'
              : value
                ? 'Follow-up marked as contacted'
                : 'Follow-up reopened',
          );
          router.refresh();
        }
      } catch {
        toast.error('Could not update. Refresh the page and try again.');
      }
    });
  }

  return (
    <div className="studio-shell">
      <aside className="studio-sidebar">
        <div className="studio-brand">
          <Trophy size={28} />
          <span>
            WADHWA<small>BUSINESS STUDIO</small>
          </span>
        </div>
        <nav aria-label="Workspace navigation">
          {nav.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? 'selected' : ''}
              aria-pressed={view === item.id}
              onClick={() => {
                setView(item.id);
                setSearch('');
                choosePeriod('all');
                setStatus('All statuses');
              }}
            >
              <item.icon size={19} />
              {item.label}
              {item.id === 'followups' && due.length > 0 && (
                <span className="nav-count">{due.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <p>Private staff workspace</p>
          <form action={logoutAction}>
            <button className="text-button">
              <LogOut size={16} /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="studio-main">
        <header className="studio-header">
          <div>
            <p className="eyebrow">YOUR BUSINESS, AT A GLANCE</p>
            <h1>
              {view === 'orders'
                ? 'Orders & overview'
                : view === 'clients'
                  ? 'Your customers'
                  : view === 'followups'
                    ? 'The next big moment'
                    : 'Archived orders'}
            </h1>
            <p className="muted">
              {view === 'followups'
                ? 'Keep the conversation going before the next tournament.'
                : view === 'clients'
                  ? 'Every relationship, and the orders behind it.'
                  : view === 'archive'
                    ? 'Restore an order whenever you need it.'
                    : 'From the first enquiry to the final handover.'}
            </p>
          </div>
          <div className="studio-header-actions">
            <a href="/studio/export" className="button button-outline button-small">
              <Download size={16} /> Export all
            </a>
            <button className="button button-small" onClick={() => setEditor('new')}>
              <Plus size={17} /> New order
            </button>
          </div>
        </header>
        {view === 'orders' && (
          <>
            <div className="stats-grid">
              {[
                ['Sales', formatMoney(totals.revenue), `${totals.count} orders`],
                ['Payments received', formatMoney(totals.paid), 'Total collected'],
                ['Outstanding', formatMoney(totals.outstanding), 'Remaining to collect'],
                ['Gross profit', formatMoney(totals.profit), 'Sales less costs'],
                [
                  'Profit margin',
                  formatPercent(totals.margin),
                  totals.costPending
                    ? `${totals.costPending} order${totals.costPending > 1 ? 's' : ''} with cost pending`
                    : 'Profit ÷ sales',
                ],
              ].map(([label, value, detail]) => (
                <article key={label}>
                  <p>{label}</p>
                  <strong>{value}</strong>
                  <small>{detail}</small>
                </article>
              ))}
            </div>
            <p className="stats-note">
              {periodLabels[period]}
              {from || to ? ` (${from || '…'} to ${to || '…'})` : ''}. Totals reflect your
              current filters. Cancelled and archived orders are excluded. Gross profit is
              before overheads and taxes not entered in costs
              {totals.costPending
                ? ', and is provisional where a cost is still pending'
                : ''}
              .
            </p>
            {due.length > 0 && (
              <button className="followup-alert" onClick={() => setView('followups')}>
                <CalendarClock size={21} />
                <span>
                  <strong>
                    {due.length} tournament follow-up{due.length !== 1 ? 's' : ''} due
                  </strong>
                  <small>Reconnect with your customers ahead of their next event.</small>
                </span>
                <span>View follow-ups</span>
              </button>
            )}
          </>
        )}
        {(view === 'orders' || view === 'archive') && (
          <section className="orders-panel">
            <div className="table-toolbar">
              <label className="studio-search">
                <Search size={18} />
                <input
                  aria-label="Search orders"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search customer, phone or order…"
                />
              </label>
              <select
                aria-label="Order period"
                value={period}
                onChange={(event) => choosePeriod(event.target.value as Period)}
              >
                {(Object.keys(periodLabels) as Period[]).map((key) => (
                  <option key={key} value={key}>
                    {periodLabels[key]}
                  </option>
                ))}
              </select>
              <label className="inline-label">
                From
                <input
                  type="date"
                  value={from}
                  onChange={(event) => {
                    setPeriod('custom');
                    setFrom(event.target.value);
                  }}
                />
              </label>
              <label className="inline-label">
                To
                <input
                  type="date"
                  value={to}
                  onChange={(event) => {
                    setPeriod('custom');
                    setTo(event.target.value);
                  }}
                />
              </label>
              <select
                aria-label="Filter order status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                {[
                  'All statuses',
                  'Confirmed',
                  'Designing',
                  'Production',
                  'Ready',
                  'Delivered',
                  'Cancelled',
                ].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
              {(from || to || search || status !== 'All statuses') && (
                <button
                  className="text-button"
                  onClick={() => {
                    choosePeriod('all');
                    setSearch('');
                    setStatus('All statuses');
                  }}
                >
                  Clear
                </button>
              )}
            </div>
            <div className="table-scroll">
              <table>
                <caption className="sr-only">
                  {view === 'archive' ? 'Archived' : 'Current'} customer orders
                </caption>
                <thead>
                  <tr>
                    <th>Customer & order</th>
                    <th>Order date</th>
                    <th>Status</th>
                    <th>Total / paid</th>
                    <th>Balance</th>
                    <th>Gross profit</th>
                    <th>Margin</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong>{order.name}</strong>
                        <span>{order.title}</span>
                        {order.items.length > 0 && (
                          <small className="order-items-summary">
                            {itemsSummary(order.items)}
                          </small>
                        )}
                        <small>
                          {order.quantity} pcs · {order.phone}
                        </small>
                      </td>
                      <td>
                        {order.order_date}
                        <small>
                          {order.event_date
                            ? `Event: ${order.event_date}`
                            : 'No event date'}
                        </small>
                      </td>
                      <td>
                        <span className={`status status-${order.status.toLowerCase()}`}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        {formatMoney(order.total_paise)}
                        <small>{formatMoney(order.paid_paise)} paid</small>
                      </td>
                      <td
                        className={
                          order.total_paise > order.paid_paise ? 'balance-due' : ''
                        }
                      >
                        {formatMoney(order.total_paise - order.paid_paise)}
                      </td>
                      <td>
                        {formatMoney(order.total_paise - order.cost_paise)}
                        {!!order.cost_pending && (
                          <small className="cost-pending">Cost pending</small>
                        )}
                      </td>
                      <td>
                        {formatPercent(
                          marginPercent(
                            order.total_paise,
                            order.total_paise - order.cost_paise,
                          ),
                        )}
                      </td>
                      <td>
                        <div className="row-actions">
                          {view === 'archive' ? (
                            <button
                              disabled={pending}
                              onClick={() => flag(order, 'archived', false)}
                            >
                              <RotateCcw size={14} /> Restore
                            </button>
                          ) : (
                            <>
                              <button onClick={() => setEditor(order)}>Edit</button>
                              <button
                                disabled={pending}
                                onClick={() => flag(order, 'archived', true)}
                                aria-label={`Archive order ${order.title} for ${order.name}`}
                              >
                                <Archive size={15} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!visible.length && (
              <div className="empty-state">
                <ClipboardList size={30} />
                <h3>
                  {orders.length
                    ? 'No orders match this view'
                    : 'Your first order starts here'}
                </h3>
                <p>
                  {orders.length
                    ? 'Clear your filters or switch to another view.'
                    : 'Add a customer and their order. Their details will be suggested next time.'}
                </p>
                {!orders.length && (
                  <button
                    className="button button-small"
                    onClick={() => setEditor('new')}
                  >
                    Add first order
                  </button>
                )}
              </div>
            )}
            <p className="table-footer">
              {visible.length} orders shown · Amounts in INR · Dates use India time
            </p>
          </section>
        )}
        {view === 'clients' && (
          <section>
            <label className="studio-search">
              <Search size={18} />
              <input
                aria-label="Search customers"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search customers…"
              />
            </label>
            <div className="clients-grid">
              {clients
                .filter((client) =>
                  `${client.name} ${client.phone} ${client.organisation}`
                    .toLowerCase()
                    .includes(search.toLowerCase()),
                )
                .map((client) => {
                  const history = orders.filter((order) => order.client_id === client.id);
                  const clientTotals = orderTotals(history);
                  return (
                    <article className="client-card" key={client.id}>
                      <div className="client-avatar">{client.name.slice(0, 1)}</div>
                      <h2>{client.name}</h2>
                      <p>{client.organisation || 'Individual customer'}</p>
                      <a href={`tel:${client.phone}`}>{client.phone}</a>
                      <div className="client-stats">
                        <span>
                          {history.filter((order) => !order.archived).length} orders
                        </span>
                        <span>{formatMoney(clientTotals.revenue)} value</span>
                      </div>
                      <details>
                        <summary>
                          Order history <span>+</span>
                        </summary>
                        {history.map((order) => (
                          <div className="client-history" key={order.id}>
                            <strong>{order.title}</strong>
                            <small>
                              {order.order_date} · {order.status}
                              {order.archived ? ' · Archived' : ''}
                            </small>
                            <span>{formatMoney(order.total_paise)}</span>
                          </div>
                        ))}
                      </details>
                    </article>
                  );
                })}
            </div>
            {!clients.length && (
              <div className="empty-state">
                <h3>Your customers will appear here</h3>
                <p>Customers are saved automatically when you create an order.</p>
              </div>
            )}
          </section>
        )}
        {view === 'followups' && (
          <section>
            <div className="followup-intro">
              <CalendarClock size={24} />
              <p>
                Reminders become due 30 days before the next tournament date. Overdue
                follow-ups stay visible until marked contacted. Messages open as drafts;
                you send them yourself.
              </p>
            </div>
            <h2 className="studio-section-title">
              Due now <span>{due.length}</span>
            </h2>
            <div className="followup-list">
              {due.map((order) => (
                <article className="followup-card" key={order.id}>
                  <div>
                    <span className="eyebrow">
                      {order.next_tournament! < today
                        ? 'PAST EVENT — CHECK NEXT DATE'
                        : 'TIME TO RECONNECT'}
                    </span>
                    <h3>{order.name}</h3>
                    <p>{order.title}</p>
                    <small>
                      Tournament: {order.next_tournament} · Follow-up due:{' '}
                      {followupDate(order.next_tournament!)}
                    </small>
                  </div>
                  <div className="followup-actions">
                    <a
                      className="button button-small button-outline"
                      href={`https://wa.me/${order.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${order.name}, this is Wadhwa Trophies. Are you planning awards for your tournament on ${order.next_tournament}? We’d be happy to help.`)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp customer
                    </a>
                    <button
                      className="button button-small"
                      disabled={pending}
                      onClick={() => flag(order, 'followup_done', true)}
                    >
                      <Check size={16} /> Mark contacted
                    </button>
                    <button className="text-button" onClick={() => setEditor(order)}>
                      Update event date
                    </button>
                  </div>
                </article>
              ))}
            </div>
            {!due.length && (
              <div className="empty-state">
                <Check size={28} />
                <h3>You’re all caught up</h3>
                <p>Add the next tournament date to an order to schedule its follow-up.</p>
              </div>
            )}
            <h2 className="studio-section-title">Scheduled & contacted</h2>
            <div className="followup-list">
              {orders
                .filter(
                  (order) =>
                    !order.archived &&
                    order.status !== 'Cancelled' &&
                    order.next_tournament &&
                    !followupDue(order, today),
                )
                .sort((a, b) => a.next_tournament!.localeCompare(b.next_tournament!))
                .map((order) => (
                  <article className="followup-card" key={order.id}>
                    <div>
                      <h3>{order.name}</h3>
                      <p>{order.title}</p>
                      <small>
                        Tournament: {order.next_tournament} ·{' '}
                        {order.followup_done
                          ? 'Contacted'
                          : `Follow-up: ${followupDate(order.next_tournament!)}`}
                      </small>
                    </div>
                    <div className="followup-actions">
                      <button className="text-button" onClick={() => setEditor(order)}>
                        Edit tournament date
                      </button>
                      {!!order.followup_done && (
                        <button
                          className="text-button"
                          disabled={pending}
                          onClick={() => flag(order, 'followup_done', false)}
                        >
                          Reopen follow-up
                        </button>
                      )}
                    </div>
                  </article>
                ))}
            </div>
          </section>
        )}
        {orders.length >= 10000 && (
          <p role="status" className="form-error">
            The workspace shows the latest 10,000 orders. Export all records for a
            complete history.
          </p>
        )}
      </main>
      {editor && (
        <OrderEditor
          order={editor === 'new' ? undefined : editor}
          clients={clients}
          titles={titles}
          onClose={() => setEditor(null)}
        />
      )}
    </div>
  );
}
