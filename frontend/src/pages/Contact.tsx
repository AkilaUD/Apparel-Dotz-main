import { useState, type FormEvent } from 'react';
import { api } from '../api';
import { Field, Notice, fieldError, useAsyncAction } from '../components';

export default function Contact() {
  const [sent, setSent] = useState(false);

  const submit = useAsyncAction(async (form: HTMLFormElement) => {
    const values = new FormData(form);
    const text = (key: string) => {
      const value = String(values.get(key) ?? '').trim();
      return value.length ? value : null;
    };

    await api.submitContact({
      name: String(values.get('name') ?? '').trim(),
      email: String(values.get('email') ?? '').trim(),
      phone: text('phone'),
      subject: String(values.get('subject') ?? '').trim(),
      message: String(values.get('message') ?? '').trim(),
    });

    form.reset();
    setSent(true);
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(false);
    submit.run(event.currentTarget);
  }

  return (
    <section className="auth">
      <h1>Contact us</h1>
      <p className="muted">We usually reply within one business day.</p>

      <form onSubmit={onSubmit} noValidate>
        <Field label="Name" name="name" required autoComplete="name" error={fieldError(submit.fieldErrors, 'name')} />
        <Field
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          error={fieldError(submit.fieldErrors, 'email')}
        />
        <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
        <Field label="Subject" name="subject" required error={fieldError(submit.fieldErrors, 'subject')} />
        <Field
          label="Message"
          name="message"
          required
          multiline
          rows={6}
          error={fieldError(submit.fieldErrors, 'message')}
        />

        <Notice kind="error">{submit.error}</Notice>
        <Notice kind="success">
          {sent ? 'Thanks — your message has been received.' : ''}
        </Notice>

        <button type="submit" disabled={submit.isPending}>
          {submit.isPending ? 'Sending…' : 'Send message'}
        </button>
      </form>
    </section>
  );
}
