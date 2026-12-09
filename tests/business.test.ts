import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  orderSchema,
  followupDate,
  followupDue,
  orderTotals,
  csvCell,
  type OrderRecord,
} from '../lib/crm';
import { hashPassword, verifyPassword } from '../lib/security';

const input = {
  name: 'Test Customer',
  phone: '9876543210',
  organisation: 'Test Club',
  title: 'Cricket cups',
  quantity: '12',
  order_date: '2026-10-07',
  event_date: '2026-10-20',
  next_tournament: '2026-11-07',
  total: '5000.50',
  cost: '3000.20',
  paid: '1000.10',
  status: 'Confirmed',
  notes: '',
};

test('money uses integer paise and Indian phone numbers are normalised', () => {
  const data = orderSchema.parse(input);
  assert.equal(data.total, 500050);
  assert.equal(data.cost, 300020);
  assert.equal(data.phone, '+919876543210');
});

test('rejects overpayment, invalid calendar dates and fractional quantities', () => {
  assert.equal(orderSchema.safeParse({ ...input, paid: '6000' }).success, false);
  assert.equal(
    orderSchema.safeParse({ ...input, event_date: '2026-02-30' }).success,
    false,
  );
  assert.equal(orderSchema.safeParse({ ...input, quantity: '1.5' }).success, false);
  assert.equal(orderSchema.safeParse({ ...input, cost: '2.999' }).success, false);
});

test('follow-up starts exactly 30 days before and stays due when overdue', () => {
  const order = {
    next_tournament: '2027-01-15',
    followup_done: 0,
    archived: 0,
    status: 'Delivered',
  };
  assert.equal(followupDate(order.next_tournament), '2026-12-16');
  assert.equal(followupDue(order, '2026-12-15'), false);
  assert.equal(followupDue(order, '2026-12-16'), true);
  assert.equal(followupDue(order, '2027-02-01'), true);
  assert.equal(followupDue({ ...order, followup_done: 1 }, '2027-02-01'), false);
  assert.equal(followupDue({ ...order, status: 'Cancelled' }, '2027-02-01'), false);
});

test('gross profit and cash collected remain distinct; cancelled orders excluded', () => {
  const record = {
    total_paise: 500050,
    cost_paise: 300020,
    paid_paise: 100010,
    archived: 0,
    status: 'Confirmed',
  } as OrderRecord;
  assert.deepEqual(
    orderTotals([record, { ...record, status: 'Cancelled' }, { ...record, archived: 1 }]),
    {
      revenue: 500050,
      paid: 100010,
      outstanding: 400040,
      profit: 200030,
      count: 1,
      costPending: 0,
      margin: (200030 / 500050) * 100,
    },
  );
});

test('password hashing rejects incorrect passwords and malformed hashes', () => {
  const hash = hashPassword('A-test-only-long-password');
  assert.equal(verifyPassword('A-test-only-long-password', hash), true);
  assert.equal(verifyPassword('incorrect', hash), false);
  assert.equal(verifyPassword('anything', 'invalid'), false);
});

test('CSV escapes quotes and neutralises spreadsheet formulas', () => {
  assert.equal(csvCell('a "quote"'), '"a ""quote"""');
  assert.equal(csvCell('=SUM(1,2)'), '"\'=SUM(1,2)"');
  assert.equal(csvCell('+919876543210'), '"\'+919876543210"');
});
