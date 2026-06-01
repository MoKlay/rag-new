import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class EmbenddingsService {
    private readonly logger = new Logger(EmbenddingsService.name);

  private readonly apiUrl = 'https://api.jina.ai/v1/embeddings';

  constructor() {}

  async getQueryEmbedding(query: string): Promise<number[]> {
    return this.createEmbedding(query, 'retrieval.query');
  }

  async getTextEmbedding(text: string): Promise<number[]> {
    return this.createEmbedding(text, 'retrieval.passage');
  }

  async getTextEmbeddings(texts: string[]): Promise<number[][]> {
    try {
      const response = await axios.post(
        this.apiUrl,
        {
          model: 'jina-embeddings-v3',
          input: texts,
          task: 'retrieval.passage',
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.JINA_API_KEY}`,
            'Content-Type': 'application/json',
          },
        },
      );

      return response.data.data.map(
        (item: { embedding: number[] }) => item.embedding,
      );
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }

  private async createEmbedding(
    text: string,
    task: 'retrieval.query' | 'retrieval.passage',
  ): Promise<number[]> {
    try {
      const response = await axios.post(
        this.apiUrl,
        {
          model: 'jina-embeddings-v3',
          input: [text],
          task,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.JINA_API_KEY}`,
            'Content-Type': 'application/json',
          },
        },
      );

      return response.data.data[0].embedding;
    } catch (error) {
      this.logger.error(error);
      throw error;
    }
  }
}
