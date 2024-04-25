import {
  MongoDBAtlasVectorSearch,
  OpenAI,
  SimpleChatStore,
  VectorStoreIndex,
  serviceContextFromDefaults,
  ContextChatEngine,
  ChatHistory
} from 'llamaindex';
import type { NextApiRequest, NextApiResponse } from 'next';

export const GPT_SETTINGS: Partial<OpenAI> = {
  model: 'gpt-4-turbo',
  temperature: 0.6,
  maxTokens: 50,
  topP: 0.8,
  timeout: 10
};

interface Input {
  query: string;
  chatHistory?: ChatHistory;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Settings.chunkSize = 512;
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const { query, chatHistory }: Input = req.body;
  if (query) {
    const vector_store = new MongoDBAtlasVectorSearch({
      dbName: 'llamaindex_db',
      collectionName: 'indexes',
      indexName: 'vector_index'
    });
    const llm = new OpenAI({ ...GPT_SETTINGS });
    const serviceContext = await serviceContextFromDefaults({ llm: llm });
    const vector_store_index = await VectorStoreIndex.fromVectorStore(
      vector_store,
      serviceContext
    );
    const retriever = vector_store_index?.asRetriever();
    retriever.similarityTopK = 3;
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
