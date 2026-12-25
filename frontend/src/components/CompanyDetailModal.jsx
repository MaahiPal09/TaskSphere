import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Edit2, Trash2, Calendar, Building2 } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area.jsx';

const getStatusColor = (status) => {
  if (status === 'yes' || status === 'done' || status === 'offer') return 'text-success';
  if (status === 'no' || status === 'rejected') return 'text-destructive';
  if (status === 'in_process') return 'text-warning';
  return 'text-muted-foreground';
};

const formatStatus = (status) => {
  return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
};

export default function CompanyDetailModal({ open, onClose, company, jobs, onEdit, onDelete, onRefresh }) {
  const handleDelete = async (jobId) => {
    await onDelete(jobId);
    if (jobs.length === 1) {
      onClose();
    }
    onRefresh();
  };

  const latestJob = jobs[0];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="max-h-[85vh] overflow-hidden border-border bg-white p-4 shadow-lg sm:max-w-3xl sm:p-6"
        data-testid="company-detail-modal"
        aria-describedby="company-detail-description"
      >
        <DialogHeader className="text-left">
          <div className="flex min-w-0 items-center gap-3 pr-8">
            {latestJob.company_logo ? (
              <img
                src={latestJob.company_logo}
                alt={`${company} logo`}
                className="h-12 w-12 shrink-0 rounded-lg border border-border bg-background-secondary p-1.5 object-contain"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextElementSibling.style.display = 'flex';
                }}
              />
            ) : null}
            <div className="h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-border bg-background-secondary" style={{ display: latestJob.company_logo ? 'none' : 'flex' }}>
              <Building2 className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="truncate font-heading text-xl font-bold text-foreground sm:text-2xl">{company}</DialogTitle>
              <p className="mt-1 text-sm text-muted-foreground">{jobs.length} {jobs.length === 1 ? 'Application' : 'Applications'}</p>
            </div>
          </div>
          <p id="company-detail-description" className="sr-only">Applications and status details for {company}</p>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-2 sm:pr-4">
          <div className="space-y-3">
            {jobs.map((job, index) => (
              <div
                key={job.job_id}
                data-testid={`company-detail-job-${job.job_id}`}
                className="space-y-4 rounded-xl border border-border bg-background-secondary/50 p-4 transition-colors hover:border-primary/20 sm:p-5"
              >
                <div className="flex items-start justify-between gap-2 sm:gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="break-words font-heading text-base font-semibold text-foreground">{job.role}</h3>
                      {index === 0 && (
                        <span className="rounded-full border border-primary/20 bg-primary/5 px-2 py-0.5 text-xs font-medium text-primary">
                          Latest
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5 shrink-0" />
                      <span>{job.date}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      data-testid={`detail-edit-${job.job_id}`}
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(job)}
                      aria-label={`Edit ${job.role} at ${company}`}
                      className="h-9 w-9 text-muted-foreground hover:text-foreground"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      data-testid={`detail-delete-${job.job_id}`}
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(job.job_id)}
                      aria-label={`Delete ${job.role} at ${company}`}
                      className="h-9 w-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-border pt-4 text-sm sm:grid-cols-3">
                  <div className="min-w-0">
                    <span className="text-xs text-muted-foreground">Applied</span>
                    <div className={`mt-1 inline-flex rounded-full border border-border bg-white px-2 py-1 text-xs font-medium ${getStatusColor(job.applied)}`}>{formatStatus(job.applied)}</div>
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs text-muted-foreground">Opening</span>
                    <div className="mt-1 inline-flex rounded-full border border-border bg-white px-2 py-1 text-xs font-medium text-foreground">{formatStatus(job.opening_type)}</div>
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs text-muted-foreground">Referral</span>
                    <div className={`mt-1 inline-flex rounded-full border border-border bg-white px-2 py-1 text-xs font-medium ${getStatusColor(job.referral)}`}>{formatStatus(job.referral)}</div>
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs text-muted-foreground">Shortlisted</span>
                    <div className={`mt-1 inline-flex rounded-full border border-border bg-white px-2 py-1 text-xs font-medium ${getStatusColor(job.shortlisted)}`}>{formatStatus(job.shortlisted)}</div>
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs text-muted-foreground">Interviews</span>
                    <div className={`mt-1 inline-flex rounded-full border border-border bg-white px-2 py-1 text-xs font-medium ${getStatusColor(job.interviews)}`}>{formatStatus(job.interviews)}</div>
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs text-muted-foreground">Selected</span>
                    <div className={`mt-1 inline-flex rounded-full border border-border bg-white px-2 py-1 text-xs font-medium ${getStatusColor(job.selected)}`}>{formatStatus(job.selected)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
