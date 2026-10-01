import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { useAuth } from '../auth';
import {
  Field,
  Notice,
  Status,
  formatDate,
  formatMoney,
  useAsyncAction,
} from '../components';

export default function JobDetail() {
  const { id } = useParams();
  const jobId = Number(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const [showForm, setShowForm] = useState(false);
  const [applied, setApplied] = useState(false);

  const { data: job, isLoading, error } = useQuery({
    queryKey: ['job', jobId],
    queryFn: () => api.job(jobId),
    enabled: Number.isFinite(jobId),
  });

  const saveJob = useAsyncAction(async () => {
    if (!job) return;
    if (job.isSaved) await api.unsaveJob(jobId);
    else await api.saveJob(jobId);
    queryClient.invalidateQueries({ queryKey: ['job', jobId] });
    queryClient.invalidateQueries({ queryKey: ['jobs'] });
    queryClient.invalidateQueries({ queryKey: ['saved-jobs'] });
  });

  const apply = useAsyncAction(async (form: HTMLFormElement) => {
    const values = new FormData(form);
    const text = (key: string) => {
      const value = String(values.get(key) ?? '').trim();
      return value.length ? value : null;
    };

    await api.applyToJob(jobId, {
      name: String(values.get('name') ?? '').trim(),
      email: String(values.get('email') ?? '').trim(),
      phone: text('phone'),
      coverLetter: text('coverLetter'),
      resumeUrl: text('resumeUrl'),
    });

    queryClient.invalidateQueries({ queryKey: ['job', jobId] });
    queryClient.invalidateQueries({ queryKey: ['my-applications'] });
    setApplied(true);
    setShowForm(false);
  });

  if (!Number.isFinite(jobId)) {
    return (
      <section className="detail">
        <h1>Role not found</h1>
        <p>That role reference is not valid.</p>
        <Link className="button" to="/jobs">
          Back to jobs
        </Link>
      </section>
    );
  }

  function requireLogin(): boolean {
    if (isAuthenticated) return false;
    navigate('/login', { state: { from: `/jobs/${jobId}` } });
    return true;
  }

  const salary =
    job?.salaryMin != null && job?.salaryMax != null
      ? `${formatMoney(job.salaryMin)} – ${formatMoney(job.salaryMax)}`
      : job?.salaryMin != null
        ? `From ${formatMoney(job.salaryMin)}`
        : 'Not disclosed';

  return (
    <section>
      <Status
        isLoading={isLoading}
        error={error ? String((error as Error).message) : undefined}
        isEmpty={!isLoading && !job}
        emptyText="That role is no longer available."
      >
        {job && (
          <article className="detail">
            <h1>{job.title}</h1>
            <p className="muted">
              {job.location} · {job.jobType} · Posted {formatDate(job.createdAt)}
            </p>
            {job.closingDate && (
              <p className={job.isClosingSoon ? 'status error' : 'muted'}>
                Closes {formatDate(job.closingDate)}
                {job.isClosingSoon ? ' — closing soon' : ''}
              </p>
            )}
            <p className="price">{salary}</p>

            <section>
              <h2>About the role</h2>
              <p className="preline">{job.description}</p>
            </section>

            {job.requirements && (
              <section>
                <h2>Requirements</h2>
                <p className="preline">{job.requirements}</p>
              </section>
            )}

            <div className="actions">
              <button
                type="button"
                onClick={() => {
                  if (requireLogin()) return;
                  setShowForm(open => !open);
                }}
              >
                Apply for this role
              </button>
              {isAuthenticated && (
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => saveJob.run()}
                  disabled={saveJob.isPending}
                >
                  {job.isSaved ? 'Remove from saved' : 'Save for later'}
                </button>
              )}
            </div>

            <Notice kind="error">{saveJob.error}</Notice>
            <Notice kind="success">{applied ? 'Application received. We will be in touch.' : ''}</Notice>

            {showForm && (
              <form className="detail" onSubmit={event => { event.preventDefault(); apply.run(event.currentTarget); }} noValidate>
                <h2>Apply</h2>

                <Field label="Full name" name="name" required autoComplete="name" />
                <Field label="Email" name="email" type="email" required autoComplete="email" />
                <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
                <Field label="Cover letter" name="coverLetter" multiline rows={5} />
                <Field
                  label="Resume link"
                  name="resumeUrl"
                  type="url"
                  placeholder="https://…"
                />

                <Notice kind="error">{apply.error}</Notice>

                <div className="actions">
                  <button type="submit" disabled={apply.isPending}>
                    {apply.isPending ? 'Sending…' : 'Submit application'}
                  </button>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setShowForm(false)}
                    disabled={apply.isPending}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </article>
        )}
      </Status>
    </section>
  );
}
