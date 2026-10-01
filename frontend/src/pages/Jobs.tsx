import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { useAuth } from '../auth';
import { Notice, Pager, Status, useAsyncAction } from '../components';

const PAGE_SIZE = 10;

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const filters = {
    search: params.get('search') ?? undefined,
    jobType: params.get('jobType') ?? undefined,
    location: params.get('location') ?? undefined,
    page: Math.max(1, Number(params.get('page')) || 1),
    pageSize: PAGE_SIZE,
  };

  const [searchDraft, setSearchDraft] = useState(filters.search ?? '');

  const { data: facets } = useQuery({
    queryKey: ['job-facets'],
    queryFn: api.jobFacets,
    staleTime: 60_000,
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ['jobs', filters],
    queryFn: () => api.jobs(filters),
  });

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    }
    if (!('page' in changes)) next.delete('page');
    setParams(next, { replace: true });
  }

  const saveJob = useAsyncAction(async (jobId: number, isSaved: boolean) => {
    if (isSaved) await api.unsaveJob(jobId);
    else await api.saveJob(jobId);
    queryClient.invalidateQueries({ queryKey: ['jobs'] });
    queryClient.invalidateQueries({ queryKey: ['saved-jobs'] });
  });

  function submitSearch(event: FormEvent) {
    event.preventDefault();
    update({ search: searchDraft.trim() || null });
  }

  return (
    <section>
      <h1>Open roles</h1>

      <form className="filters" onSubmit={submitSearch} role="search">
        <div className="field">
          <label htmlFor="job-search">Search</label>
          <input
            id="job-search"
            value={searchDraft}
            onChange={event => setSearchDraft(event.target.value)}
            placeholder="Search roles"
          />
        </div>

        <div className="field">
          <label htmlFor="job-type">Job type</label>
          <select
            id="job-type"
            value={filters.jobType ?? ''}
            onChange={event => update({ jobType: event.target.value || null })}
          >
            <option value="">All types</option>
            {facets?.jobTypes.map(type => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="job-location">Location</label>
          <select
            id="job-location"
            value={filters.location ?? ''}
            onChange={event => update({ location: event.target.value || null })}
          >
            <option value="">All locations</option>
            {facets?.locations.map(location => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-actions">
          <button type="submit">Search</button>
          <button type="button" className="button secondary" onClick={() => setParams({}, { replace: true })}>
            Clear
          </button>
        </div>
      </form>

      <Notice kind="error">{saveJob.error}</Notice>

      <Status
        isLoading={isLoading}
        error={error ? String((error as Error).message) : undefined}
        isEmpty={!isLoading && !data?.items.length}
        emptyText="No roles match these filters."
      >
        <p className="muted" role="status">
          {data?.totalCount ?? 0} role{(data?.totalCount ?? 0) === 1 ? '' : 's'} found
        </p>

        <div className="grid">
          {data?.items.map(job => (
            <article className="card" key={job.id}>
              <h2>{job.title}</h2>
              <p className="muted">
                {job.location} · {job.jobType}
              </p>
              {job.closingDate && (
                <p className={job.isClosingSoon ? 'status error' : 'muted'}>
                  Closes {new Date(job.closingDate).toLocaleDateString()}
                  {job.isClosingSoon ? ' — closing soon' : ''}
                </p>
              )}
              <p className="muted">{job.applicationCount} applications</p>

              <div className="actions">
                <Link to={`/jobs/${job.id}`}>View role</Link>
                {isAuthenticated && (
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => saveJob.run(job.id, job.isSaved)}
                    disabled={saveJob.isPending}
                  >
                    {job.isSaved ? 'Unsave' : 'Save'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>

        <Pager
          page={data?.page ?? 1}
          totalPages={data?.totalPages ?? 1}
          onChange={page => update({ page: String(page) })}
        />
      </Status>
    </section>
  );
}
