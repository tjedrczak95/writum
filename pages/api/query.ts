import {
  Document,
  MongoDBAtlasVectorSearch,
  OpenAI,
  VectorStoreIndex,
  serviceContextFromDefaults,
  storageContextFromDefaults
} from 'llamaindex';
import type { NextApiRequest, NextApiResponse } from 'next';

interface Input {
  query: string;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const { query }: Input = req.body;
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
    const retriever = vector_store_index?.asQueryEngine();
    const response = (await retriever?.query({ query: query })).response;

    res.status(200).json({
      payload: {
        result: response
      }
    });
  } else {
    await res.revalidate(`/`);
    res.status(500).send('Error');
  }
}

export default handler;
