import { useState, type FormEvent } from 'react';
import { api } from '../api';
import { Field, Notice, fieldError, useAsyncAction } from '../components';

export default function Talent() {
  const [sent, setSent] = useState(false);

  const submit = useAsyncAction(async (form: HTMLFormElement) => {
    const values = new FormData(form);
    const text = (key: string) => {
      const value = String(values.get(key) ?? '').trim();
      return value.length ? value : null;
    };

    await api.submitTalent({
      name: String(values.get('name') ?? '').trim(),
      email: String(values.get('email') ?? '').trim(),
      phone: text('phone'),
      portfolio: text('portfolio'),
      skills: String(values.get('skills') ?? '').trim(),
      experience: text('experience'),
      resumeUrl: text('resumeUrl'),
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
      <h1>Join the talent network</h1>
      <p className="muted">
        Tell us what you do and we will reach out when a matching project opens up.
      </p>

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
        <Field
          label="Skills"
          name="skills"
          required
          placeholder="Pattern cutting, CAD, sourcing…"
          error={fieldError(submit.fieldErrors, 'skills')}
        />
        <Field
          label="Portfolio"
          name="portfolio"
          type="url"
          placeholder="https://…"
          error={fieldError(submit.fieldErrors, 'portfolio')}
        />
        <Field label="Experience" name="experience" multiline rows={5} />
        <Field label="Resume link" name="resumeUrl" type="url" placeholder="https://…" />

        <Notice kind="error">{submit.error}</Notice>
        <Notice kind="success">{sent ? 'Thanks — you are on our list.' : ''}</Notice>

        <button type="submit" disabled={submit.isPending}>
          {submit.isPending ? 'Submitting…' : 'Submit'}
        </button>
      </form>
    </section>
  );
}
