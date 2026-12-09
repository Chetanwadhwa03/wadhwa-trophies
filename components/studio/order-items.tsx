'use client';

import { Plus, Trash2 } from 'lucide-react';
import { formatMoney, type OrderItemRecord } from '@/lib/crm';
import {
  formatPercent,
  lineTotals,
  marginPercent,
  suggestedUnitPrice,
  tierFor,
} from '@/lib/pricing';

/** One editable line. Money fields hold rupees as typed, so the inputs stay natural. */
export type LineDraft = {
  key: string;
  model_code: string;
  size_label: string;
  description: string;
  quantity: string;
  unit_cost: string;
  unit_price: string;
};

let counter = 0;
const newKey = () => `line-${Date.now()}-${counter++}`;

export function emptyLine(): LineDraft {
  return {
    key: newKey(),
    model_code: '',
    size_label: '',
    description: '',
    quantity: '1',
    unit_cost: '',
    unit_price: '',
  };
}

export function linesFromOrder(items: OrderItemRecord[]): LineDraft[] {
  return items.map((item) => ({
    key: newKey(),
    model_code: item.model_code,
    size_label: item.size_label,
    description: item.description,
    quantity: String(item.quantity),
    unit_cost: item.unit_cost_paise === null ? '' : String(item.unit_cost_paise / 100),
    unit_price: String(item.unit_price_paise / 100),
  }));
}

/** Rupee text → paise, or null when blank or not a valid amount. */
export function toPaise(value: string) {
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(value.trim())) return null;
  return Math.round(Number(value) * 100);
}

/** What the server receives for each line. */
export function linesForSave(lines: LineDraft[]) {
  return lines.map((line) => ({
    model_code: line.model_code.trim(),
    size_label: line.size_label.trim(),
    description: line.description.trim(),
    quantity: line.quantity,
    unit_cost: line.unit_cost.trim(),
    unit_price: line.unit_price.trim(),
  }));
}

export function summarise(lines: LineDraft[]) {
  const sums = lineTotals(
    lines.map((line) => ({
      quantity: Math.max(0, Number.parseInt(line.quantity, 10) || 0),
      unit_price_paise: toPaise(line.unit_price) ?? 0,
      unit_cost_paise: toPaise(line.unit_cost),
    })),
  );
  const profit = sums.total - sums.cost;
  return { ...sums, profit, margin: marginPercent(sums.total, profit) };
}

export function OrderItems({
  lines,
  onChange,
}: {
  lines: LineDraft[];
  onChange: (lines: LineDraft[]) => void;
}) {
  const update = (key: string, patch: Partial<LineDraft>) =>
    onChange(lines.map((line) => (line.key === key ? { ...line, ...patch } : line)));
  const totals = summarise(lines);

  return (
    <div className="order-lines">
      {lines.map((line, index) => (
        <OrderLine
          key={line.key}
          line={line}
          index={index}
          onUpdate={(patch) => update(line.key, patch)}
          onRemove={() => onChange(lines.filter((item) => item.key !== line.key))}
        />
      ))}
      <button
        type="button"
        className="button button-outline button-small add-line"
        onClick={() => onChange([...lines, emptyLine()])}
      >
        <Plus size={16} /> Add item
      </button>
      {lines.length > 0 && (
        <dl className="lines-total">
          <div>
            <dt>Pieces</dt>
            <dd>{totals.quantity}</dd>
          </div>
          <div>
            <dt>Order total</dt>
            <dd>{formatMoney(totals.total)}</dd>
          </div>
          <div>
            <dt>Cost</dt>
            <dd>
              {formatMoney(totals.cost)}
              {totals.costPending && <small> + pending</small>}
            </dd>
          </div>
          <div>
            <dt>Gross profit</dt>
            <dd>{formatMoney(totals.profit)}</dd>
          </div>
          <div>
            <dt>Margin</dt>
            <dd>{formatPercent(totals.margin)}</dd>
          </div>
        </dl>
      )}
      {totals.costPending && lines.length > 0 && (
        <p className="fine-print">
          Some costs are blank, so profit is provisional. Edit the order and enter the
          cost once the supplier confirms it.
        </p>
      )}
    </div>
  );
}

function OrderLine({
  line,
  index,
  onUpdate,
  onRemove,
}: {
  line: LineDraft;
  index: number;
  onUpdate: (patch: Partial<LineDraft>) => void;
  onRemove: () => void;
}) {
  const quantity = Math.max(0, Number.parseInt(line.quantity, 10) || 0);
  const cost = toPaise(line.unit_cost);
  const price = toPaise(line.unit_price);
  const tier = tierFor(Math.max(1, quantity));
  const guide = cost !== null && quantity > 0 ? suggestedUnitPrice(cost, quantity) : null;
  const lineProfit = cost !== null && price !== null ? (price - cost) * quantity : null;
  const label = `item ${index + 1}`;

  return (
    <fieldset className="order-line">
      <legend className="sr-only">Order {label}</legend>
      <div className="line-grid">
        <label>
          Model no.
          <input
            value={line.model_code}
            maxLength={40}
            placeholder="e.g. PC-20"
            onChange={(event) => onUpdate({ model_code: event.target.value })}
          />
        </label>
        <label>
          Size
          <input
            value={line.size_label}
            maxLength={20}
            placeholder="S / M / 12″"
            onChange={(event) => onUpdate({ size_label: event.target.value })}
          />
        </label>
        <label>
          Qty
          <input
            type="number"
            min="1"
            max="100000"
            required
            value={line.quantity}
            onChange={(event) => onUpdate({ quantity: event.target.value })}
          />
        </label>
        <label>
          Cost / pc ₹
          <input
            type="number"
            min="0"
            step="0.01"
            value={line.unit_cost}
            placeholder="Unknown"
            onChange={(event) => onUpdate({ unit_cost: event.target.value })}
          />
        </label>
        <label>
          Selling / pc ₹
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={line.unit_price}
            onChange={(event) => onUpdate({ unit_price: event.target.value })}
          />
        </label>
        <button
          type="button"
          className="icon-button line-remove"
          onClick={onRemove}
          aria-label={`Remove ${label}`}
        >
          <Trash2 size={17} />
        </button>
      </div>
      <label className="line-description">
        <span>
          Description / engraving <span className="optional">(optional)</span>
        </span>
        <input
          value={line.description}
          maxLength={200}
          placeholder="e.g. Winner – U14 Cricket, gold plate"
          onChange={(event) => onUpdate({ description: event.target.value })}
        />
      </label>
      <p className="line-meta">
        <span>
          {guide !== null ? (
            <>
              Guide at {tier.marginPercent}% margin ({tier.label}):{' '}
              <strong>{formatMoney(guide)}</strong>
            </>
          ) : (
            'Enter the cost to see a guide price.'
          )}
        </span>
        {price !== null && quantity > 0 && (
          <span>
            Line {formatMoney(price * quantity)}
            {lineProfit !== null &&
              ` · profit ${formatMoney(lineProfit)} · ${formatPercent(
                marginPercent(price * quantity, lineProfit),
              )}`}
          </span>
        )}
      </p>
    </fieldset>
  );
}
