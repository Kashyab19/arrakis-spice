import { useState } from 'react';
import { Search, Loader } from 'lucide-react';

interface PromptFormProps {
  onSubmit: (query: string) => Promise<void>;
  loading: boolean;
}

export function PromptForm({ onSubmit, loading }: PromptFormProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !loading) {
      await onSubmit(query);
      setQuery('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="prompt-form">
      <div className="form-group">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter your search query (e.g., 'Best authentication providers for SaaS')"
          className="prompt-input"
          disabled={loading}
          maxLength={500}
        />
        <button type="submit" disabled={loading || !query.trim()} className="submit-button">
          {loading ? (
            <Loader className="icon-spin" />
          ) : (
            <Search />
          )}
          <span>{loading ? 'Processing...' : 'Analyze'}</span>
        </button>
      </div>
      <div className="form-hint">
        Ask about technologies, best practices, market analysis, or competitor insights
      </div>
    </form>
  );
}
