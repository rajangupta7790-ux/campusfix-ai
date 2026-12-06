import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import AiStatusBadge from './AiStatusBadge';
import { formatDate } from '../utils/format';

export default function ComplaintTable({ complaints }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-silver-200 bg-white shadow-sm">
      <table className="w-full min-w-[960px] text-left text-sm">
        <thead className="border-b border-silver-200 bg-silver-100 text-xs uppercase tracking-wide text-silver-600">
          <tr>
            <th className="px-3 py-2.5">Complaint</th>
            <th className="px-3 py-2.5">Student</th>
            <th className="px-3 py-2.5">Location</th>
            <th className="px-3 py-2.5">Category</th>
            <th className="px-3 py-2.5">Priority</th>
            <th className="px-3 py-2.5">Status</th>
            <th className="px-3 py-2.5">Assigned to</th>
            <th className="px-3 py-2.5">AI / Review</th>
            <th className="px-3 py-2.5">Submitted</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-silver-100">
          {complaints.map((c) => (
            <tr key={c.id} className="transition-colors hover:bg-brand-50/50">
              <td className="max-w-[220px] px-3 py-2.5">
                <Link
                  to={`/admin/complaints/${c.id}`}
                  className="line-clamp-2 break-words font-semibold text-brand-700 hover:text-brand-900 hover:underline"
                >
                  {c.title}
                </Link>
              </td>
              <td className="px-3 py-2.5">
                <div className="text-silver-900">{c.createdBy?.name ?? 'Unknown'}</div>
                <div className="text-xs text-silver-500">{c.createdBy?.email}</div>
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-silver-600">
                {c.hostelBlock} / {c.roomNumber}
              </td>
              {/* Faded until an admin has reviewed them: before that they are only defaults */}
              <td className={`px-3 py-2.5 ${c.reviewedByAdmin ? 'font-medium text-silver-900' : 'text-silver-400'}`}>
                {c.category}
              </td>
              <td className={`px-3 py-2.5 ${c.reviewedByAdmin ? '' : 'opacity-50'}`}>
                <PriorityBadge priority={c.priority} />
              </td>
              <td className="px-3 py-2.5">
                <StatusBadge status={c.status} />
              </td>
              <td className="px-3 py-2.5 text-silver-700">
                {c.assignedTo?.name ?? <span className="text-silver-400">Unassigned</span>}
              </td>
              <td className="px-3 py-2.5">
                <AiStatusBadge complaint={c} />
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-xs text-silver-500">
                {formatDate(c.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}