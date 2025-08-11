-- CreateEnum
CREATE TYPE "PromptStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "InsightType" AS ENUM ('SENTIMENT', 'COMPETITOR', 'TREND', 'FEATURE', 'PRICING', 'RECOMMENDATION', 'WARNING', 'OPPORTUNITY');

-- CreateTable
CREATE TABLE "Prompt" (
    "id" TEXT NOT NULL,
    "query" TEXT NOT NULL,
    "status" "PromptStatus" NOT NULL DEFAULT 'PENDING',
    "metadata" JSONB,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "Prompt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SearchResult" (
    "id" TEXT NOT NULL,
    "promptId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "snippet" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "source" TEXT,
    "rawData" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SearchResult_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Insight" (
    "id" TEXT NOT NULL,
    "promptId" TEXT NOT NULL,
    "type" "InsightType" NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "analysis" JSONB NOT NULL,
    "sources" TEXT[],
    "importance" INTEGER NOT NULL DEFAULT 5,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Insight_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Prompt_status_createdAt_idx" ON "Prompt"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Prompt_createdAt_idx" ON "Prompt"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "SearchResult_promptId_idx" ON "SearchResult"("promptId");

-- CreateIndex
CREATE UNIQUE INDEX "SearchResult_promptId_url_key" ON "SearchResult"("promptId", "url");

-- CreateIndex
CREATE INDEX "Insight_promptId_idx" ON "Insight"("promptId");

-- CreateIndex
CREATE INDEX "Insight_type_promptId_idx" ON "Insight"("type", "promptId");

-- CreateIndex
CREATE INDEX "Insight_importance_idx" ON "Insight"("importance" DESC);

-- AddForeignKey
ALTER TABLE "SearchResult" ADD CONSTRAINT "SearchResult_promptId_fkey" FOREIGN KEY ("promptId") REFERENCES "Prompt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Insight" ADD CONSTRAINT "Insight_promptId_fkey" FOREIGN KEY ("promptId") REFERENCES "Prompt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
