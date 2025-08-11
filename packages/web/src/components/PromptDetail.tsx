import { useEffect, useState } from 'react';
import { promptsApi } from '../services/api';
import { 
  TrendingUp, 
  AlertCircle, 
  Lightbulb, 
  DollarSign,
  Users,
  Star,
  ExternalLink,
  Loader
} from 'lucide-react';

interface PromptDetailProps {
  promptId: string;
}

export function PromptDetail({ promptId }: PromptDetailProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const response = await promptsApi.get(promptId);
        if (response.success) {
          setData(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
    const interval = setInterval(fetchDetails, 3000);
    return () => clearInterval(interval);
  }, [promptId]);

  const getInsightIcon = (type: string) => {
    const icons: Record<string, any> = {
      TREND: TrendingUp,
      WARNING: AlertCircle,
      RECOMMENDATION: Lightbulb,
      PRICING: DollarSign,
      COMPETITOR: Users,
      OPPORTUNITY: Star,
    };
    const Icon = icons[type] || Lightbulb;
    return <Icon className="insight-icon" />;
  };

  if (loading && !data) {
    return (
      <div className="loading-state">
        <Loader className="icon-spin" />
        <p>Loading details...</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="prompt-detail">
      <div className="detail-header">
        <h2>Analysis Results</h2>
        <div className="query-display">{data.query}</div>
      </div>

      {data.insights && data.insights.length > 0 && (
        <div className="insights-section">
          <h3>Key Insights</h3>
          <div className="insights-grid">
            {data.insights.map((insight: any) => (
              <div key={insight.id} className="insight-card">
                <div className="insight-header">
                  {getInsightIcon(insight.type)}
                  <span className="insight-type">{insight.type}</span>
                  <span className="insight-confidence">
                    {Math.round(insight.confidence * 100)}% confidence
                  </span>
                </div>
                <h4>{insight.title}</h4>
                <p>{insight.summary}</p>
                <div className="insight-importance">
                  Importance: {insight.importance}/10
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.searchResults && data.searchResults.length > 0 && (
        <div className="search-results-section">
          <h3>Search Results</h3>
          <div className="search-results">
            {data.searchResults.map((result: any) => (
              <a
                key={result.id}
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                className="search-result"
              >
                <div className="result-position">{result.position}</div>
                <div className="result-content">
                  <div className="result-title">
                    {result.title}
                    <ExternalLink className="external-icon" />
                  </div>
                  <div className="result-snippet">{result.snippet}</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
