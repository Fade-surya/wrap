import React from 'react';
import { useLocalStorage } from '../../hooks/useLocalStorage';

export default function Analytics() {
  const [sessionStats] = useLocalStorage('studyBFF_sessionStats', {
    sessionsToday: 0,
    totalMinutes: 0,
    currentStreak: 0
  });

  const [tasks] = useLocalStorage('studyBFF_tasks', []);
  const completedTasks = tasks.filter(task => task.completed).length;
  const taskCompletionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  // Mock data for analytics (in a real app, this would come from actual usage data)
  const weeklyData = [
    { day: 'Mon', hours: 3 },
    { day: 'Tue', hours: 4.5 },
    { day: 'Wed', hours: 4 },
    { day: 'Thu', hours: 3.5 },
    { day: 'Fri', hours: 5 },
    { day: 'Sat', hours: 2.5 },
    { day: 'Sun', hours: 2 }
  ];

  const subjectDistribution = [
    { subject: 'Mathematics', percentage: 35, hours: 54, color: 'var(--primary-color)' },
    { subject: 'Science', percentage: 28, hours: 44, color: 'var(--secondary-color)' },
    { subject: 'Literature', percentage: 22, hours: 34, color: 'var(--accent-color)' },
    { subject: 'History', percentage: 15, hours: 24, color: 'var(--success)' }
  ];

  const maxHours = Math.max(...weeklyData.map(d => d.hours));

  return (
    <section className="section active">
      <div className="section-header">
        <h2>📊 Study Analytics</h2>
        <p>Track your progress and celebrate your achievements</p>
      </div>
      
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="text-center p-6 rounded-xl border backdrop-blur-lg" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="text-3xl font-bold mb-2" style={{ color: 'var(--primary-color)' }}>
            {sessionStats.totalMinutes}
          </div>
          <div className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
            Study Minutes This Month
          </div>
          <div className="w-full h-3 rounded" style={{ background: 'var(--border)' }}>
            <div 
              className="h-full rounded transition-all duration-500"
              style={{ 
                width: '78%',
                background: 'linear-gradient(90deg, var(--primary-color), var(--secondary-color))'
              }}
            ></div>
          </div>
        </div>
        
        <div className="text-center p-6 rounded-xl border backdrop-blur-lg" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="text-3xl font-bold mb-2" style={{ color: 'var(--primary-color)' }}>
            {completedTasks}
          </div>
          <div className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
            Tasks Completed
          </div>
          <div className="w-full h-3 rounded" style={{ background: 'var(--border)' }}>
            <div 
              className="h-full rounded transition-all duration-500"
              style={{ 
                width: '85%',
                background: 'linear-gradient(90deg, var(--primary-color), var(--secondary-color))'
              }}
            ></div>
          </div>
        </div>
        
        <div className="text-center p-6 rounded-xl border backdrop-blur-lg" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="text-3xl font-bold mb-2" style={{ color: 'var(--primary-color)' }}>
            {sessionStats.currentStreak}
          </div>
          <div className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
            Study Streak Days
          </div>
          <div className="w-full h-3 rounded" style={{ background: 'var(--border)' }}>
            <div 
              className="h-full rounded transition-all duration-500"
              style={{ 
                width: '60%',
                background: 'linear-gradient(90deg, var(--primary-color), var(--secondary-color))'
              }}
            ></div>
          </div>
        </div>
        
        <div className="text-center p-6 rounded-xl border backdrop-blur-lg" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <div className="text-3xl font-bold mb-2" style={{ color: 'var(--primary-color)' }}>
            {taskCompletionRate}%
          </div>
          <div className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>
            Goal Achievement
          </div>
          <div className="w-full h-3 rounded" style={{ background: 'var(--border)' }}>
            <div 
              className="h-full rounded transition-all duration-500"
              style={{ 
                width: `${taskCompletionRate}%`,
                background: 'linear-gradient(90deg, var(--primary-color), var(--secondary-color))'
              }}
            ></div>
          </div>
        </div>
      </div>
      
      {/* Weekly Progress */}
      <div className="tool-card mb-8">
        <div className="card-header">
          <i className="fas fa-chart-line"></i>
          <h3>Weekly Progress</h3>
        </div>
        
        <div className="p-6 rounded-lg text-center" style={{ background: 'var(--surface-hover)' }}>
          <div className="mb-4" style={{ color: 'var(--text-secondary)' }}>
            Study Hours Per Day
          </div>
          <div className="flex justify-between items-end h-48 gap-2">
            {weeklyData.map((data, index) => (
              <div key={data.day} className="flex flex-col items-center gap-2">
                <div 
                  className="w-8 rounded transition-all duration-500 hover:opacity-80"
                  style={{ 
                    height: `${(data.hours / maxHours) * 180}px`,
                    background: 'var(--primary-color)',
                    minHeight: '20px'
                  }}
                ></div>
                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {data.day}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Productivity Insights */}
      <div className="tool-card mb-8">
        <div className="card-header">
          <i className="fas fa-lightbulb"></i>
          <h3>Productivity Insights</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 rounded-lg" style={{ background: 'var(--surface-hover)' }}>
            <h4 className="mb-3 font-semibold" style={{ color: 'var(--primary-color)' }}>
              🔥 Peak Productivity
            </h4>
            <p style={{ color: 'var(--text-secondary)' }}>
              Your most productive time is <strong>2:00 PM - 4:00 PM</strong>. Schedule important tasks during this window!
            </p>
          </div>
          <div className="p-4 rounded-lg" style={{ background: 'var(--surface-hover)' }}>
            <h4 className="mb-3 font-semibold" style={{ color: 'var(--primary-color)' }}>
              📈 Improvement
            </h4>
            <p style={{ color: 'var(--text-secondary)' }}>
              You've increased your daily study time by <strong>23%</strong> this month. Keep it up!
            </p>
          </div>
          <div className="p-4 rounded-lg" style={{ background: 'var(--surface-hover)' }}>
            <h4 className="mb-3 font-semibold" style={{ color: 'var(--primary-color)' }}>
              🎯 Goal Status
            </h4>
            <p style={{ color: 'var(--text-secondary)' }}>
              You're <strong>{taskCompletionRate}%</strong> on track to reach your monthly study goals!
            </p>
          </div>
        </div>
      </div>
      
      {/* Subject Time Distribution */}
      <div className="tool-card">
        <div className="card-header">
          <i className="fas fa-chart-pie"></i>
          <h3>Subject Time Distribution</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {subjectDistribution.map((subject, index) => (
            <div key={subject.subject} className="text-center">
              <div 
                className="p-6 rounded-lg mb-2 text-white"
                style={{ background: subject.color }}
              >
                <div className="text-2xl font-bold">
                  {subject.percentage}%
                </div>
              </div>
              <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                {subject.subject}
              </div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {subject.hours} hours
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
