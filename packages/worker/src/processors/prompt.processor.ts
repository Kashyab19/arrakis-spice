import { Job } from 'bullmq';
import { 
  prisma, 
  ProcessPromptJob, 
  PromptStatus
} from '@arrakis/shared';
import { SearchService } from '../services/search.service';
import { LLMService } from '../services/llm.service';

export class PromptProcessor {
  private searchService: SearchService;
  private llmService: LLMService;

  constructor() {
    this.searchService = new SearchService();
    this.llmService = new LLMService();
  }

  async process(job: Job<ProcessPromptJob>): Promise<void> {
    const { promptId } = job.data;
    console.log(`📋 Processing prompt: ${promptId}`);

    try {
      // Update status to processing
      await prisma.prompt.update({
        where: { id: promptId },
        data: { 
          status: PromptStatus.PROCESSING,
          startedAt: new Date(),
        },
      });

      // Get prompt details
      const prompt = await prisma.prompt.findUnique({
        where: { id: promptId },
      });

      if (!prompt) {
        throw new Error(`Prompt ${promptId} not found`);
      }

      // Step 1: Web Search
      console.log(`🔍 Searching for: ${prompt.query}`);
      const searchResults = await this.searchService.search(prompt.query);
      
      // Save search results
      const savedResults = await Promise.all(
        searchResults.map((result) =>
          prisma.searchResult.create({
            data: {
              promptId,
              title: result.title,
              url: result.url,
              snippet: result.snippet,
              position: result.position,
              source: 'serper',
              rawData: result as any,
            },
          })
        )
      );

      console.log(`💾 Saved ${savedResults.length} search results`);

      // Step 2: LLM Analysis
      console.log(`🤖 Analyzing with LLM...`);
      const analysis = await this.llmService.analyzeSearchResults(
        prompt.query,
        searchResults
      );

      // Save insights
      const savedInsights = await Promise.all(
        analysis.insights.map((insight) =>
          prisma.insight.create({
            data: {
              promptId,
              type: insight.type,
              title: insight.title,
              summary: insight.summary,
              confidence: insight.confidence,
              importance: insight.importance,
              analysis: insight.details as any,
              sources: savedResults.slice(0, 3).map(r => r.id), // Link to top 3 results
            },
          })
        )
      );

      console.log(`💡 Saved ${savedInsights.length} insights`);

      // Update prompt status to completed
      await prisma.prompt.update({
        where: { id: promptId },
        data: { 
          status: PromptStatus.COMPLETED,
          completedAt: new Date(),
        },
      });

      console.log(`✅ Prompt ${promptId} processing completed`);
    } catch (error: any) {
      console.error(`❌ Error processing prompt ${promptId}:`, error);

      // Update prompt status to failed
      await prisma.prompt.update({
        where: { id: promptId },
        data: { 
          status: PromptStatus.FAILED,
          error: error.message,
        },
      });

      throw error; // Re-throw for BullMQ retry logic
    }
  }
}
