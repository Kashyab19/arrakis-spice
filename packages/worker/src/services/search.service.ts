import axios from 'axios';
import { config } from '../config';

interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  position: number;
}

export class SearchService {
  async search(query: string): Promise<SearchResult[]> {
    // If no API key, return mock data
    if (!config.serper.apiKey) {
      return this.getMockResults(query);
    }

    try {
      const response = await axios.post(
        'https://google.serper.dev/search',
        { q: query, num: 3 },
        {
          headers: {
            'X-API-KEY': config.serper.apiKey,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data.organic.map((result: any, index: number) => ({
        title: result.title,
        url: result.link,
        snippet: result.snippet || '',
        position: index + 1,
      }));
    } catch (error) {
      console.error('Search API error:', error);
      return this.getMockResults(query);
    }
  }

  private getMockResults(query: string): SearchResult[] {
    // Mock data for testing without API key
    return [
      {
        title: `Best practices for ${query}`,
        url: `https://example.com/best-practices`,
        snippet: `Comprehensive guide on ${query} including implementation details and recommendations...`,
        position: 1,
      },
      {
        title: `${query} - Complete Guide 2024`,
        url: `https://example.com/guide-2024`,
        snippet: `Everything you need to know about ${query} in 2024, updated with latest trends...`,
        position: 2,
      },
      {
        title: `Top 10 solutions for ${query}`,
        url: `https://example.com/top-10`,
        snippet: `Discover the top 10 solutions for ${query} ranked by performance and features...`,
        position: 3,
      },
      {
        title: `${query} comparison and analysis`,
        url: `https://example.com/comparison`,
        snippet: `In-depth comparison of different approaches to ${query} with pros and cons...`,
        position: 4,
      },
      {
        title: `How to implement ${query}`,
        url: `https://example.com/implementation`,
        snippet: `Step-by-step tutorial on implementing ${query} in production environments...`,
        position: 5,
      },
    ];
  }
}
