import { Link } from 'react-router-dom';
import { MapPin, UserCheck } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate } from '../utils/format';

export default function ComplaintCard({ complaint }) {
  return (
    <Link
      to={`/complaints/${complaint.id}`}
      className="block rounded-xl border border-silver-200 border-l-4 border-l-brand-500 bg-white p-4 shadow-sm transition hover:border-brand-300 hover:border-l-gold-400 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="break-words text-base font-semibold text-silver-900">{complaint.title}</h2>
        <StatusBadge status={complaint.status} />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-silver-500">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-brand-500" />
          Block {complaint.hostelBlock}, Room {complaint.roomNumber}
        </span>
        {complaint.assignedTo && (
          <span className="inline-flex items-center gap-1">
            <UserCheck className="h-3.5 w-3.5 text-brand-500" />
            {complaint.assignedTo.name}
          </span>
        )}
        <span>Submitted {formatDate(complaint.createdAt)}</span>
      </div>
    </Link>
  );
}