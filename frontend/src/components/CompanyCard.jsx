import { Building2, Briefcase, Calendar, ChevronRight } from 'lucide-react';
import { getJobStatus } from '../utils/jobStatus';

const getStatusColor = (status) => {
  if (status === 'yes' || status === 'done' || status === 'offer') return 'text-success';
  if (status === 'no' || status === 'rejected') return 'text-destructive';
  if (status === 'in_process') return 'text-warning';
  return 'text-muted-foreground';
};

const getStatusBadgeColor = (status) => {
  if (status === 'yes' || status === 'done' || status === 'offer') return 'bg-success/20 text-success';
  if (status === 'no' || status === 'rejected') return 'bg-destructive/20 text-destructive';
  if (status === 'in_process') return 'bg-warning/20 text-warning';
  return 'bg-muted/20 text-muted-foreground';
};

const formatStatus = (status) => {
  return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
};

export default function CompanyCard({ company, jobs, onClick }) {
  // Sort jobs by date descending to get the latest
  const sortedJobs = [...jobs].sort((a, b) => new Date(b.date) - new Date(a.date));
  const latestJob = sortedJobs[0];
  const appliedCount = jobs.filter(j => j.applied === 'yes').length;
  const offerCount = jobs.filter(j => j.selected === 'offer').length;
  const interviewingCount = jobs.filter(j => j.interviews === 'in_process' || j.interviews === 'done').length;
  
  // Get overall status for the latest job
  const overallStatus = getJobStatus(latestJob);
  const statusTone = {
    0: 'border-border bg-secondary text-muted-foreground',
    1: 'border-destructive/20 bg-destructive/5 text-destructive',
    2: 'border-primary/20 bg-primary/5 text-primary',
    3: 'border-info/20 bg-info/5 text-info',
    4: 'border-warning/20 bg-warning/5 text-warning',
    5: 'border-success/20 bg-success/5 text-success'
  }[overallStatus.priority] || 'border-border bg-secondary text-muted-foreground';
  
  return (
    <button
      type="button"
      data-testid={`company-card-${company}`}
      onClick={onClick}
      aria-label={`View ${company} application details`}
      aria-haspopup="dialog"
      className="group flex h-full w-full cursor-pointer flex-col space-y-4 rounded-xl border border-border bg-white p-5 text-left shadow-card transition-colors hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      <span className="flex items-start justify-between gap-3">
        <span className="flex min-w-0 flex-1 items-start gap-3">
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
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-border bg-background-secondary" style={{ display: latestJob.company_logo ? 'none' : 'flex' }}>
            <Building2 aria-hidden="true" className="h-6 w-6 text-muted-foreground" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-heading text-base font-semibold text-foreground sm:text-lg">{company}</span>
            <span className="mt-0.5 block text-sm text-muted-foreground">{jobs.length} {jobs.length === 1 ? 'application' : 'applications'}</span>
          </span>
        </span>
        <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
      </span>

      {/* Overall Status Badge */}
      <span className="flex items-center gap-2">
        <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${statusTone}`}>
          {overallStatus.label}
        </span>
      </span>

      {/* Stats */}
      <span className="grid grid-cols-3 gap-2 border-y border-border py-3">
        <span className="text-center">
          <span className="block font-heading text-lg font-bold text-primary">{appliedCount}</span>
          <span className="block text-xs text-muted-foreground">Applied</span>
        </span>
        <span className="text-center">
          <span className="block font-heading text-lg font-bold text-warning">{interviewingCount}</span>
          <span className="block text-xs text-muted-foreground">Interviews</span>
        </span>
        <span className="text-center">
          <span className="block font-heading text-lg font-bold text-success">{offerCount}</span>
          <span className="block text-xs text-muted-foreground">Offers</span>
        </span>
      </span>

      {/* Latest Application Info */}
      <span className="flex-1 space-y-2 text-xs">
        <span className="flex items-center gap-2 text-muted-foreground">
          <Briefcase aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Latest: {latestJob.role}</span>
        </span>
        <span className="flex items-center gap-2 text-muted-foreground">
          <Calendar aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span>{latestJob.date}</span>
        </span>
      </span>
    </button>
  );
}
