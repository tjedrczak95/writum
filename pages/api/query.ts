import {
  MongoDBAtlasVectorSearch,
  OpenAI,
  SimpleChatStore,
  VectorStoreIndex,
  serviceContextFromDefaults,
  ContextChatEngine,
  ChatHistory,
  MetadataFilters,
  VectorIndexRetriever,
  RetrieveParams,
  NodeWithScore,
  Settings
} from 'llamaindex';
import type { NextApiRequest, NextApiResponse } from 'next';

export type VectorAppIndexRetrieverOptions = {
  index: VectorStoreIndex;
  similarityTopK?: number;
  imageSimilarityTopK?: number;
  preFilters?: MetadataFilters;
};

export class VectorAppIndexRetriever extends VectorIndexRetriever {
  constructor({
    index,
    similarityTopK,
    imageSimilarityTopK,
    preFilters
  }: VectorAppIndexRetrieverOptions) {
    super({ index, similarityTopK, imageSimilarityTopK });
    this.preFilters = preFilters;
  }
  async retrieve({ query }: RetrieveParams): Promise<NodeWithScore[]> {
    const filter = this?.preFilters;
    const nodesWithScores = await super.retrieve({ query, preFilters: filter });
    return nodesWithScores;
  }
}
export interface VectorAppIndexRetriever {
  preFilters?: MetadataFilters;
  constructor({
    index,
    similarityTopK,
    imageSimilarityTopK,
    preFilters
  }: VectorAppIndexRetrieverOptions): VectorAppIndexRetriever;
}
export const GPT_SETTINGS: Partial<OpenAI> = {
  model: 'gpt-3.5-turbo',
  temperature: 0,
  maxTokens: 50,
  topP: 0.8,
  timeout: 10
};
const llm = new OpenAI({ ...GPT_SETTINGS });
Settings.llm = llm;
interface Input {
  query: string;
  chatHistory?: ChatHistory;
  userId: string;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Settings.chunkSize = 512;
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const { query, chatHistory, userId }: Input = req.body;
  if (query) {
    const vector_store = new MongoDBAtlasVectorSearch({
      dbName: 'llamaindex_db',
      collectionName: 'indexes',
      indexName: 'vector_index'
    });
    const serviceContext = await serviceContextFromDefaults({llm: llm});
    const vector_store_index = await VectorStoreIndex.fromVectorStore(
      vector_store,
      serviceContext
    );
    const metadataFilters: MetadataFilters = {
      filters: [
        {
          key: 'metadata.userId',
          value: userId,
          filterType: 'ExactMatch'
        }
      ]
    };
    const retriever = new VectorAppIndexRetriever({
      index: vector_store_index,
      similarityTopK: 3,
      preFilters: metadataFilters
    });

    const chat_store = new SimpleChatStore();
    const chatEngine = new ContextChatEngine({
      retriever: retriever,
      chatHistory: chatHistory?.messages
    });
    const response = await chatEngine.chat({ message: query });
    if (response) {
      res.status(200).json({
        payload: {
          result: response,
          chatHistory: chatEngine?.chatHistory
        }
      });
    }
  } else {
    await res.revalidate(`/`);
    res.status(500).send('Error');
  }
}

export default handler;
