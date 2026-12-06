import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Mail } from 'lucide-react';
import { getComplaint } from '../services/complaintApi';
import { parseApiError } from '../utils/errors';
import { formatDate } from '../utils/format';
import StatusBadge from '../components/StatusBadge';
import AiStatusBadge from '../components/AiStatusBadge';
import StatusTimeline from '../components/StatusTimeline';
import ClassificationPanel from '../components/ClassificationPanel';
import AssignPanel from '../components/AssignPanel';
import StatusPanel from '../components/StatusPanel';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import Alert from '../components/Alert';
import Button from '../components/Button';

export default function AdminComplaintDetails() {
  const { id } = useParams();
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState({ key: null, complaint: null, error: '', notFound: false });

  const key = `${id}|${reload}`;
  const loading = result.key !== key;

  useEffect(() => {
    let active = true;
    // The backend lets an admin read any complaint and returns the admin version (AI + owner)
    getComplaint(id)
      .then((complaint) => active && setResult({ key, complaint, error: '', notFound: false }))
      .catch((err) => {
        if (!active) return;
        const status = err.response?.status;
        setResult({
          key,
          complaint: null,
          error: parseApiError(err).message,
          notFound: status === 404 || status === 400,
        });
      });
    return () => {
      active = false;
    };
  }, [key, id]);

  // Every admin action returns the updated complaint. We swap it in, so no extra fetch is needed.
  const apply = (complaint) => setResult((r) => ({ ...r, complaint }));

  if (loading) return <Spinner label="Loading complaint..." />;

  if (result.notFound) {
    return (
      <EmptyState title="Complaint not found" text="It may have been withdrawn, or the link is wrong.">
        <Link to="/admin/complaints" className="text-sm font-semibold text-brand-700 hover:underline">
          Back to all complaints
        </Link>
      </EmptyState>
    );
  }

  if (result.error) {
    return (
      <div className="space-y-3">
        <Alert>{result.error}</Alert>
        <Button variant="secondary" onClick={() => setReload((n) => n + 1)}>
          Try again
        </Button>
      </div>
    );
  }

  const c = result.complaint;

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <Link
        to="/admin/complaints"
        className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        All complaints
      </Link>

      <section className="rounded-xl border border-silver-200 border-t-4 border-t-gold-400 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="break-words text-xl font-bold text-silver-900">{c.title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={c.status} />
            <AiStatusBadge complaint={c} />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-silver-500">
          <span>
            Student: <strong className="font-semibold text-silver-800">{c.createdBy?.name ?? 'Unknown'}</strong>
          </span>
          {c.createdBy?.email && (
            <span className="inline-flex items-center gap-1">
              <Mail className="h-4 w-4 text-brand-500" />
              {c.createdBy.email}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-4 w-4 text-brand-500" />
            Block {c.hostelBlock}, Room {c.roomNumber}
          </span>
          <span>Submitted {formatDate(c.createdAt)}</span>
          {c.resolvedAt && <span>Resolved {formatDate(c.resolvedAt)}</span>}
        </div>

        <h2 className="mt-5 text-sm font-semibold text-silver-700">Description</h2>
        <p className="mt-1 whitespace-pre-wrap break-words text-sm text-silver-700">{c.description}</p>
      </section>

      <ClassificationPanel complaint={c} onUpdated={apply} />

      <div className="grid gap-4 md:grid-cols-2">
        <AssignPanel complaint={c} onUpdated={apply} />
        <StatusPanel complaint={c} onUpdated={apply} />
      </div>

      <section className="rounded-xl border border-silver-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-silver-900">Status history</h2>
        <StatusTimeline history={c.statusHistory} />
      </section>
    </div>
  );
}