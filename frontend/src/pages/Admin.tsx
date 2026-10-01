import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api';
import { Notice, Pager, Status, formatDateTime, useAsyncAction } from '../components';
import type { ApplicationStatus } from '../types';

const PAGE_SIZE = 25;

type Queue = 'applications' | 'messages' | 'talent';

const STATUSES: ApplicationStatus[] = ['Submitted', 'Reviewing', 'Accepted', 'Rejected'];

export default function Admin() {
  const [queue, setQueue] = useState<Queue>('applications');
  const [page, setPage] = useState(1);

  const queryClient = useQueryClient();

  const { data: applications, isLoading: loadingApplications, error: appError } = useQuery({
    queryKey: ['admin-applications', { page }],
    queryFn: () => api.adminApplications(page, PAGE_SIZE),
    enabled: queue === 'applications',
  });

  const { data: messages, isLoading: loadingMessages, error: msgError } = useQuery({
    queryKey: ['admin-messages', { page }],
    queryFn: () => api.adminContactMessages(page, PAGE_SIZE),
    enabled: queue === 'messages',
  });

  const { data: talent, isLoading: loadingTalent, error: talentError } = useQuery({
    queryKey: ['admin-talent', { page }],
    queryFn: () => api.adminTalentApplications(page, PAGE_SIZE),
    enabled: queue === 'talent',
  });

  const setStatus = useAsyncAction(async (id: number, status: ApplicationStatus) => {
    await api.setApplicationStatus(id, status);
    queryClient.invalidateQueries({ queryKey: ['admin-applications'] });
  });

  const setReviewed = useAsyncAction(async (id: number, isReviewed: boolean) => {
    await api.reviewTalentApplication(id, isReviewed);
    queryClient.invalidateQueries({ queryKey: ['admin-talent'] });
  });

  function switchQueue(next: Queue) {
    setQueue(next);
    // Each queue is paginated independently; starting again at page 1 avoids an empty page.
    setPage(1);
  }

  const active = queue === 'applications' ? applications : queue === 'messages' ? messages : talent;
  const isLoading =
    queue === 'applications' ? loadingApplications : queue === 'messages' ? loadingMessages : loadingTalent;
  const error = queue === 'applications' ? appError : queue === 'messages' ? msgError : talentError;

  return (
    <section>
      <h1>Administration</h1>

      <div className="tabs" role="tablist">
        {(
          [
            ['applications', 'Job applications'],
            ['messages', 'Messages'],
            ['talent', 'Talent'],
          ] as [Queue, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={queue === id}
            className={queue === id ? 'tab active' : 'tab'}
            onClick={() => switchQueue(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <Notice kind="error">{setStatus.error || setReviewed.error}</Notice>

      <Status
        isLoading={isLoading}
        error={error ? String((error as Error).message) : undefined}
        isEmpty={!isLoading && !active?.items.length}
        emptyText="This queue is empty."
      >
        {queue === 'applications' && (
          <table className="table">
            <caption className="sr-only">Job applications</caption>
            <thead>
              <tr>
                <th scope="col">Candidate</th>
                <th scope="col">Role</th>
                <th scope="col">Applied</th>
                <th scope="col">Status</th>
                <th scope="col">Change status</th>
              </tr>
            </thead>
            <tbody>
              {applications?.items.map(item => (
                <tr key={item.id}>
                  <td>
                    {item.name}
                    <br />
                    <a href={`mailto:${item.email}`}>{item.email}</a>
                    {item.phone && (
                      <>
                        <br />
                        {item.phone}
                      </>
                    )}
                  </td>
                  <td>{item.jobTitle}</td>
                  <td>{formatDateTime(item.appliedAt)}</td>
                  <td>{item.status}</td>
                  <td>
                    <label className="sr-only" htmlFor={`status-${item.id}`}>
                      Status for {item.name}
                    </label>
                    <select
                      id={`status-${item.id}`}
                      value={item.status}
                      onChange={event => setStatus.run(item.id, event.target.value as ApplicationStatus)}
                      disabled={setStatus.isPending}
                    >
                      {STATUSES.map(status => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {queue === 'messages' && (
          <ul className="card-list">
            {messages?.items.map(item => (
              <li className={item.isRead ? 'card' : 'card unread'} key={item.id}>
                <h3>{item.subject}</h3>
                <p className="muted">
                  {item.name} · <a href={`mailto:${item.email}`}>{item.email}</a> ·{' '}
                  {formatDateTime(item.createdAt)}
                </p>
                <p className="preline">{item.message}</p>
              </li>
            ))}
          </ul>
        )}

        {queue === 'talent' && (
          <ul className="card-list">
            {talent?.items.map(item => (
              <li className={item.isReviewed ? 'card' : 'card unread'} key={item.id}>
                <h3>{item.name}</h3>
                <p className="muted">
                  <a href={`mailto:${item.email}`}>{item.email}</a> · {formatDateTime(item.createdAt)}
                </p>
                <p>
                  <strong>Skills:</strong> {item.skills}
                </p>
                {item.experience && <p className="preline">{item.experience}</p>}
                <p className="actions-row">
                  {item.portfolio && (
                    <a href={item.portfolio} target="_blank" rel="noreferrer noopener">
                      Portfolio
                    </a>
                  )}
                  {item.resumeUrl && (
                    <a href={item.resumeUrl} target="_blank" rel="noreferrer noopener">
                      Résumé
                    </a>
                  )}
                </p>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setReviewed.run(item.id, !item.isReviewed)}
                  disabled={setReviewed.isPending}
                >
                  Mark {item.isReviewed ? 'unreviewed' : 'reviewed'}
                </button>
              </li>
            ))}
          </ul>
        )}

        <Pager
          page={active?.page ?? 1}
          totalPages={active?.totalPages ?? 1}
          onChange={setPage}
        />
      </Status>
    </section>
  );
}
