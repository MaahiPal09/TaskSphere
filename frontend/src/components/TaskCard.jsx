import { Edit2, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { format, isValid, parseISO } from 'date-fns';

export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const parsedDate = parseISO(task.date);
  const displayDate = isValid(parsedDate) ? format(parsedDate, 'MMM d, yyyy') : task.date;

  return (
    <div
      data-testid={`task-card-${task.task_id}`}
      className="flex items-start gap-3 rounded-xl border border-border bg-white p-4 shadow-card transition-colors hover:border-primary/30 sm:gap-4 sm:p-5"
    >
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.task_id, task.completed)}
        aria-label={`Mark ${task.title} as ${task.completed ? 'active' : 'complete'}`}
        className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        data-testid={`task-checkbox-${task.task_id}`}
      />

      <div className="min-w-0 flex-1">
        <div className={`break-words text-sm font-medium sm:text-base ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
          {task.title}
        </div>
        {task.description && (
          <div className="mt-1 break-words text-xs text-muted-foreground sm:text-sm">{task.description}</div>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={`rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
            task.priority === 'high' ? 'border-destructive/20 bg-destructive/10 text-destructive' :
            task.priority === 'medium' ? 'border-warning/20 bg-warning/10 text-warning' :
            'border-info/20 bg-info/10 text-info'
          }`}>
            {task.priority}
          </span>
          {task.tags.map(tag => (
            <span key={tag} className="rounded-full border border-border bg-background-secondary px-2 py-0.5 text-xs text-muted-foreground">
              {tag}
            </span>
          ))}
          <time dateTime={task.date} className="text-xs text-muted-foreground">{displayDate}</time>
        </div>
      </div>

      <div className="flex shrink-0 gap-1">
        <Button
          data-testid={`task-edit-${task.task_id}`}
          variant="ghost"
          size="icon"
          onClick={() => onEdit(task)}
          aria-label={`Edit task: ${task.title}`}
          className="h-9 w-9 text-muted-foreground hover:text-foreground"
        >
          <Edit2 className="h-4 w-4" />
        </Button>
        <Button
          data-testid={`task-delete-${task.task_id}`}
          variant="ghost"
          size="icon"
          onClick={() => onDelete(task.task_id)}
          aria-label={`Delete task: ${task.title}`}
          className="h-9 w-9 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
