import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { toast } from 'sonner';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;

const typeLabels = {
  linkedin_referral: 'LinkedIn Referral Request',
  linkedin_internal: 'LinkedIn Internal Opening',
  email_hr: 'Direct HR Email',
  linkedin_hr: 'LinkedIn HR Message',
  role_fit: 'Why This Role',
  about_self: 'About Me (3rd Person)',
};

export default function TemplateDialog({ open, onClose, onSuccess, template, templateType }) {
  const [formData, setFormData] = useState({
    title: '',
    content: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (template) {
      setFormData({
        title: template.title,
        content: template.content
      });
    } else if (templateType) {
      setFormData({
        title: `My ${typeLabels[templateType.type]}`,
        content: ''
      });
    }
  }, [template, templateType, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Title and content are required');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        category: template?.category || templateType.category,
        template_type: template?.template_type || templateType.type
      };

      const url = template
        ? `${BACKEND_URL}/api/templates/${template.template_id}`
        : `${BACKEND_URL}/api/templates`;

      const method = template ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        toast.success(template ? 'Template updated' : 'Template created');
        onSuccess();
        onClose();
      } else {
        toast.error('Failed to save template');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const wordCount = formData.content.split(/\s+/).filter(Boolean).length;
  const charCount = formData.content.length;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        data-testid="template-dialog"
        className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto border-border bg-white p-4 shadow-lg sm:max-w-2xl sm:p-6"
      >
        <DialogHeader className="text-left">
          <DialogTitle className="font-heading text-lg font-semibold text-foreground">
            {template ? 'Edit Template' : `Create ${typeLabels[templateType?.type] || 'Template'}`}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {template ? 'Edit your template content' : 'Create a new template for reuse'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium text-foreground">Template Title *</Label>
            <Input
              id="title"
              data-testid="template-title-input"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., My LinkedIn Referral Message"
              required
              className="h-10 border-border bg-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content" className="text-sm font-medium text-foreground">Content *</Label>
            <Textarea
              id="content"
              data-testid="template-content-input"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Write your template content here..."
              rows={12}
              className="min-h-[240px] resize-y border-border bg-white leading-6"
              required
            />
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
              <span>{charCount} characters</span>
              <span>{wordCount} words</span>
            </div>
          </div>

          <div className="rounded-lg border border-info/20 bg-info/5 p-3">
            <p className="text-sm leading-6 text-muted-foreground">
              💡 <strong>Tip:</strong> Use placeholders like [Company Name], [Position], [Your Name] to make templates reusable
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="w-full border-border bg-white text-foreground hover:bg-accent sm:w-auto"
            >
              Cancel
            </Button>
            <Button type="submit" data-testid="template-submit-button" disabled={loading} className="w-full sm:w-auto">
              {loading ? 'Saving...' : template ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
