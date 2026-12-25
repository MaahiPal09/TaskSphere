import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Mail, MessageSquare, FileText } from 'lucide-react';

const typeLabels = {
  linkedin_referral: 'LinkedIn Referral Request',
  linkedin_internal: 'LinkedIn Internal Opening',
  email_hr: 'Direct HR Email',
  linkedin_hr: 'LinkedIn HR Message',
  role_fit: 'Why This Role',
  about_self: 'About Me (3rd Person)',
};

export default function TemplateTypeSelector({ open, onClose, onSelect, templateTypes }) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="max-h-[90vh] w-[calc(100%-2rem)] overflow-y-auto border-border bg-white p-4 shadow-lg sm:max-w-2xl sm:p-6"
        data-testid="template-type-selector"
      >
        <DialogHeader className="text-left">
          <DialogTitle className="font-heading text-lg font-semibold text-foreground">Choose Template Type</DialogTitle>
          <DialogDescription>Choose a category and template type to start a new template.</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Cold Messages */}
          <section aria-labelledby="template-cold-message-types" className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-info/10">
                <MessageSquare className="h-4 w-4 text-info" />
              </div>
              <h3 id="template-cold-message-types" className="font-heading text-base font-semibold text-foreground">Cold Messages</h3>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {templateTypes.cold_message.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => onSelect(type.value, 'cold_message')}
                    className="group min-h-20 rounded-xl border border-border bg-white p-4 text-left transition-colors hover:border-primary/30 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    data-testid={`select-${type.value}`}
                  >
                    <div className="flex items-start gap-3">
                      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-info" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-foreground transition-colors group-hover:text-primary">{type.label}</div>
                        <div className="mt-1 text-xs leading-5 text-muted-foreground">{type.description}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Application Content */}
          <section aria-labelledby="template-application-content-types" className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-success/10">
                <FileText className="h-4 w-4 text-success" />
              </div>
              <h3 id="template-application-content-types" className="font-heading text-base font-semibold text-foreground">Application Content</h3>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {templateTypes.application_content.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => onSelect(type.value, 'application_content')}
                    className="group min-h-20 rounded-xl border border-border bg-white p-4 text-left transition-colors hover:border-primary/30 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    data-testid={`select-${type.value}`}
                  >
                    <div className="flex items-start gap-3">
                      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-foreground transition-colors group-hover:text-primary">{type.label}</div>
                        <div className="mt-1 text-xs leading-5 text-muted-foreground">{type.description}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
