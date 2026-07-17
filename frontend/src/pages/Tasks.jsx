import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Trash2, 
  CheckSquare, 
  Loader2 
} from 'lucide-react';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch from localStorage
    const storedTasks = localStorage.getItem('crm_tasks');
    if (storedTasks) {
      setTasks(JSON.parse(storedTasks));
    } else {
      const defaultTasks = [
        { id: 1, text: "Follow up on Acme Enterprise proposal", completed: false },
        { id: 2, text: "Prepare slide deck for weekly sync", completed: true },
        { id: 3, text: "Call back Alice regarding license upgrades", completed: false },
        { id: 4, text: "Schedule onboarding session with Bob", completed: false }
      ];
      localStorage.setItem('crm_tasks', JSON.stringify(defaultTasks));
      setTasks(defaultTasks);
    }
    setLoading(false);
  }, []);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    const newTask = {
      id: Date.now(),
      text: newTaskText.trim(),
      completed: false
    };

    const updatedTasks = [...tasks, newTask];
    setTasks(updatedTasks);
    localStorage.setItem('crm_tasks', JSON.stringify(updatedTasks));
    setNewTaskText('');
  };

  const handleToggleTask = (taskId) => {
    const updatedTasks = tasks.map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    setTasks(updatedTasks);
    localStorage.setItem('crm_tasks', JSON.stringify(updatedTasks));
  };

  const handleDeleteTask = (taskId) => {
    const updatedTasks = tasks.filter(t => t.id !== taskId);
    setTasks(updatedTasks);
    localStorage.setItem('crm_tasks', JSON.stringify(updatedTasks));
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh', gap: '10px' }}>
        <Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-primary)' }} />
        <span>Loading tasks agenda...</span>
      </div>
    );
  }

  return (
    <div className="tasks-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Tasks & Reminders</h1>
          <p className="page-description">Manage daily follow-ups, agendas, and client callbacks.</p>
        </div>
      </div>

      {/* Task input form */}
      <form onSubmit={handleAddTask} className="task-input-row">
        <input
          type="text"
          className="form-control"
          placeholder="Add a new task..."
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          style={{ flexGrow: 1 }}
        />
        <button type="submit" className="btn btn-primary">
          <Plus size={16} />
          <span>Add Task</span>
        </button>
      </form>

      {/* Task listing */}
      {tasks.length > 0 ? (
        <div className="task-list">
          {tasks.map(task => (
            <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
              <div className="task-item-left" onClick={() => handleToggleTask(task.id)}>
                <div className={`task-checkbox ${task.completed ? 'checked' : ''}`}>
                  {task.completed && <CheckSquare size={14} />}
                </div>
                <span className="task-text">{task.text}</span>
              </div>
              <button 
                className="btn btn-secondary btn-sm btn-icon-only" 
                onClick={() => handleDeleteTask(task.id)}
                title="Delete Task"
              >
                <Trash2 size={12} style={{ color: 'var(--color-danger)' }} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <CheckSquare size={48} />
          <h4 className="empty-state-title">No tasks found</h4>
          <p className="empty-state-desc">You are all caught up! Create a task above to schedule a callback or reminder.</p>
        </div>
      )}
    </div>
  );
};

export default Tasks;
