import { useState, useEffect, useRef } from 'react';
import { PromptList } from './components/PromptList';
import { BatchPromptForm } from './components/BatchPromptForm';
import { PromptDetail } from './components/PromptDetail';
import { Header } from './components/Header';
import { promptsApi } from './services/api';
import type { Prompt } from '@arrakis/shared';

function App() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastBatchId, setLastBatchId] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initial fetch on mount
  useEffect(() => {
    fetchPrompts();
  }, []);

  const startPolling = () => {
    if (!isPolling) {
      console.log('▶️ Starting smart polling...');
      setIsPolling(true);
      
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      
      pollingIntervalRef.current = setInterval(async () => {
        const shouldContinue = await fetchPrompts();
        if (!shouldContinue) {
          stopPolling();
        }
      }, 3000);
    }
  };

  const stopPolling = () => {
    if (isPolling) {
      console.log('⏹️ Stopping polling - all jobs complete');
      setIsPolling(false);
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    }
  };

  const fetchPrompts = async (): Promise<boolean> => {
    try {
      const response = await promptsApi.list(1, 20);
      if (response.success && response.data) {
        setPrompts(response.data.items);
        
        const activeJobs = response.data.items.filter(
          p => p.status === 'PROCESSING' || p.status === 'PENDING'
        ).length;
        
        if (activeJobs > 0) {
          console.log(`⏳ Active jobs: ${activeJobs}`);
          return true; // Continue polling
        }
        
        return false; // Stop polling
      }
    } catch (error) {
      console.error('Failed to fetch prompts:', error);
    }
    return false;
  };

  const handleCreatePrompts = async (queries: string[]) => {
    setLoading(true);
    try {
      if (queries.length === 1) {
        const response = await promptsApi.create({ query: queries[0] });
        if (response.success) {
          console.log('✅ Prompt created, starting polling...');
          await fetchPrompts();
          startPolling(); // Start polling only when creating new prompts
        }
      } else {
        const response = await promptsApi.createBatch(queries);
        if (response.success && response.data) {
          setLastBatchId(response.data.batchId);
          await fetchPrompts();
          startPolling();
          alert(`Batch created! Processing ${response.data.totalCount} prompts.`);
        }
      }
    } catch (error) {
      console.error('Failed to create prompts:', error);
      alert('Failed to create prompts. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPrompt = (id: string) => {
    setSelectedPrompt(id === selectedPrompt ? null : id);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <div className="container">
          <BatchPromptForm onSubmit={handleCreatePrompts} loading={loading} />
          {isPolling && (
            <div className="polling-indicator">
              <span className="pulse"></span>
              Updating in real-time...
            </div>
          )}
          {lastBatchId && (
            <div className="batch-notice">
              <p>Last batch ID: <code>{lastBatchId}</code></p>
            </div>
          )}
          <div className="content-grid">
            <div className="prompts-section">
              <PromptList
                prompts={prompts}
                selectedId={selectedPrompt}
                onSelect={handleSelectPrompt}
              />
            </div>
            {selectedPrompt && (
              <div className="details-section">
                <PromptDetail promptId={selectedPrompt} />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
