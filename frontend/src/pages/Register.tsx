import { type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Field, Notice, fieldError, useAsyncAction } from '../components';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = (location.state as { from?: string } | null)?.from ?? '/account';

  const submit = useAsyncAction(async (form: HTMLFormElement) => {
    const values = new FormData(form);
    const text = (key: string) => {
      const value = String(values.get(key) ?? '').trim();
      return value.length ? value : null;
    };

    await register({
      email: String(values.get('email') ?? '').trim(),
      password: String(values.get('password') ?? ''),
      displayName: text('displayName'),
      firstName: text('firstName'),
      lastName: text('lastName'),
    });
    navigate(destination, { replace: true });
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit.run(event.currentTarget);
  }

  return (
    <section className="auth">
      <h1>Create account</h1>

      <form onSubmit={onSubmit} noValidate>
        <Field
          label="Display name"
          name="displayName"
          autoComplete="nickname"
          error={fieldError(submit.fieldErrors, 'displayName')}
        />
        <Field label="First name" name="firstName" autoComplete="given-name" />
        <Field label="Last name" name="lastName" autoComplete="family-name" />
        <Field
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
          error={fieldError(submit.fieldErrors, 'email')}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          required
          autoComplete="new-password"
          error={fieldError(submit.fieldErrors, 'password')}
        />

        <Notice kind="error">{submit.error}</Notice>

        <button type="submit" disabled={submit.isPending}>
          {submit.isPending ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p>
        Already registered? <Link to="/login">Sign in</Link>.
      </p>
    </section>
  );
}
