import { Edit2, Trash2 } from 'lucide-react';
import { Button } from './ui/button';

const getStatusColor = (status) => {
  if (status === 'yes' || status === 'done' || status === 'offer') return 'text-success';
  if (status === 'no' || status === 'rejected') return 'text-destructive';
  if (status === 'in_process') return 'text-warning';
  return 'text-muted-foreground';
};

const formatStatus = (status) => {
  return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
};

export default function JobTable({ jobs, onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white shadow-card" data-testid="job-table">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1100px] border-collapse text-left">
          <thead className="border-b border-border bg-background-secondary">
            <tr>
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Company</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Role</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Date</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Applied</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Opening</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Referral</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Shortlisted</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Interviews</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Selected</th>
              <th scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job, index) => (
              <tr
                key={job.job_id}
                data-testid={`job-row-${job.job_id}`}
                className={`border-b border-border transition-colors hover:bg-background-secondary/70 ${
                  index === jobs.length - 1 ? 'border-b-0' : ''
                }`}
              >
                <td className="whitespace-nowrap px-4 py-3 text-sm">
                  <div className="flex items-center gap-2">
                    {job.company_logo && (
                      <img
                        src={job.company_logo}
                        alt={`${job.company} logo`}
                        className="h-6 w-6 rounded border border-border bg-white p-0.5 object-contain"
                        onError={(e) => e.target.style.display = 'none'}
                      />
                    )}
                    <span className="font-medium">{job.company}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-foreground">{job.role}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">{job.date}</td>
                <td className={`whitespace-nowrap px-4 py-3 text-sm font-medium ${getStatusColor(job.applied)}`}>{formatStatus(job.applied)}</td>
                <td className="whitespace-nowrap px-4 py-3 text-sm text-foreground">{formatStatus(job.opening_type)}</td>
                <td className={`whitespace-nowrap px-4 py-3 text-sm font-medium ${getStatusColor(job.referral)}`}>{formatStatus(job.referral)}</td>
                <td className={`whitespace-nowrap px-4 py-3 text-sm font-medium ${getStatusColor(job.shortlisted)}`}>{formatStatus(job.shortlisted)}</td>
                <td className={`whitespace-nowrap px-4 py-3 text-sm font-medium ${getStatusColor(job.interviews)}`}>{formatStatus(job.interviews)}</td>
                <td className={`whitespace-nowrap px-4 py-3 text-sm font-medium ${getStatusColor(job.selected)}`}>{formatStatus(job.selected)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    <Button
                      data-testid={`job-table-edit-${job.job_id}`}
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(job)}
                      aria-label={`Edit ${job.role} at ${job.company}`}
                      className="h-9 w-9 text-muted-foreground hover:text-foreground"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      data-testid={`job-table-delete-${job.job_id}`}
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(job.job_id)}
                      aria-label={`Delete ${job.role} at ${job.company}`}
                      className="h-9 w-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
