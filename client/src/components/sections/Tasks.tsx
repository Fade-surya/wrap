import React, { useState, useMemo, useCallback } from 'react';
import { Plus, Trash2, Calendar, Flag, Filter, Search, CheckCircle2, Circle, Star } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useNotification } from '../../hooks/useNotification';
import { useAccessibility } from '../../hooks/useAccessibility';
import { TASK_PRIORITIES } from '../../lib/constants';

interface Task {
  id: number;
  text: string;
  priority: 'low' | 'medium' | 'high';
  category: string;
  dueDate: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
  starred: boolean;
  subtasks: Array<{ id: number; text: string; completed: boolean }>;
  tags: string[];
  estimatedTime: number; // in minutes
  actualTime?: number; // in minutes
}

type FilterType = 'all' | 'pending' | 'completed' | 'high' | 'today' | 'overdue' | 'starred';
type SortType = 'created' | 'due' | 'priority' | 'alphabetical';

export default function Tasks() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('studyBFF_tasks', []);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newTaskCategory, setNewTaskCategory] = useState('general');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [newTaskEstimatedTime, setNewTaskEstimatedTime] = useState(30);
  const [filter, setFilter] = useState<FilterType>('all');
  const [sortBy, setSortBy] = useState<SortType>('created');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCompleted, setShowCompleted] = useState(true);
  const { showNotification } = useNotification();
  const { announceToScreenReader } = useAccessibility();

  // Get unique categories from tasks
  const categories = useMemo(() => {
    const cats = ['general', ...new Set(tasks.map(task => task.category))];
    return cats.filter(Boolean);
  }, [tasks]);

  // Enhanced task filtering and sorting
  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks.filter(task => {
      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        if (!task.text.toLowerCase().includes(searchLower) && 
            !task.category.toLowerCase().includes(searchLower) &&
            !task.tags.some(tag => tag.toLowerCase().includes(searchLower))) {
          return false;
        }
      }

      // Main filter
      const today = new Date().toDateString();
      const taskDueDate = task.dueDate ? new Date(task.dueDate) : null;
      const isOverdue = taskDueDate && taskDueDate < new Date() && !task.completed;
      const isDueToday = taskDueDate && taskDueDate.toDateString() === today;

      switch (filter) {
        case 'pending':
          return !task.completed;
        case 'completed':
          return task.completed;
        case 'high':
          return task.priority === 'high' && !task.completed;
        case 'today':
          return isDueToday;
        case 'overdue':
          return isOverdue;
        case 'starred':
          return task.starred;
        default:
          return showCompleted || !task.completed;
      }
    });

    // Sort tasks
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'due':
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'alphabetical':
          return a.text.localeCompare(b.text);
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return filtered;
  }, [tasks, filter, sortBy, searchTerm, showCompleted]);

  // Add task with enhanced features
  const addTask = useCallback(() => {
    if (newTaskText.trim()) {
      const task: Task = {
        id: Date.now(),
        text: newTaskText.trim(),
        priority: newTaskPriority,
        category: newTaskCategory,
        dueDate: newTaskDueDate,
        completed: false,
        createdAt: new Date().toISOString(),
        starred: false,
        subtasks: [],
        tags: [],
        estimatedTime: newTaskEstimatedTime
      };
      
      setTasks(prev => [task, ...prev]);
      setNewTaskText('');
      setNewTaskPriority('medium');
      setNewTaskCategory('general');
      setNewTaskDueDate('');
      setNewTaskEstimatedTime(30);
      
      showNotification('Task added successfully! ✅', 'success');
      announceToScreenReader(`Task "${task.text}" added`);
    }
  }, [newTaskText, newTaskPriority, newTaskCategory, newTaskDueDate, newTaskEstimatedTime, setTasks, showNotification, announceToScreenReader]);

  // Toggle task completion
  const toggleTask = useCallback((taskId: number) => {
    setTasks(prev => prev.map(task => {
      if (task.id === taskId) {
        const updatedTask = { 
          ...task, 
          completed: !task.completed,
          completedAt: !task.completed ? new Date().toISOString() : undefined
        };
        
        if (!task.completed) {
          showNotification('Task completed! Great job! 🎉', 'success');
          announceToScreenReader(`Task "${task.text}" completed`);
        } else {
          announceToScreenReader(`Task "${task.text}" marked as pending`);
        }
        
        return updatedTask;
      }
      return task;
    }));
  }, [setTasks, showNotification, announceToScreenReader]);

  // Toggle task star
  const toggleStar = useCallback((taskId: number) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, starred: !task.starred } : task
    ));
  }, [setTasks]);

  // Delete task
  const deleteTask = useCallback((taskId: number) => {
    const task = tasks.find(t => t.id === taskId);
    setTasks(prev => prev.filter(task => task.id !== taskId));
    showNotification('Task deleted', 'warning');
    if (task) {
      announceToScreenReader(`Task "${task.text}" deleted`);
    }
  }, [tasks, setTasks, showNotification, announceToScreenReader]);

  // Calculate statistics
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const overdue = tasks.filter(task => {
      const dueDate = task.dueDate ? new Date(task.dueDate) : null;
      return dueDate && dueDate < new Date() && !task.completed;
    }).length;
    const dueToday = tasks.filter(task => {
      const dueDate = task.dueDate ? new Date(task.dueDate) : null;
      return dueDate && dueDate.toDateString() === new Date().toDateString();
    }).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { total, completed, overdue, dueToday, completionRate };
  }, [tasks]);

  // Format date display
  const formatDate = useCallback((dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
    if (diffDays <= 7) return `In ${diffDays} days`;
    
    return date.toLocaleDateString();
  }, []);

  // Get priority styling
  const getPriorityStyle = useCallback((priority: string) => {
    const priorityObj = TASK_PRIORITIES.find(p => p.value === priority);
    return { background: priorityObj?.color || 'var(--success)', color: 'white' };
  }, []);

  // Check if task is overdue
  const isOverdue = useCallback((task: Task) => {
    if (!task.dueDate || task.completed) return false;
    return new Date(task.dueDate) < new Date();
  }, []);

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case 'n':
            event.preventDefault();
            document.getElementById('newTaskInput')?.focus();
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  return (
    <section className="section active">
      <div className="section-header">
        <h2>✅ Advanced Task Manager</h2>
        <p>Stay organized with smart task management and analytics</p>
      </div>
      
      <div className="tool-card">
        <div className="card-header">
          <CheckCircle2 size={24} />
          <h3>My Tasks</h3>
        </div>
        
        {/* Enhanced Task Input */}
        <div className="space-y-4 mb-6">
          <div className="flex gap-3">
            <input
              id="newTaskInput"
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTask()}
              className="flex-1 p-3 border-2 rounded-lg transition-all duration-300 focus:scale-[1.02]"
              style={{ 
                borderColor: 'var(--border)',
                background: 'var(--surface)',
                color: 'var(--text-primary)'
              }}
              placeholder="Add a new task... (Ctrl/Cmd + N to focus)"
              maxLength={200}
            />
            <button 
              className="btn-primary px-4 transition-all duration-300 hover:scale-105" 
              onClick={addTask}
              aria-label="Add task"
            >
              <Plus size={20} />
            </button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <select
              value={newTaskPriority}
              onChange={(e) => setNewTaskPriority(e.target.value as 'low' | 'medium' | 'high')}
              className="p-2 border-2 rounded-lg text-sm"
              style={{ 
                borderColor: 'var(--border)',
                background: 'var(--surface)',
                color: 'var(--text-primary)'
              }}
            >
              {TASK_PRIORITIES.map(priority => (
                <option key={priority.value} value={priority.value}>
                  {priority.label} Priority
                </option>
              ))}
            </select>
            
            <select
              value={newTaskCategory}
              onChange={(e) => setNewTaskCategory(e.target.value)}
              className="p-2 border-2 rounded-lg text-sm"
              style={{ 
                borderColor: 'var(--border)',
                background: 'var(--surface)',
                color: 'var(--text-primary)'
              }}
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
            
            <input
              type="date"
              value={newTaskDueDate}
              onChange={(e) => setNewTaskDueDate(e.target.value)}
              className="p-2 border-2 rounded-lg text-sm"
              style={{ 
                borderColor: 'var(--border)',
                background: 'var(--surface)',
                color: 'var(--text-primary)'
              }}
            />
            
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={newTaskEstimatedTime}
                onChange={(e) => setNewTaskEstimatedTime(parseInt(e.target.value) || 30)}
                min="5"
                max="480"
                step="5"
                className="p-2 border-2 rounded-lg text-sm w-20"
                style={{ 
                  borderColor: 'var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--text-primary)'
                }}
              />
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>min</span>
            </div>
          </div>
        </div>
        
        {/* Enhanced Filters and Search */}
        <div className="space-y-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <div className="flex items-center gap-2 flex-1">
              <Search size={16} style={{ color: 'var(--text-secondary)' }} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 p-2 border-2 rounded-lg text-sm"
                style={{ 
                  borderColor: 'var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--text-primary)'
                }}
                placeholder="Search tasks, categories, or tags..."
              />
            </div>
            
            <div className="flex items-center gap-2">
              <Filter size={16} style={{ color: 'var(--text-secondary)' }} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortType)}
                className="p-2 border-2 rounded-lg text-sm"
                style={{ 
                  borderColor: 'var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--text-primary)'
                }}
              >
                <option value="created">Sort by Created</option>
                <option value="due">Sort by Due Date</option>
                <option value="priority">Sort by Priority</option>
                <option value="alphabetical">Sort Alphabetically</option>
              </select>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'All Tasks', count: tasks.length },
              { id: 'pending', label: 'Pending', count: tasks.filter(t => !t.completed).length },
              { id: 'completed', label: 'Completed', count: tasks.filter(t => t.completed).length },
              { id: 'high', label: 'High Priority', count: tasks.filter(t => t.priority === 'high' && !t.completed).length },
              { id: 'today', label: 'Due Today', count: stats.dueToday },
              { id: 'overdue', label: 'Overdue', count: stats.overdue },
              { id: 'starred', label: 'Starred', count: tasks.filter(t => t.starred).length }
            ].map(filterOption => (
              <button
                key={filterOption.id}
                className={`btn-secondary text-sm px-3 py-1 transition-all duration-300 hover:scale-105 ${
                  filter === filterOption.id ? 'active' : ''
                }`}
                onClick={() => setFilter(filterOption.id as FilterType)}
                style={filter === filterOption.id ? { 
                  background: 'var(--primary-color)', 
                  color: 'white',
                  borderColor: 'var(--primary-color)'
                } : {}}
              >
                {filterOption.label}
                {filterOption.count > 0 && (
                  <span className="ml-1 px-1 py-0 text-xs rounded-full" 
                        style={{ background: 'rgba(255,255,255,0.2)' }}>
                    {filterOption.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        
        {/* Enhanced Task List */}
        <div className="space-y-3 mb-6">
          {filteredAndSortedTasks.length === 0 ? (
            <div className="text-center py-12" style={{ color: 'var(--text-secondary)' }}>
              <div className="text-6xl mb-4">📝</div>
              <p className="text-lg mb-2">
                {searchTerm || filter !== 'all' ? 'No matching tasks found' : 'No tasks yet'}
              </p>
              <p className="text-sm">
                {searchTerm || filter !== 'all' ? 'Try adjusting your search or filters' : 'Add your first task above to get started!'}
              </p>
            </div>
          ) : (
            filteredAndSortedTasks.map(task => (
              <div
                key={task.id}
                className={`group flex items-center gap-4 p-4 rounded-xl border transition-all duration-300 hover:translate-x-1 hover:shadow-lg ${
                  task.completed ? 'opacity-70' : ''
                } ${isOverdue(task) ? 'ring-2 ring-red-200' : ''}`}
                style={{ 
                  background: task.completed ? 'var(--surface)' : 'var(--surface-hover)',
                  borderColor: isOverdue(task) ? 'var(--error)' : 'var(--border)'
                }}
              >
                <button
                  className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 hover:scale-110 ${
                    task.completed ? 'bg-primary-color text-white' : ''
                  }`}
                  style={{ 
                    borderColor: 'var(--primary-color)',
                    background: task.completed ? 'var(--primary-color)' : 'transparent'
                  }}
                  onClick={() => toggleTask(task.id)}
                  aria-label={task.completed ? 'Mark as pending' : 'Mark as completed'}
                >
                  {task.completed ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                </button>
                
                <div className="flex-1 min-w-0">
                  <div className={`font-medium text-base ${task.completed ? 'line-through' : ''}`} 
                       style={{ color: 'var(--text-primary)' }}>
                    {task.text}
                  </div>
                  
                  <div className="flex items-center gap-3 mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <span className="bg-gray-100 px-2 py-0.5 rounded text-xs" 
                          style={{ background: 'var(--border)', color: 'var(--text-primary)' }}>
                      {task.category}
                    </span>
                    
                    {task.estimatedTime && (
                      <span>⏱️ {task.estimatedTime}m</span>
                    )}
                    
                    {task.dueDate && (
                      <span className={`flex items-center gap-1 ${isOverdue(task) ? 'text-red-600 font-semibold' : ''}`}>
                        <Calendar size={12} />
                        {formatDate(task.dueDate)}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    className={`p-1 rounded transition-all duration-300 hover:scale-110 ${
                      task.starred ? 'text-yellow-500' : 'text-gray-400'
                    }`}
                    onClick={() => toggleStar(task.id)}
                    aria-label={task.starred ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Star size={16} fill={task.starred ? 'currentColor' : 'none'} />
                  </button>
                  
                  <div
                    className="px-2 py-1 rounded text-xs font-semibold flex items-center gap-1"
                    style={getPriorityStyle(task.priority)}
                  >
                    <Flag size={12} />
                    {task.priority}
                  </div>
                  
                  <button
                    className="p-1 rounded transition-all duration-300 hover:scale-110 opacity-0 group-hover:opacity-100"
                    style={{ color: 'var(--error)' }}
                    onClick={() => deleteTask(task.id)}
                    aria-label="Delete task"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        
        {/* Enhanced Task Statistics */}
        {tasks.length > 0 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-6 rounded-xl border backdrop-blur-lg transition-all duration-300 hover:scale-105" 
                   style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="text-3xl font-bold mb-2" style={{ color: 'var(--primary-color)' }}>
                  {stats.total}
                </div>
                <div className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  Total Tasks
                </div>
              </div>
              
              <div className="text-center p-6 rounded-xl border backdrop-blur-lg transition-all duration-300 hover:scale-105" 
                   style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="text-3xl font-bold mb-2" style={{ color: 'var(--success)' }}>
                  {stats.completed}
                </div>
                <div className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  Completed
                </div>
              </div>
              
              <div className="text-center p-6 rounded-xl border backdrop-blur-lg transition-all duration-300 hover:scale-105" 
                   style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="text-3xl font-bold mb-2" style={{ color: stats.overdue > 0 ? 'var(--error)' : 'var(--success)' }}>
                  {stats.overdue}
                </div>
                <div className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  Overdue
                </div>
              </div>
              
              <div className="text-center p-6 rounded-xl border backdrop-blur-lg transition-all duration-300 hover:scale-105" 
                   style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div className="text-3xl font-bold mb-2" style={{ color: 'var(--primary-color)' }}>
                  {stats.completionRate}%
                </div>
                <div className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
                  Completion Rate
                </div>
                <div className="w-full h-3 rounded overflow-hidden" style={{ background: 'var(--border)' }}>
                  <div 
                    className="h-full rounded transition-all duration-1000 ease-out"
                    style={{ 
                      width: `${stats.completionRate}%`,
                      background: 'linear-gradient(90deg, var(--primary-color), var(--secondary-color))'
                    }}
                  />
                </div>
              </div>
            </div>
            
            {/* Productivity Insights */}
            {stats.completed > 0 && (
              <div className="p-6 rounded-xl border" style={{ background: 'var(--surface-hover)', borderColor: 'var(--border)' }}>
                <h4 className="text-lg font-semibold mb-4" style={{ color: 'var(--primary-color)' }}>
                  📊 Productivity Insights
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="p-3 rounded-lg" style={{ background: 'var(--surface)' }}>
                    <div className="font-semibold mb-1" style={{ color: 'var(--primary-color)' }}>
                      Most Productive Category
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      {categories.reduce((prev, cat) => {
                        const catCompleted = tasks.filter(t => t.category === cat && t.completed).length;
                        const prevCompleted = tasks.filter(t => t.category === prev && t.completed).length;
                        return catCompleted > prevCompleted ? cat : prev;
                      }, 'general')}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg" style={{ background: 'var(--surface)' }}>
                    <div className="font-semibold mb-1" style={{ color: 'var(--primary-color)' }}>
                      Average Completion Time
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      {Math.round(tasks.filter(t => t.completed && t.completedAt && t.createdAt).reduce((avg, task) => {
                        const completionTime = new Date(task.completedAt!).getTime() - new Date(task.createdAt).getTime();
                        return (avg + completionTime / (1000 * 60 * 60 * 24)) / 2;
                      }, 0))} days
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
