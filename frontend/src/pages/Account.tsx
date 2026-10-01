import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { useAuth } from '../auth';
import {
  Field,
  Notice,
  Pager,
  ProductImage,
  Status,
  fieldError,
  formatDateTime,
  formatMoney,
  useAsyncAction,
} from '../components';

type Tab = 'profile' | 'addresses' | 'saved' | 'submissions';

const TABS: { id: Tab; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'addresses', label: 'Addresses' },
  { id: 'saved', label: 'Saved' },
  { id: 'submissions', label: 'Submissions' },
];

export default function Account() {
  const { user, isLoading: isSessionLoading } = useAuth();
  const [tab, setTab] = useState<Tab>('profile');

  return (
    <section>
      <h1>Account</h1>

      {/* Only block on the very first load. A background refresh must not unmount the panels,
          or local state such as the "saved" confirmation is lost the moment it is set. */}
      {isSessionLoading && !user ? (
        <p className="status">Loading your profile…</p>
      ) : (
        <>
          <p className="muted">
            Signed in as {user?.email}
            {user?.roles.length ? ` · ${user.roles.join(', ')}` : ''}
          </p>

          <div className="tabs" role="tablist">
            {TABS.map(item => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`tab-${item.id}`}
                aria-selected={tab === item.id}
                aria-controls={`panel-${item.id}`}
                className={tab === item.id ? 'tab active' : 'tab'}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
            {tab === 'profile' && <Profile user={user} />}
            {tab === 'addresses' && <Addresses />}
            {tab === 'saved' && <Saved />}
            {tab === 'submissions' && <Submissions />}
          </div>
        </>
      )}
    </section>
  );
}

function Profile({ user }: { user: ReturnType<typeof useAuth>['user'] }) {
  const { isLoading, reloadUser } = useAuth();
  const [saved, setSaved] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);

  const saveProfile = useAsyncAction(async (form: HTMLFormElement) => {
    const values = new FormData(form);
    const text = (key: string) => {
      const value = String(values.get(key) ?? '').trim();
      return value.length ? value : null;
    };

    await api.updateProfile({
      displayName: text('displayName'),
      firstName: text('firstName'),
      lastName: text('lastName'),
      phoneNumber: text('phoneNumber'),
    });

    // The header renders the display name from the auth context, not from React Query.
    reloadUser();
    setSaved(true);
  });

  const changePassword = useAsyncAction(async (form: HTMLFormElement) => {
    const values = new FormData(form);
    const currentPassword = String(values.get('currentPassword') ?? '');
    const newPassword = String(values.get('newPassword') ?? '');

    if (newPassword !== String(values.get('confirmPassword') ?? '')) {
      throw new Error('The new passwords do not match.');
    }

    await api.changePassword(currentPassword, newPassword);
    form.reset();
  });

  return (
    <>
      <section>
        <h2>Profile</h2>
        <form onSubmit={event => { event.preventDefault(); saveProfile.run(event.currentTarget); }} noValidate>
          <Field
            label="Display name"
            name="displayName"
            defaultValue={user?.displayName ?? ''}
            error={fieldError(saveProfile.fieldErrors, 'displayName')}
          />
          <Field label="First name" name="firstName" defaultValue={user?.firstName ?? ''} />
          <Field label="Last name" name="lastName" defaultValue={user?.lastName ?? ''} />
          <Field
            label="Phone"
            name="phoneNumber"
            type="tel"
            defaultValue={user?.phoneNumber ?? ''}
          />

          <Notice kind="error">{saveProfile.error}</Notice>
          <Notice kind="success">{saved ? 'Profile updated.' : ''}</Notice>

          <button type="submit" disabled={saveProfile.isPending || isLoading}>
            Save profile
          </button>
        </form>
      </section>

      <section>
        <h2>Password</h2>
        <form
          onSubmit={event => {
            event.preventDefault();
            changePassword.run(event.currentTarget).then(ok => ok && setPasswordChanged(true));
          }}
          noValidate
        >
          <Field
            label="Current password"
            name="currentPassword"
            type="password"
            required
            autoComplete="current-password"
            error={fieldError(changePassword.fieldErrors, 'currentPassword')}
          />
          <Field
            label="New password"
            name="newPassword"
            type="password"
            required
            autoComplete="new-password"
            error={fieldError(changePassword.fieldErrors, 'newPassword')}
          />
          <Field
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            required
            autoComplete="new-password"
          />

          <Notice kind="error">{changePassword.error}</Notice>
          <Notice kind="success">{passwordChanged ? 'Password changed.' : ''}</Notice>

          <button type="submit" disabled={changePassword.isPending}>
            Change password
          </button>
        </form>
      </section>
    </>
  );
}

function Addresses() {
  const queryClient = useQueryClient();

  const { data: addresses, isLoading, error } = useQuery({
    queryKey: ['addresses'],
    queryFn: api.addresses,
  });

  const save = useAsyncAction(async (form: HTMLFormElement, id?: number) => {
    const values = new FormData(form);
    const text = (key: string) => {
      const value = String(values.get(key) ?? '').trim();
      return value.length ? value : null;
    };

    const input = {
      label: text('label') ?? 'Address',
      recipientName: String(values.get('recipientName') ?? '').trim(),
      line1: String(values.get('line1') ?? '').trim(),
      line2: text('line2'),
      city: String(values.get('city') ?? '').trim(),
      postalCode: String(values.get('postalCode') ?? '').trim(),
      country: String(values.get('country') ?? '').trim(),
      isDefault: values.get('isDefault') === 'on',
    };

    if (id) await api.updateAddress(id, input);
    else await api.createAddress(input);

    queryClient.invalidateQueries({ queryKey: ['addresses'] });
  });

  const remove = useAsyncAction(async (id: number) => {
    await api.deleteAddress(id);
    queryClient.invalidateQueries({ queryKey: ['addresses'] });
  });

  return (
    <>
      <Status
        isLoading={isLoading}
        error={error ? String((error as Error).message) : undefined}
        isEmpty={!isLoading && !addresses?.length}
        emptyText="You have not saved an address yet."
      >
        <ul className="card-list">
          {addresses?.map(address => (
            <li className="card" key={address.id}>
              <h3>
                {address.label}
                {address.isDefault && <span className="badge">Default</span>}
              </h3>
              <p>
                {address.recipientName}
                <br />
                {address.line1}
                {address.line2 ? `, ${address.line2}` : ''}
                <br />
                {address.city} {address.postalCode}, {address.country}
              </p>
              <button
                type="button"
                className="button danger"
                onClick={() => remove.run(address.id)}
                disabled={remove.isPending}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </Status>

      <Notice kind="error">{remove.error}</Notice>

      <section>
        <h2>Add an address</h2>
        <form
          onSubmit={event => {
            event.preventDefault();
            save.run(event.currentTarget).then(ok => {
              if (ok) (event.target as HTMLFormElement).reset();
            });
          }}
          noValidate
        >
          <Field label="Label" name="label" placeholder="Home, Office…" />
          <Field label="Recipient name" name="recipientName" required autoComplete="name" />
          <Field label="Address line 1" name="line1" required autoComplete="address-line1" />
          <Field label="Address line 2" name="line2" autoComplete="address-line2" />
          <Field label="City" name="city" required autoComplete="address-level2" />
          <Field label="Postal code" name="postalCode" required autoComplete="postal-code" />
          <Field label="Country" name="country" required autoComplete="country-name" />
          <div className="field field-inline">
            <input id="field-isDefault" name="isDefault" type="checkbox" />
            <label htmlFor="field-isDefault">Use as my default address</label>
          </div>

          <Notice kind="error">{save.error}</Notice>

          <button type="submit" disabled={save.isPending}>
            Save address
          </button>
        </form>
      </section>
    </>
  );
}

function Saved() {
  const queryClient = useQueryClient();

  const { data: products, isLoading: loadingProducts } = useQuery({
    queryKey: ['saved-products'],
    queryFn: api.savedProducts,
  });

  const { data: jobs, isLoading: loadingJobs } = useQuery({
    queryKey: ['saved-jobs'],
    queryFn: api.savedJobs,
  });

  const unsaveProduct = useAsyncAction(async (productId: number) => {
    await api.unsaveProduct(productId);
    queryClient.invalidateQueries({ queryKey: ['saved-products'] });
  });

  const unsaveJob = useAsyncAction(async (jobId: number) => {
    await api.unsaveJob(jobId);
    queryClient.invalidateQueries({ queryKey: ['saved-jobs'] });
  });

  const nothingSaved = !products?.length && !jobs?.length;

  return (
    <>
      <Status
        isLoading={loadingProducts || loadingJobs}
        isEmpty={!loadingProducts && !loadingJobs && nothingSaved}
        emptyText="You have not saved any products or roles."
      >
        <>
          <section>
            <h2>Saved products</h2>
            {products?.length ? (
              <ul className="card-list">
                {products.map(item => (
                  <li className="card saved-item" key={item.productId}>
                    <ProductImage src={item.imageUrl} alt={item.name} />
                    <div>
                      <Link to={`/products/${item.productId}`}>{item.name}</Link>
                      <p className="price">{formatMoney(item.price)}</p>
                      <p className="muted">Saved {formatDateTime(item.savedAt)}</p>
                    </div>
                    <button
                      type="button"
                      className="button secondary"
                      onClick={() => unsaveProduct.run(item.productId)}
                      disabled={unsaveProduct.isPending}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No saved products.</p>
            )}
          </section>

          <section>
            <h2>Saved roles</h2>
            {jobs?.length ? (
              <ul className="card-list">
                {jobs.map(item => (
                  <li className="card saved-item" key={item.jobPostingId}>
                    <div>
                      <Link to={`/jobs/${item.jobPostingId}`}>{item.title}</Link>
                      <p className="muted">
                        {item.location} · {item.jobType}
                      </p>
                      <p className="muted">Saved {formatDateTime(item.savedAt)}</p>
                    </div>
                    <button
                      type="button"
                      className="button secondary"
                      onClick={() => unsaveJob.run(item.jobPostingId)}
                      disabled={unsaveJob.isPending}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No saved roles.</p>
            )}
          </section>
        </>
      </Status>

      <Notice kind="error">{unsaveProduct.error || unsaveJob.error}</Notice>
    </>
  );
}

function Submissions() {
  const [page, setPage] = useState(1);

  const { data: applications } = useQuery({
    queryKey: ['my-applications', { page }],
    queryFn: () => api.myApplications(page),
  });

  const { data: messages } = useQuery({
    queryKey: ['my-contact-messages', { page }],
    queryFn: () => api.myContactMessages(page),
  });

  const { data: talent } = useQuery({
    queryKey: ['my-talent-applications', { page }],
    queryFn: () => api.myTalentApplications(page),
  });

  const nothing = !applications?.items.length && !messages?.items.length && !talent?.items.length;

  return (
    <>
      <Status isLoading={!applications || !messages || !talent} isEmpty={nothing} emptyText="You have not sent anything yet.">
        <section>
          <h2>Job applications</h2>
          {applications?.items.length ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Applied</th>
                </tr>
              </thead>
              <tbody>
                {applications.items.map(application => (
                  <tr key={application.id}>
                    <td>{application.jobTitle}</td>
                    <td>{application.status}</td>
                    <td>{formatDateTime(application.appliedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="muted">No applications yet.</p>
          )}
        </section>

        <section>
          <h2>Messages</h2>
          {messages?.items.length ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Sent</th>
                  <th>Replied</th>
                </tr>
              </thead>
              <tbody>
                {messages.items.map(message => (
                  <tr key={message.id}>
                    <td>{message.subject}</td>
                    <td>{formatDateTime(message.createdAt)}</td>
                    <td>{message.isRead ? 'Yes' : 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="muted">No messages sent.</p>
          )}
        </section>

        <section>
          <h2>Talent submissions</h2>
          {talent?.items.length ? (
            <table className="table">
              <thead>
                <tr>
                  <th>Skills</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {talent.items.map(item => (
                  <tr key={item.id}>
                    <td>{item.skills}</td>
                    <td>{formatDateTime(item.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="muted">No talent submissions.</p>
          )}
        </section>
      </Status>

      <Pager page={page} totalPages={applications?.totalPages ?? 1} onChange={setPage} />
    </>
  );
}
