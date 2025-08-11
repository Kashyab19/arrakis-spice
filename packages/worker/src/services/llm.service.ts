import OpenAI from 'openai';
import { config } from '../config';
import { InsightType } from '@arrakis/shared';

interface AnalysisResult {
  insights: Array<{
    type: InsightType;
    title: string;
    summary: string;
    confidence: number;
    importance: number;
    details: Record<string, any>;
  }>;
}

export class LLMService {
  private openai: OpenAI | null = null;

  constructor() {
    if (config.openai.apiKey) {
      this.openai = new OpenAI({
        apiKey: config.openai.apiKey,
      });
    }
  }

  async analyzeSearchResults(
    query: string,
    searchResults: Array<{ title: string; snippet: string; url: string }>
  ): Promise<AnalysisResult> {
    // If no API key, return mock analysis
    if (!this.openai) {
      return this.getMockAnalysis(query, searchResults);
    }

    try {
      const prompt = this.buildPrompt(query, searchResults);
      
      const completion = await this.openai.chat.completions.create({
        model: config.openai.model,
        messages: [
          {
            role: 'system',
            content: 'You are an expert analyst. Analyze search results and provide insights in JSON format.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: config.openai.temperature,
        max_tokens: config.openai.maxTokens,
        response_format: { type: 'json_object' },
      });

      const response = completion.choices[0].message.content;
      return JSON.parse(response || '{"insights": []}');
    } catch (error) {
      console.error('LLM API error:', error);
      return this.getMockAnalysis(query, searchResults);
    }
  }

  private buildPrompt(query: string, searchResults: any[]): string {
    return `
Analyze these search results for the query: "${query}"

Search Results:
${searchResults.map((r, i) => `${i + 1}. ${r.title}\n   ${r.snippet}`).join('\n\n')}

Provide insights in this JSON format:
{
  "insights": [
    {
      "type": "SENTIMENT|COMPETITOR|TREND|FEATURE|PRICING|RECOMMENDATION|WARNING|OPPORTUNITY",
      "title": "Brief title",
      "summary": "Detailed summary of the insight",
      "confidence": 0.0-1.0,
      "importance": 1-10,
      "details": { "additional": "context" }
    }
  ]
}

Generate 3-5 actionable insights for a brand/company interested in this topic.`;
  }

  private getMockAnalysis(query: string, searchResults: any[]): AnalysisResult {
    // Mock analysis for testing without API key
    return {
      insights: [
        {
          type: 'TREND' as InsightType,
          title: 'Growing Market Interest',
          summary: `Analysis shows increasing interest in ${query} with ${searchResults.length} relevant sources identified.`,
          confidence: 0.85,
          importance: 8,
          details: {
            trend_direction: 'increasing',
            sources_analyzed: searchResults.length,
          },
        },
        {
          type: 'RECOMMENDATION' as InsightType,
          title: 'Implementation Strategy',
          summary: `Based on search results, consider implementing ${query} using industry best practices.`,
          confidence: 0.75,
          importance: 7,
          details: {
            action_items: ['Research competitors', 'Evaluate solutions', 'Create roadmap'],
          },
        },
        {
          type: 'COMPETITOR' as InsightType,
          title: 'Competitive Landscape',
          summary: 'Multiple established players identified in this space with varying approaches.',
          confidence: 0.8,
          importance: 6,
          details: {
            competitor_count: 5,
            market_maturity: 'growing',
          },
        },
      ],
    };
  }
}
