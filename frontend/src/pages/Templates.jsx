import { useEffect, useState } from 'react';
import { Plus, Copy, Edit2, Trash2, Mail, MessageSquare, FileText } from 'lucide-react';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import TemplateDialog from '../components/TemplateDialog';
import TemplateTypeSelector from '../components/TemplateTypeSelector';
import { toast } from 'sonner';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;

const templateTypes = {
  cold_message: [
    { value: 'linkedin_referral', label: 'LinkedIn Referral Request', icon: MessageSquare, description: 'Ask for referral on LinkedIn' },
    { value: 'linkedin_internal', label: 'LinkedIn Internal Opening', icon: MessageSquare, description: 'Reach out for internal openings' },
    { value: 'email_hr', label: 'Direct HR Email', icon: Mail, description: 'Professional email to HR' },
    { value: 'linkedin_hr', label: 'LinkedIn HR Message', icon: MessageSquare, description: 'Connect with HR on LinkedIn' },
  ],
  application_content: [
    { value: 'role_fit', label: 'Why This Role', icon: FileText, description: 'Explain your fit for the role' },
    { value: 'about_self', label: 'About Me (3rd Person)', icon: FileText, description: 'Professional bio in 3rd person' },
  ]
};

export default function Templates() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/templates`, { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setTemplates(data);
      }
    } catch (error) {
      toast.error('Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  const handleTypeSelected = (type, category) => {
    setSelectedType({ type, category });
    setEditingTemplate(null);
    setShowTypeSelector(false);
    setShowDialog(true);
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setSelectedType({ type: template.template_type, category: template.category });
    setShowDialog(true);
  };

  const handleDelete = async (templateId, templateTitle) => {
    if (!window.confirm(`Delete "${templateTitle}"?\n\nThis action cannot be undone.`)) return;

    setDeletingId(templateId);
    try {
      const response = await fetch(`${BACKEND_URL}/api/templates/${templateId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        toast.success('Template deleted');
        // Remove from local state immediately
        setTemplates(prev => prev.filter(t => t.template_id !== templateId));
      } else {
        const error = await response.json();
        toast.error(error.detail || 'Failed to delete template');
      }
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete template');
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopy = async (content) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success('Copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy');
    }
  };

  const coldMessageTemplates = templates.filter(t => t.category === 'cold_message');
  const applicationContentTemplates = templates.filter(t => t.category === 'application_content');

  const getTypeInfo = (category, type) => {
    const allTypes = [...templateTypes.cold_message, ...templateTypes.application_content];
    return allTypes.find(t => t.value === type);
  };

  const renderTemplateCard = (template) => {
    const typeInfo = getTypeInfo(template.category, template.template_type);
    const Icon = typeInfo?.icon || MessageSquare;
    const isDeleting = deletingId === template.template_id;
    const isColdMessage = template.category === 'cold_message';

    return (
      <div
        key={template.template_id}
        className={`flex h-full flex-col space-y-4 rounded-xl border bg-white p-5 shadow-card transition-colors ${
          isDeleting ? 'pointer-events-none opacity-50' : ''
        } ${
          isColdMessage
            ? 'border-info/20 hover:border-info/40'
            : 'border-success/20 hover:border-success/40'
        }`}
        data-testid={`template-${template.template_id}`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              isColdMessage ? 'bg-info/10 text-info' : 'bg-success/10 text-success'
            }`}>
              <Icon aria-hidden="true" className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="break-words font-heading text-base font-semibold leading-snug text-foreground">{template.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{typeInfo?.label}</p>
            </div>
          </div>
          <div className="flex shrink-0 gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                handleCopy(template.content);
              }}
              className="h-9 w-9 text-muted-foreground hover:text-foreground"
              title="Copy to clipboard"
              aria-label={`Copy ${template.title}`}
              data-testid={`copy-${template.template_id}`}
            >
              <Copy className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                handleEdit(template);
              }}
              className="h-9 w-9 text-muted-foreground hover:text-foreground"
              title="Edit template"
              aria-label={`Edit ${template.title}`}
              data-testid={`edit-${template.template_id}`}
            >
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete(template.template_id, template.title);
              }}
              className="h-9 w-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
              title="Delete template"
              aria-label={`Delete ${template.title}`}
              disabled={isDeleting}
              data-testid={`delete-${template.template_id}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{template.content}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
          <span>{template.content.length} chars</span>
          <span>{template.content.split(' ').filter(Boolean).length} words</span>
        </div>
      </div>
    );
  };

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
      <div className="space-y-8 sm:space-y-10" data-testid="templates-page">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Templates</h1>
            <p className="text-sm text-muted-foreground sm:text-base">Save and reuse your cold messages and application content</p>
          </div>
          <Button
            onClick={() => setShowTypeSelector(true)}
            size="sm"
            className="w-full sm:w-auto"
            data-testid="add-template-button"
          >
            <Plus className="h-4 w-4" />
            New Template
          </Button>
        </header>

        {/* Cold Messages Section - Always visible */}
        <section aria-labelledby="cold-messages-heading" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10">
              <MessageSquare className="h-5 w-5 text-info" />
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <h2 id="cold-messages-heading" className="font-heading text-xl font-semibold text-foreground sm:text-2xl">Cold Messages</h2>
              {coldMessageTemplates.length > 0 && (
                <span className="rounded-full border border-border bg-background-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground" aria-label={`${coldMessageTemplates.length} templates`}>
                  {coldMessageTemplates.length}
                </span>
              )}
            </div>
          </div>

          {coldMessageTemplates.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-white px-6 py-8 text-center shadow-card sm:px-8">
              <p className="font-medium text-foreground">No cold message templates yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Create a template to keep a message ready to reuse.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowTypeSelector(true)}
                className="mt-4 border-border bg-white text-foreground hover:bg-accent"
              >
                <Plus className="h-4 w-4" />
                Create First Template
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 sm:gap-5">
              {coldMessageTemplates.map(renderTemplateCard)}
            </div>
          )}
        </section>

        {/* Application Content Section - Always visible */}
        <section aria-labelledby="application-content-heading" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10">
              <FileText className="h-5 w-5 text-success" />
            </div>
            <div className="flex min-w-0 items-center gap-2">
              <h2 id="application-content-heading" className="font-heading text-xl font-semibold text-foreground sm:text-2xl">Application Content</h2>
              {applicationContentTemplates.length > 0 && (
                <span className="rounded-full border border-border bg-background-secondary px-2 py-0.5 text-xs font-medium text-muted-foreground" aria-label={`${applicationContentTemplates.length} templates`}>
                  {applicationContentTemplates.length}
                </span>
              )}
            </div>
          </div>

          {applicationContentTemplates.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-white px-6 py-8 text-center shadow-card sm:px-8">
              <p className="font-medium text-foreground">No application content templates yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Create reusable content for your applications.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowTypeSelector(true)}
                className="mt-4 border-border bg-white text-foreground hover:bg-accent"
              >
                <Plus className="h-4 w-4" />
                Create First Template
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 sm:gap-5">
              {applicationContentTemplates.map(renderTemplateCard)}
            </div>
          )}
        </section>
      </div>

      {showTypeSelector && (
        <TemplateTypeSelector
          open={showTypeSelector}
          onClose={() => setShowTypeSelector(false)}
          onSelect={handleTypeSelected}
          templateTypes={templateTypes}
        />
      )}

      {showDialog && (
        <TemplateDialog
          open={showDialog}
          onClose={() => { setShowDialog(false); setEditingTemplate(null); setSelectedType(null); }}
          onSuccess={fetchTemplates}
          template={editingTemplate}
          templateType={selectedType}
        />
      )}
    </Layout>
  );
}
