import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import TaskDialog from '../components/TaskDialog';
import TaskCard from '../components/TaskCard';
import { toast } from 'sonner';
import { isToday, isTomorrow, isFuture, isPast } from 'date-fns';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/tasks`, { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      }
    } catch (error) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowTaskDialog(true);
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;

    try {
      const response = await fetch(`${BACKEND_URL}/api/tasks/${taskId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (response.ok) {
        toast.success('Task deleted');
        fetchTasks();
      }
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const handleToggleComplete = async (taskId, completed) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ completed: !completed })
      });

      if (response.ok) {
        fetchTasks();
      }
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'active') return !task.completed;
    return true;
  });

  const groupTasksByDate = () => {
    const groups = {
      overdue: [],
      today: [],
      tomorrow: [],
      upcoming: []
    };

    filteredTasks.forEach(task => {
      const taskDate = new Date(task.date);
      if (isPast(taskDate) && !isToday(taskDate) && !task.completed) {
        groups.overdue.push(task);
      } else if (isToday(taskDate)) {
        groups.today.push(task);
      } else if (isTomorrow(taskDate)) {
        groups.tomorrow.push(task);
      } else if (isFuture(taskDate)) {
        groups.upcoming.push(task);
      }
    });

    return groups;
  };

  const taskGroups = groupTasksByDate();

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
      <div className="space-y-8 sm:space-y-10" data-testid="tasks-page">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Tasks</h1>
            <p className="text-sm text-muted-foreground sm:text-base">Manage your tasks and stay organized</p>
          </div>
          <Button
            data-testid="add-task-button"
            onClick={() => { setEditingTask(null); setShowTaskDialog(true); }}
            size="sm"
            className="w-full sm:w-auto"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Task
          </Button>
        </header>

        <div className="flex w-full gap-2 sm:w-auto" role="group" aria-label="Filter tasks">
          <Button
            data-testid="filter-all"
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
            className="h-10 flex-1 sm:flex-none"
          >
            All
          </Button>
          <Button
            data-testid="filter-active"
            variant={filter === 'active' ? 'default' : 'outline'}
            size="sm"
            aria-pressed={filter === 'active'}
            onClick={() => setFilter('active')}
            className="h-10 flex-1 sm:flex-none"
          >
            Active
          </Button>
          <Button
            data-testid="filter-completed"
            variant={filter === 'completed' ? 'default' : 'outline'}
            size="sm"
            aria-pressed={filter === 'completed'}
            onClick={() => setFilter('completed')}
            className="h-10 flex-1 sm:flex-none"
          >
            Completed
          </Button>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-white px-6 py-10 text-center shadow-card sm:px-8 sm:py-12">
            <p className="text-sm text-muted-foreground">No tasks found. Create your first task!</p>
          </div>
        ) : (
          <div className="space-y-8">
            {taskGroups.overdue.length > 0 && (
              <section aria-labelledby="overdue-tasks-heading" className="space-y-3">
                <h2 id="overdue-tasks-heading" className="font-heading text-sm font-semibold tracking-wide text-destructive">Overdue</h2>
                <div className="space-y-3">
                  {taskGroups.overdue.map(task => (
                    <TaskCard
                      key={task.task_id}
                      task={task}
                      onToggle={handleToggleComplete}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </section>
            )}

            {taskGroups.today.length > 0 && (
              <section aria-labelledby="today-tasks-heading" className="space-y-3">
                <h2 id="today-tasks-heading" className="font-heading text-sm font-semibold tracking-wide text-foreground">Today</h2>
                <div className="space-y-3">
                  {taskGroups.today.map(task => (
                    <TaskCard
                      key={task.task_id}
                      task={task}
                      onToggle={handleToggleComplete}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </section>
            )}

            {taskGroups.tomorrow.length > 0 && (
              <section aria-labelledby="tomorrow-tasks-heading" className="space-y-3">
                <h2 id="tomorrow-tasks-heading" className="font-heading text-sm font-semibold tracking-wide text-foreground">Tomorrow</h2>
                <div className="space-y-3">
                  {taskGroups.tomorrow.map(task => (
                    <TaskCard
                      key={task.task_id}
                      task={task}
                      onToggle={handleToggleComplete}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </section>
            )}

            {taskGroups.upcoming.length > 0 && (
              <section aria-labelledby="upcoming-tasks-heading" className="space-y-3">
                <h2 id="upcoming-tasks-heading" className="font-heading text-sm font-semibold tracking-wide text-foreground">Upcoming</h2>
                <div className="space-y-3">
                  {taskGroups.upcoming.map(task => (
                    <TaskCard
                      key={task.task_id}
                      task={task}
                      onToggle={handleToggleComplete}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {showTaskDialog && (
        <TaskDialog
          open={showTaskDialog}
          onClose={() => { setShowTaskDialog(false); setEditingTask(null); }}
          onSuccess={fetchTasks}
          task={editingTask}
        />
      )}
    </Layout>
  );
}
