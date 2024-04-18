import {
  MongoDBAtlasVectorSearch,
  OpenAI,
  SimpleChatStore,
  VectorStoreIndex,
  serviceContextFromDefaults,
  SimpleChatEngine,
  ContextChatEngine,
  ChatHistory
} from 'llamaindex';
import type { NextApiRequest, NextApiResponse } from 'next';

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
  console?.log(chatHistory);
  if (query) {
    const vector_store = new MongoDBAtlasVectorSearch({
      dbName: 'llamaindex_db',
      collectionName: 'indexes',
      indexName: 'vector_index'
    });
    const serviceContext = await serviceContextFromDefaults();
    const vector_store_index = await VectorStoreIndex.fromVectorStore(
      vector_store,
      serviceContext
    );
    const retriever = vector_store_index?.asRetriever();
    retriever.similarityTopK = 2;
    const chat_store = new SimpleChatStore();
    // const llm = new OpenAI({ model: 'gpt-4' });
    const chatEngine = new ContextChatEngine({
      retriever: retriever, chatHistory: chatHistory?.messages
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
