import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import TaskDialog from '../components/TaskDialog';
import { format } from 'date-fns';
import { toast } from 'sonner';

const BACKEND_URL = import.meta.env.REACT_APP_BACKEND_URL;

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTaskDialog, setShowTaskDialog] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tasksRes, jobsRes] = await Promise.all([
        fetch(`${BACKEND_URL}/api/tasks`, { credentials: 'include' }),
        fetch(`${BACKEND_URL}/api/jobs`, { credentials: 'include' })
      ]);

      if (tasksRes.ok) {
        const tasksData = await tasksRes.json();
        setTasks(tasksData);
      }
      if (jobsRes.ok) {
        const jobsData = await jobsRes.json();
        setJobs(jobsData);
      }
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const todayTasks = tasks.filter(t => t.date === format(new Date(), 'yyyy-MM-dd') && !t.completed);
  const completedToday = tasks.filter(t => t.date === format(new Date(), 'yyyy-MM-dd') && t.completed).length;
  const activeJobs = jobs.filter(j => j.selected === 'waiting').length;

  const toggleComplete = async (taskId, completed) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ completed: !completed })
      });

      if (response.ok) {
        fetchData();
      }
    } catch (error) {
      toast.error('Failed to update task');
    }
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
      <div className="space-y-8 sm:space-y-10" data-testid="dashboard-container">
        <header className="space-y-2">
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Dashboard</h1>
          <p className="text-sm text-muted-foreground sm:text-base">Welcome back! Here's your overview.</p>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          <div className="rounded-xl border border-border bg-white p-5 shadow-card sm:p-6" data-testid="stat-tasks-today">
            <div className="text-sm font-medium text-muted-foreground">Tasks Today</div>
            <div className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{todayTasks.length}</div>
            <div className="mt-2 text-xs text-muted-foreground">{completedToday} completed</div>
          </div>

          <div className="rounded-xl border border-border bg-white p-5 shadow-card sm:p-6" data-testid="stat-active-applications">
            <div className="text-sm font-medium text-muted-foreground">Active Applications</div>
            <div className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary sm:text-4xl">{activeJobs}</div>
            <div className="mt-2 text-xs text-muted-foreground">In progress</div>
          </div>

          <div className="rounded-xl border border-border bg-white p-5 shadow-card sm:col-span-2 sm:p-6 lg:col-span-1" data-testid="stat-total-applications">
            <div className="text-sm font-medium text-muted-foreground">Total Applications</div>
            <div className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{jobs.length}</div>
            <div className="mt-2 text-xs text-muted-foreground">All time</div>
          </div>
        </div>

        <section className="space-y-4" aria-labelledby="todays-tasks-heading">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 id="todays-tasks-heading" className="font-heading text-xl font-semibold text-foreground sm:text-2xl">Today's Tasks</h2>
            <Button data-testid="add-task-button" onClick={() => setShowTaskDialog(true)} size="sm" className="w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Add Task
            </Button>
          </div>

          {todayTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-white px-6 py-10 text-center shadow-card sm:px-8 sm:py-12">
              <h3 className="font-heading text-base font-semibold text-foreground">Nothing on your list yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">No tasks for today. Add one to get started!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {todayTasks.map(task => (
                <div
                  key={task.task_id}
                  data-testid={`task-item-${task.task_id}`}
                  className="flex items-start gap-3 rounded-xl border border-border bg-white p-4 shadow-card transition-colors hover:border-primary/30 sm:gap-4 sm:p-5"
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleComplete(task.task_id, task.completed)}
                    aria-label={`Mark ${task.title} as complete`}
                    className="mt-1 h-4 w-4 flex-shrink-0 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    data-testid={`task-checkbox-${task.task_id}`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="break-words text-sm font-medium text-foreground sm:text-base">{task.title}</div>
                    {task.description && (
                      <div className="text-xs sm:text-sm text-muted-foreground mt-1 break-words">{task.description}</div>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${task.priority === 'high' ? 'bg-destructive/20 text-destructive' :
                          task.priority === 'medium' ? 'bg-warning/20 text-warning' :
                            'bg-info/20 text-info'
                        }`}>
                        {task.priority}
                      </span>
                      {task.tags.map(tag => (
                        <span key={tag} className="rounded-full border border-border bg-background-secondary px-2 py-0.5 text-xs text-muted-foreground">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {showTaskDialog && (
        <TaskDialog
          open={showTaskDialog}
          onClose={() => setShowTaskDialog(false)}
          onSuccess={fetchData}
        />
      )}
    </Layout>
  );
}
