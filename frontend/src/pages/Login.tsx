import { type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import { Field, Notice, fieldError, useAsyncAction } from '../components';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Preserve the page the guard interrupted, falling back to the account page.
  const destination = (location.state as { from?: string } | null)?.from ?? '/account';

  const submit = useAsyncAction(async (form: HTMLFormElement) => {
    const values = new FormData(form);
    const email = String(values.get('email') ?? '').trim();
    const password = String(values.get('password') ?? '');
    await login(email, password);
    navigate(destination, { replace: true });
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit.run(event.currentTarget);
  }

  return (
    <section className="auth">
      <h1>Sign in</h1>

      <form onSubmit={onSubmit} noValidate>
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
          autoComplete="current-password"
          error={fieldError(submit.fieldErrors, 'password')}
        />

        <Notice kind="error">{submit.error}</Notice>

        <button type="submit" disabled={submit.isPending}>
          {submit.isPending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p>
        No account yet? <Link to="/register">Create one</Link>.
      </p>
    </section>
  );
}
