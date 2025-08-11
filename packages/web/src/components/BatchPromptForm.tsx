import { useState } from 'react';
import { Plus, Trash2, Send, Loader } from 'lucide-react';

interface BatchPromptFormProps {
  onSubmit: (queries: string[]) => Promise<void>;
  loading: boolean;
}

export function BatchPromptForm({ onSubmit, loading }: BatchPromptFormProps) {
  const [queries, setQueries] = useState<string[]>(['']);
  const [mode, setMode] = useState<'single' | 'batch'>('single');

  const addQuery = () => {
    if (queries.length < 10) {
      setQueries([...queries, '']);
    }
  };

  const removeQuery = (index: number) => {
    setQueries(queries.filter((_, i) => i !== index));
  };

  const updateQuery = (index: number, value: string) => {
    const updated = [...queries];
    updated[index] = value;
    setQueries(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validQueries = queries.filter(q => q.trim());
    if (validQueries.length > 0 && !loading) {
      await onSubmit(validQueries);
      setQueries(['']);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="batch-prompt-form">
      <div className="form-header">
        <h3>Create Analysis</h3>
        <div className="mode-toggle">
          <button
            type="button"
            className={mode === 'single' ? 'active' : ''}
            onClick={() => setMode('single')}
          >
            Single Query
          </button>
          <button
            type="button"
            className={mode === 'batch' ? 'active' : ''}
            onClick={() => setMode('batch')}
          >
            Batch Mode
          </button>
        </div>
      </div>

      {mode === 'single' ? (
        <div className="single-input">
          <input
            type="text"
            value={queries[0]}
            onChange={(e) => updateQuery(0, e.target.value)}
            placeholder="Enter your search query (e.g., 'Best authentication providers')"
            className="prompt-input"
            disabled={loading}
            maxLength={500}
          />
        </div>
      ) : (
        <div className="batch-inputs">
          <p className="batch-hint">Add up to 10 queries for batch analysis</p>
          {queries.map((query, index) => (
            <div key={index} className="batch-input-row">
              <span className="input-number">{index + 1}.</span>
              <input
                type="text"
                value={query}
                onChange={(e) => updateQuery(index, e.target.value)}
                placeholder="Enter search query"
                className="prompt-input"
                disabled={loading}
                maxLength={500}
              />
              {queries.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeQuery(index)}
                  className="remove-button"
                  disabled={loading}
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          ))}
          {queries.length < 10 && (
            <button
              type="button"
              onClick={addQuery}
              className="add-button"
              disabled={loading}
            >
              <Plus size={18} />
              Add Another Query
            </button>
          )}
        </div>
      )}

      <button 
        type="submit" 
        disabled={loading || !queries.some(q => q.trim())} 
        className="submit-button"
      >
        {loading ? (
          <>
            <Loader className="icon-spin" />
            <span>Processing...</span>
          </>
        ) : (
          <>
            <Send />
            <span>
              Analyze {mode === 'batch' ? `${queries.filter(q => q.trim()).length} Queries` : 'Query'}
            </span>
          </>
        )}
      </button>
    </form>
  );
}
