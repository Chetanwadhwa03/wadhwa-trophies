'use client';

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { saveOrder } from '@/app/studio/actions';
import { formatMoney, todayIndia, type ClientRecord, type OrderRecord } from '@/lib/crm';
import {
  OrderItems,
  emptyLine,
  linesForSave,
  linesFromOrder,
  summarise,
  type LineDraft,
} from './order-items';

export function OrderEditor({
  order,
  clients,
  titles,
  onClose,
}: {
  order?: OrderRecord;
  clients: ClientRecord[];
  titles: string[];
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  // New orders start with one item line. Older orders without lines keep the manual
  // total/cost fields until you add an item.
  const [lines, setLines] = useState<LineDraft[]>(() =>
    order ? linesFromOrder(order.items ?? []) : [emptyLine()],
  );
  const hasLines = lines.length > 0;
  const sums = summarise(lines);
  useEffect(() => {
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  function populateClient(id: string) {
    const client = clients.find((item) => item.id === id);
    if (!client || !form.current) return;
    for (const key of ['name', 'phone', 'organisation'] as const) {
      const field = form.current.elements.namedItem(key) as HTMLInputElement;
      field.value = client[key];
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    startTransition(async () => {
      try {
        const result = await saveOrder({
          ...values,
          items: linesForSave(lines),
          id: order?.id,
          version: order?.version,
        });
        if (result.error) {
          toast.error(result.error);
          return;
        }
        toast.success(order ? 'Order updated' : 'Order created');
        router.refresh();
        onClose();
      } catch {
        toast.error('Could not save. Please refresh and try again.');
      }
    });
  }

  return (
    <dialog
      ref={dialog}
      className="order-dialog"
      aria-labelledby="editor-title"
      onCancel={(event) => {
        if (pending) event.preventDefault();
        else onClose();
      }}
    >
      <div className="dialog-header">
        <div>
          <p className="eyebrow">ORDER DETAILS</p>
          <h2 id="editor-title">{order ? 'Edit order' : 'New order'}</h2>
        </div>
        <button
          type="button"
          disabled={pending}
          onClick={onClose}
          className="icon-button"
          aria-label="Close order editor"
        >
          <X size={20} />
        </button>
      </div>
      <form ref={form} onSubmit={submit}>
        <fieldset disabled={pending}>
          <h3>Customer</h3>
          {!order && clients.length > 0 && (
            <label>
              Use an existing customer
              <select
                defaultValue=""
                onChange={(event) => populateClient(event.target.value)}
              >
                <option value="">New customer / select saved customer</option>
                {clients.map((client) => (
                  <option value={client.id} key={client.id}>
                    {client.name} · {client.phone}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="form-grid">
            <label>
              Client name
              <input
                name="name"
                required
                minLength={2}
                maxLength={100}
                defaultValue={order?.name}
              />
            </label>
            <label>
              Phone / WhatsApp
              <input
                name="phone"
                required
                type="tel"
                maxLength={20}
                placeholder="10-digit mobile or +country code"
                defaultValue={order?.phone}
              />
            </label>
          </div>
          <label>
            <span>
              Organisation <span className="optional">(optional)</span>
            </span>
            <input
              name="organisation"
              maxLength={150}
              defaultValue={order?.organisation}
            />
          </label>
          <h3>Order</h3>
          <label>
            Order title
            <input
              name="title"
              required
              minLength={2}
              maxLength={200}
              list="past-orders"
              defaultValue={order?.title}
              placeholder="e.g. DPS Annual Sports Day 2026"
            />
            <datalist id="past-orders">
              {titles.map((title) => (
                <option key={title} value={title} />
              ))}
            </datalist>
          </label>
          <h3>
            Items <small>(model, size, quantity, cost and your selling price)</small>
          </h3>
          <OrderItems lines={lines} onChange={setLines} />
          <div className="form-grid">
            {hasLines ? (
              <input type="hidden" name="quantity" value={Math.max(1, sums.quantity)} />
            ) : (
              <label>
                Quantity
                <input
                  name="quantity"
                  required
                  type="number"
                  min="1"
                  max="100000"
                  defaultValue={order?.quantity ?? 1}
                />
              </label>
            )}
            <label>
              Status
              <select name="status" defaultValue={order?.status || 'Confirmed'}>
                {[
                  'Confirmed',
                  'Designing',
                  'Production',
                  'Ready',
                  'Delivered',
                  'Cancelled',
                ].map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
            <label>
              Order date
              <input
                type="date"
                name="order_date"
                required
                defaultValue={order?.order_date || todayIndia()}
              />
            </label>
            <label>
              Event / delivery date
              <input
                type="date"
                name="event_date"
                defaultValue={order?.event_date || ''}
              />
            </label>
          </div>
          <h3>
            Payments & cost <small>(INR)</small>
          </h3>
          <div className="money-fields">
            {hasLines ? (
              <p className="computed-total">
                Order total
                <strong>{formatMoney(sums.total)}</strong>
                <small>From the items above</small>
              </p>
            ) : (
              <>
                <label>
                  Order total ₹
                  <input
                    required
                    name="total"
                    type="number"
                    min="0"
                    max="999999999"
                    step="0.01"
                    defaultValue={order ? order.total_paise / 100 : ''}
                  />
                </label>
                <label>
                  Total cost ₹
                  <input
                    required
                    name="cost"
                    type="number"
                    min="0"
                    max="999999999"
                    step="0.01"
                    defaultValue={order ? order.cost_paise / 100 : ''}
                  />
                </label>
              </>
            )}
            <label>
              Total paid ₹
              <input
                required
                name="paid"
                type="number"
                min="0"
                max="999999999"
                step="0.01"
                defaultValue={order ? order.paid_paise / 100 : 0}
              />
            </label>
          </div>
          <p className="fine-print">
            Enter the total paid to date, including any advance. Gross profit = order
            total − total cost. It does not mean cash collected.
          </p>
          <h3>Tournament follow-up</h3>
          <label>
            <span>
              Next tournament date <span className="optional">(if known)</span>
            </span>
            <input
              name="next_tournament"
              type="date"
              defaultValue={order?.next_tournament || ''}
            />
          </label>
          <p className="fine-print">
            Appears in follow-ups 30 days before this date. After contacting the customer,
            mark it done. Update this date for the next event.
          </p>
          <label>
            Notes
            <textarea
              name="notes"
              rows={3}
              maxLength={4000}
              defaultValue={order?.notes}
              placeholder="Design details, payment reference, delivery arrangements…"
            />
          </label>
        </fieldset>
        <div className="dialog-actions">
          <button
            type="button"
            className="button button-outline"
            disabled={pending}
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="button" disabled={pending}>
            {pending ? 'Saving…' : 'Save order'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
