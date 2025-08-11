import { Clock, CheckCircle, XCircle, Loader, ChevronRight } from 'lucide-react';
import type { Prompt } from '@arrakis/shared';
import clsx from 'clsx';

interface PromptListProps {
  prompts: Prompt[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function PromptList({ prompts, selectedId, onSelect }: PromptListProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="status-icon pending" />;
      case 'PROCESSING':
        return <Loader className="status-icon processing icon-spin" />;
      case 'COMPLETED':
        return <CheckCircle className="status-icon completed" />;
      case 'FAILED':
        return <XCircle className="status-icon failed" />;
      default:
        return null;
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (prompts.length === 0) {
    return (
      <div className="empty-state">
        <p>No prompts yet. Create one above to get started!</p>
      </div>
    );
  }

  return (
    <div className="prompt-list">
      <h2>Recent Prompts</h2>
      <div className="list-items">
        {prompts.map((prompt) => (
          <div
            key={prompt.id}
            className={clsx('prompt-item', {
              selected: selectedId === prompt.id,
              [`status-${prompt.status.toLowerCase()}`]: true,
            })}
            onClick={() => onSelect(prompt.id)}
          >
            <div className="prompt-status">
              {getStatusIcon(prompt.status)}
            </div>
            <div className="prompt-content">
              <div className="prompt-query">{prompt.query}</div>
              <div className="prompt-meta">
                <span className="prompt-date">{formatDate(prompt.createdAt)}</span>
                <span className="prompt-status-text">{prompt.status}</span>
              </div>
            </div>
            <ChevronRight className="prompt-arrow" />
          </div>
        ))}
      </div>
    </div>
  );
}
