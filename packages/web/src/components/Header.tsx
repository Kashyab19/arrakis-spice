import { Sparkles, Activity } from 'lucide-react';
import { useEffect, useState } from 'react';
import { healthApi } from '../services/api';

export function Header() {
  const [queueStats, setQueueStats] = useState<any>(null);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const data = await healthApi.check();
        setQueueStats(data.services.queue);
      } catch (error) {
        console.error('Failed to fetch health:', error);
      }
    };

    fetchHealth();
    const interval = setInterval(fetchHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="header">
      <div className="header-content">
        <div className="logo">
          <Sparkles className="logo-icon" />
          <h1>Arrakis Spice</h1>
          <span className="tagline">Signal Detection System</span>
        </div>
        {queueStats && (
          <div className="stats">
            <div className="stat">
              <Activity className="stat-icon" />
              <span>Active: {queueStats.active || 0}</span>
            </div>
            <div className="stat">
              <span>Waiting: {queueStats.waiting || 0}</span>
            </div>
            <div className="stat">
              <span>Completed: {queueStats.completed || 0}</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
