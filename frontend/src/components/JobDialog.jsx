import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Loader2, Building2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;

export default function JobDialog({ open, onClose, onSuccess, job }) {
  const [formData, setFormData] = useState({
    company: '',
    role: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    applied: 'no',
    opening_type: 'public',
    referral: 'not_available',
    shortlisted: 'waiting',
    interviews: 'waiting',
    selected: 'waiting'
  });
  const [loading, setLoading] = useState(false);
  const [searchingCompany, setSearchingCompany] = useState(false);
  const [companyOptions, setCompanyOptions] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [showCompanyOptions, setShowCompanyOptions] = useState(false);

  useEffect(() => {
    if (job) {
      setFormData({
        company: job.company,
        role: job.role,
        date: job.date,
        applied: job.applied || 'no',
        opening_type: job.opening_type,
        referral: job.referral,
        shortlisted: job.shortlisted,
        interviews: job.interviews,
        selected: job.selected
      });
      if (job.company_logo) {
        setSelectedCompany({
          name: job.company,
          logo_url: job.company_logo,
          domain: job.company_domain
        });
      }
    } else {
      setFormData({
        company: '',
        role: '',
        date: format(new Date(), 'yyyy-MM-dd'),
        applied: 'no',
        opening_type: 'public',
        referral: 'not_available',
        shortlisted: 'waiting',
        interviews: 'waiting',
        selected: 'waiting'
      });
      setSelectedCompany(null);
      setCompanyOptions([]);
    }
  }, [job, open]);

  // Reset shortlisted, interviews, selected when applied changes to 'no'
  useEffect(() => {
    if (formData.applied === 'no') {
      setFormData(prev => ({
        ...prev,
        shortlisted: 'waiting',
        interviews: 'waiting',
        selected: 'waiting'
      }));
    }
  }, [formData.applied]);

  const handleCompanySearch = async () => {
    if (!formData.company.trim() || formData.company.length < 2) {
      toast.error('Enter a company name first');
      return;
    }

    setSearchingCompany(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/companies/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ company_name: formData.company })
      });

      if (response.ok) {
        const options = await response.json();
        setCompanyOptions(options);
        setShowCompanyOptions(true);
        if (options.length === 1) {
          setSelectedCompany(options[0]);
          setFormData({ ...formData, company: options[0].name });
          setShowCompanyOptions(false);
          toast.success('Company identified!');
        }
      } else {
        toast.error('Failed to search company');
      }
    } catch (error) {
      toast.error('Search failed');
    } finally {
      setSearchingCompany(false);
    }
  };

  const handleSelectCompany = (company) => {
    setSelectedCompany(company);
    setFormData({ ...formData, company: company.name });
    setShowCompanyOptions(false);
    toast.success(`Selected ${company.name}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.company.trim() || !formData.role.trim()) {
      toast.error('Company and role are required');
      return;
    }

    setLoading(true);
    try {
      const url = job
        ? `${BACKEND_URL}/api/jobs/${job.job_id}`
        : `${BACKEND_URL}/api/jobs`;

      const method = job ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        company_logo: selectedCompany?.logo_url || null,
        company_domain: selectedCompany?.domain || null
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        toast.success(job ? 'Application updated' : 'Application added');
        onSuccess();
        onClose();
      } else {
        toast.error('Failed to save application');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        data-testid="job-dialog"
        className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto border-border bg-white p-4 shadow-xl sm:max-w-md sm:p-6"
        aria-describedby="job-dialog-description"
      >
        <DialogHeader className="text-left">
          <DialogTitle className="font-heading text-lg font-semibold text-foreground">{job ? 'Edit Application' : 'Add Application'}</DialogTitle>
          <p id="job-dialog-description" className="sr-only">
            {job ? 'Edit your job application details and status' : 'Add a new job application with company, role, date, and track its status'}
          </p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="company" className="text-sm font-medium text-foreground">Company *</Label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <Input
                  id="company"
                  data-testid="job-company-input"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="Company name"
                  required
                  className="h-10 border-border bg-white"
                />
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleCompanySearch}
                disabled={searchingCompany || !formData.company.trim()}
                data-testid="search-company-button"
                aria-label={searchingCompany ? 'Searching companies' : 'Find company logo'}
                aria-busy={searchingCompany}
                className="w-full border-border bg-white text-foreground hover:bg-accent sm:w-auto"
              >
                {searchingCompany ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Find Logo'}
              </Button>
            </div>
            {selectedCompany && (
              <div className="flex items-center gap-3 rounded-lg border border-success/20 bg-success/5 p-3">
                <img
                  src={selectedCompany.logo_url}
                  alt={selectedCompany.name}
                  className="h-9 w-9 shrink-0 rounded border border-border bg-white p-1 object-contain"
                  onError={(e) => e.target.style.display = 'none'}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{selectedCompany.name}</div>
                  {selectedCompany.description && (
                    <div className="text-xs text-muted-foreground truncate">{selectedCompany.description}</div>
                  )}
                </div>
              </div>
            )}
            {showCompanyOptions && companyOptions.length > 1 && (
              <div className="space-y-2 rounded-lg border border-border bg-background-secondary p-3">
                <div className="text-sm font-medium text-foreground">Select the correct company:</div>
                {companyOptions.map((company, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleSelectCompany(company)}
                    className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    data-testid={`company-option-${index}`}
                  >
                    <img
                      src={company.logo_url}
                      alt={company.name}
                      className="h-10 w-10 shrink-0 rounded border border-border bg-white p-1 object-contain"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextElementSibling.style.display = 'flex';
                      }}
                    />
                    <div className="h-10 w-10 shrink-0 items-center justify-center rounded border border-border bg-white" style={{ display: 'none' }}>
                      <Building2 className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm truncate">{company.name}</div>
                      <div className="text-xs text-muted-foreground truncate">{company.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="role" className="text-sm font-medium text-foreground">Role *</Label>
            <Input
              id="role"
              data-testid="job-role-input"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              placeholder="Job role"
              required
              className="h-10 border-border bg-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="date" className="text-sm font-medium text-foreground">Date</Label>
            <Input
              id="date"
              data-testid="job-date-input"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
              className="h-10 border-border bg-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="applied" className="text-sm font-medium text-foreground">Applied</Label>
            <Select
              value={formData.applied}
              onValueChange={(value) => setFormData({ ...formData, applied: value })}
            >
              <SelectTrigger id="applied" data-testid="job-applied-select" className="h-10 border-border bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="opening_type" className="text-sm font-medium text-foreground">Opening Type</Label>
            <Select
              value={formData.opening_type}
              onValueChange={(value) => setFormData({ ...formData, opening_type: value })}
            >
              <SelectTrigger id="opening_type" data-testid="job-opening-select" className="h-10 border-border bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Public</SelectItem>
                <SelectItem value="internal">Internal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="referral" className="text-sm font-medium text-foreground">Referral</Label>
            <Select
              value={formData.referral}
              onValueChange={(value) => setFormData({ ...formData, referral: value })}
            >
              <SelectTrigger id="referral" data-testid="job-referral-select" className="h-10 border-border bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
                <SelectItem value="not_available">Not Available</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Conditional fields - only show when applied = yes */}
          {formData.applied === 'yes' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="shortlisted" className="text-sm font-medium text-foreground">Shortlisted</Label>
                <Select
                  value={formData.shortlisted}
                  onValueChange={(value) => setFormData({ ...formData, shortlisted: value })}
                >
                  <SelectTrigger id="shortlisted" data-testid="job-shortlisted-select" className="h-10 border-border bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                    <SelectItem value="waiting">Waiting</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="interviews" className="text-sm font-medium text-foreground">Interviews</Label>
                <Select
                  value={formData.interviews}
                  onValueChange={(value) => setFormData({ ...formData, interviews: value })}
                >
                  <SelectTrigger id="interviews" data-testid="job-interviews-select" className="h-10 border-border bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="waiting">Waiting</SelectItem>
                    <SelectItem value="in_process">In Process</SelectItem>
                    <SelectItem value="done">Done</SelectItem>
                    <SelectItem value="not_selected">Not Selected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="selected" className="text-sm font-medium text-foreground">Selected</Label>
                <Select
                  value={formData.selected}
                  onValueChange={(value) => setFormData({ ...formData, selected: value })}
                >
                  <SelectTrigger id="selected" data-testid="job-selected-select" className="h-10 border-border bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="offer">Offer</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                    <SelectItem value="waiting">Waiting</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading} className="w-full border-border bg-white text-foreground hover:bg-accent sm:w-auto">
              Cancel
            </Button>
            <Button type="submit" data-testid="job-submit-button" disabled={loading} className="w-full sm:w-auto">
              {loading ? 'Saving...' : job ? 'Update' : 'Add'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
