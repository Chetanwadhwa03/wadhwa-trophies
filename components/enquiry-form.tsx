'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { MessageCircle } from 'lucide-react';
import { whatsappUrl } from '@/lib/business';

export function EnquiryForm() {
  const [link, setLink] = useState('');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = [
      'Hello Wadhwa Trophies! I’d like a quote.',
      `Name: ${data.get('name')}`,
      `Occasion: ${data.get('occasion')}`,
      `Quantity: ${data.get('quantity')}`,
      `Event date: ${data.get('date') || 'To be decided'}`,
      `Requirements: ${data.get('details') || 'Please help me choose.'}`,
    ].join('\n');
    setLink(whatsappUrl(message));
    toast.success('Your enquiry is ready. Continue to WhatsApp to send it.');
  }
  return (
    <form className="enquiry-form" onSubmit={submit} onChange={() => setLink('')}>
      <h3>Tell us about your moment.</h3>
      <div className="form-grid">
        <label>
          Your name
          <input
            name="name"
            autoComplete="name"
            required
            maxLength={100}
            placeholder="Full name"
          />
        </label>
        <label>
          Occasion
          <select name="occasion">
            <option>Sports tournament</option>
            <option>Corporate event</option>
            <option>School or college</option>
            <option>Other celebration</option>
          </select>
        </label>
        <label>
          Approximate quantity
          <input
            name="quantity"
            type="number"
            required
            min="1"
            max="100000"
            placeholder="e.g. 25"
          />
        </label>
        <label>
          <span>
            Event date <span className="optional">(optional)</span>
          </span>
          <input name="date" type="date" />
        </label>
      </div>
      <label>
        What do you have in mind?
        <textarea
          name="details"
          rows={3}
          maxLength={2000}
          placeholder="Award style, budget, names, logo or anything else we should know…"
        />
      </label>
      {link ? (
        <a className="button full-width" href={link} target="_blank" rel="noreferrer">
          <MessageCircle size={18} /> Continue to WhatsApp
        </a>
      ) : (
        <button className="button full-width" type="submit">
          Prepare my enquiry
        </button>
      )}
      <p className="fine-print">
        You’ll review and send your enquiry in WhatsApp. No payment or account required.
      </p>
    </form>
  );
}
