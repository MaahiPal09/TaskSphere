import { useEffect, useState } from 'react';
import { Plus, Grid3x3, Table as TableIcon, Download, FileDown, Filter } from 'lucide-react';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import JobDialog from '../components/JobDialog';
import CompanyCard from '../components/CompanyCard';
import CompanyDetailModal from '../components/CompanyDetailModal';
import JobTable from '../components/JobTable';
import { toast } from 'sonner';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { filterJobsByStatus, getStatusCounts } from '../utils/jobStatus';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;

export default function Companies() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showJobDialog, setShowJobDialog] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [view, setView] = useState('card');
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [showCompanyDetail, setShowCompanyDetail] = useState(false);
  const [exportingPDF, setExportingPDF] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);
  const [reminderDismissed, setReminderDismissed] = useState(() => {
    // Check localStorage for dismissed reminder
    const dismissed = localStorage.getItem('reminder_dismissed');
    return dismissed === 'true';
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/jobs`, { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setJobs(data);

        // Check if reminder should be re-shown (when new not-applied jobs are added)
        const notAppliedCount = data.filter(j => j.applied === 'no').length;
        const storedCount = localStorage.getItem('last_not_applied_count');
        if (storedCount && parseInt(storedCount) < notAppliedCount) {
          // New not-applied jobs added, show reminder again
          setReminderDismissed(false);
          localStorage.setItem('reminder_dismissed', 'false');
        }
        localStorage.setItem('last_not_applied_count', notAppliedCount.toString());
      }
    } catch (error) {
      toast.error('Failed to load job applications');
    } finally {
      setLoading(false);
    }
  };

  const dismissReminder = () => {
    setReminderDismissed(true);
    localStorage.setItem('reminder_dismissed', 'true');
  };

  const handleEdit = (job) => {
    setEditingJob(job);
    setShowJobDialog(true);
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Delete this job application?')) return;

    try {
      const response = await fetch(`${BACKEND_URL}/api/jobs/${jobId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        toast.success('Job application deleted');
        fetchJobs();
      }
    } catch (error) {
      toast.error('Failed to delete job application');
    }
  };

  const handleCompanyClick = (companyName, companyJobs) => {
    setSelectedCompany({ name: companyName, jobs: companyJobs });
    setShowCompanyDetail(true);
  };

  const groupByCompany = (jobsList) => {
    const grouped = {};
    jobsList.forEach(job => {
      if (!grouped[job.company]) {
        grouped[job.company] = [];
      }
      grouped[job.company].push(job);
    });
    return grouped;
  };

  const exportToPDF = async () => {
    setExportingPDF(true);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;

      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      doc.text('Job Applications Tracker', pageWidth / 2, 20, { align: 'center' });

      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth / 2, 28, { align: 'center' });

      const grouped = groupByCompany(filteredJobs);
      const totalCompanies = Object.keys(grouped).length;
      const totalApplications = filteredJobs.length;
      const appliedCount = filteredJobs.filter(j => j.applied === 'yes').length;

      doc.setFontSize(11);
      doc.text(`Total Companies: ${totalCompanies} | Total Applications: ${totalApplications} | Applied: ${appliedCount}`, pageWidth / 2, 36, { align: 'center' });

      const tableData = filteredJobs.map(job => [
        job.company,
        job.role,
        job.date,
        job.applied === 'yes' ? 'Yes' : 'No',
        job.opening_type === 'public' ? 'Public' : 'Internal',
        job.referral === 'yes' ? 'Yes' : job.referral === 'no' ? 'No' : 'N/A',
        job.shortlisted === 'yes' ? 'Yes' : job.shortlisted === 'no' ? 'No' : 'Waiting',
        job.interviews === 'done' ? 'Done' : job.interviews === 'in_process' ? 'In Progress' : 'Waiting',
        job.selected === 'offer' ? 'Offer' : job.selected === 'no' ? 'No' : 'Waiting'
      ]);

      autoTable(doc, {
        startY: 45,
        head: [['Company', 'Role', 'Date', 'Applied', 'Opening', 'Referral', 'Shortlisted', 'Interviews', 'Selected']],
        body: tableData,
        theme: 'grid',
        styles: {
          fontSize: 8,
          cellPadding: 2
        },
        headStyles: {
          fillColor: [39, 39, 42],
          textColor: [244, 244, 245],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [250, 250, 250]
        },
        columnStyles: {
          0: { cellWidth: 25 },
          1: { cellWidth: 25 },
          2: { cellWidth: 20 },
          3: { cellWidth: 15 },
          4: { cellWidth: 18 },
          5: { cellWidth: 18 },
          6: { cellWidth: 20 },
          7: { cellWidth: 22 },
          8: { cellWidth: 18 }
        }
      });

      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(9);
        doc.setTextColor(150);
        doc.text(
          `Page ${i} of ${pageCount}`,
          pageWidth / 2,
          doc.internal.pageSize.height - 10,
          { align: 'center' }
        );
      }

      doc.save(`job-applications-${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF exported successfully!');
    } catch (error) {
      console.error('PDF export error:', error);
      toast.error(`Failed to export PDF: ${error.message}`);
    } finally {
      setExportingPDF(false);
    }
  };

  const filteredJobs = filterJobsByStatus(jobs, statusFilter);
  const groupedJobs = groupByCompany(filteredJobs);
  const statusCounts = getStatusCounts(jobs);

  const filters = [
    { value: 'all', label: 'All' },
    { value: 'not_applied', label: 'Not Applied' },
    { value: 'applied', label: 'Applied' },
    { value: 'shortlisted', label: 'Shortlisted' },
    { value: 'interviewing', label: 'Interviewing' },
    { value: 'got_offer', label: 'Got Offer' },
    { value: 'not_shortlisted', label: 'Not Shortlisted' },
    { value: 'not_selected', label: 'Not Selected' },
    { value: 'has_referral', label: 'Has Referral' },
    { value: 'no_referral', label: 'No Referral' },
  ];

  if (loading) {
    return (
      <Layout>
        <div className="flex min-h-[50vh] items-center justify-center">
          <div role="status" className="animate-pulse text-sm text-muted-foreground">Loading...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8 sm:space-y-10" data-testid="companies-page">
        <header className="space-y-4 sm:space-y-5">
          <div className="space-y-2">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Job Applications</h1>
            <p className="text-sm text-muted-foreground sm:text-base">Track your job search progress</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
            <Button
              data-testid="export-pdf-button"
              variant="outline"
              onClick={exportToPDF}
              disabled={exportingPDF || filteredJobs.length === 0}
              size="sm"
              className="w-full border-border bg-white text-foreground hover:border-primary/30 hover:bg-accent sm:w-auto"
            >
              {exportingPDF ? (
                <Download className="h-4 w-4" />
              ) : (
                <FileDown className="h-4 w-4" />
              )}
              {exportingPDF ? 'Exporting...' : 'Export PDF'}
            </Button>
            <Button
              data-testid="toggle-filters-button"
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              aria-expanded={showFilters}
              aria-controls="status-filters-panel"
              size="sm"
              className="w-full border-border bg-white text-foreground hover:border-primary/30 hover:bg-accent sm:w-auto"
            >
              <Filter className="h-4 w-4" />
              Filters {showFilters ? '✕' : `(${filteredJobs.length})`}
            </Button>
            </div>
            <div role="group" aria-label="Application view" className="flex w-full rounded-lg border border-border bg-white p-1 sm:w-auto">
              <Button
                data-testid="view-card"
                variant="ghost"
                size="sm"
                onClick={() => setView('card')}
                aria-label="Card view"
                aria-pressed={view === 'card'}
                className={`h-9 flex-1 rounded-md px-3 sm:flex-none ${view === 'card' ? 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:text-primary-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
              >
                <Grid3x3 className="h-4 w-4" />
                <span>Cards</span>
              </Button>
              <Button
                data-testid="view-table"
                variant="ghost"
                size="sm"
                onClick={() => setView('table')}
                aria-label="Table view"
                aria-pressed={view === 'table'}
                className={`h-9 flex-1 rounded-md px-3 sm:flex-none ${view === 'table' ? 'bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:text-primary-foreground' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
              >
                <TableIcon className="h-4 w-4" />
                <span>Table</span>
              </Button>
            </div>
            <Button
              data-testid="add-job-button"
              onClick={() => { setEditingJob(null); setShowJobDialog(true); }}
              size="sm"
              className="w-full sm:ml-auto sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Add Application
            </Button>
          </div>
        </header>

        {/* Filters */}
        {showFilters && (
          <div
            id="status-filters-panel"
            role="region"
            aria-label="Status and referral filters"
            className="rounded-xl border border-border bg-white p-4 shadow-card sm:p-5"
            data-testid="status-filters"
          >
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <Button
                  key={filter.value}
                  variant={statusFilter === filter.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setStatusFilter(filter.value)}
                  aria-pressed={statusFilter === filter.value}
                  className="text-xs"
                  data-testid={`filter-${filter.value}`}
                >
                  {filter.label}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Reminder Section for Not Yet Applied */}
        {statusCounts.not_applied > 0 && statusFilter === 'all' && !reminderDismissed && (
          <div className="relative rounded-xl border border-warning/20 bg-white p-4 shadow-card sm:p-5" data-testid="reminder-section">
            <button
              type="button"
              onClick={dismissReminder}
              className="absolute right-3 top-3 rounded-full p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              data-testid="dismiss-reminder-button"
              aria-label="Dismiss reminder"
            >
              <svg className="w-5 h-5 text-muted-foreground hover:text-foreground" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
            <div className="flex flex-col items-start justify-between gap-4 pr-8 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <h2 className="flex items-center gap-2 font-heading text-base font-semibold text-foreground sm:text-lg">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  Application Reminder
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  You have <span className="font-semibold text-warning">{statusCounts.not_applied}</span> {statusCounts.not_applied === 1 ? 'company' : 'companies'} waiting for your application. Don't miss out on these opportunities!
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStatusFilter('not_applied')}
                className="w-full border-warning/30 bg-white text-warning hover:border-warning/50 hover:bg-warning/5 sm:w-auto"
                data-testid="view-not-applied-button"
              >
                View {statusCounts.not_applied} {statusCounts.not_applied === 1 ? 'Company' : 'Companies'}
              </Button>
            </div>
          </div>
        )}

        {filteredJobs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-white px-6 py-10 text-center shadow-card sm:px-8 sm:py-12">
            <p className="text-sm text-muted-foreground">
              {statusFilter === 'all'
                ? 'No job applications yet. Add your first one!'
                : `No applications with "${filters.find(f => f.value === statusFilter)?.label}" status.`
              }
            </p>
            {statusFilter !== 'all' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStatusFilter('all')}
                className="mt-4 border-border bg-white text-foreground hover:bg-accent"
              >
                Clear Filter
              </Button>
            )}
          </div>
        ) : view === 'card' ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-5">
            {Object.entries(groupedJobs).map(([company, companyJobs]) => (
              <CompanyCard
                key={company}
                company={company}
                jobs={companyJobs}
                onClick={() => handleCompanyClick(company, companyJobs)}
              />
            ))}
          </div>
        ) : (
          <JobTable
            jobs={filteredJobs}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </div>

      {showJobDialog && (
        <JobDialog
          open={showJobDialog}
          onClose={() => { setShowJobDialog(false); setEditingJob(null); }}
          onSuccess={fetchJobs}
          job={editingJob}
        />
      )}

      {showCompanyDetail && selectedCompany && (
        <CompanyDetailModal
          open={showCompanyDetail}
          onClose={() => { setShowCompanyDetail(false); setSelectedCompany(null); }}
          company={selectedCompany.name}
          jobs={selectedCompany.jobs}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onRefresh={fetchJobs}
        />
      )}
    </Layout>
  );
}
