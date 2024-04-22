import clientPromise from '@/lib/mongodb';
import {
  LlamaParseReader,
  MongoDBAtlasVectorSearch,
  SimpleDirectoryReader,
  VectorStoreIndex,
  serviceContextFromDefaults,
  storageContextFromDefaults
} from 'llamaindex';
import { MongoClient } from 'mongodb';
import type { NextApiRequest, NextApiResponse } from 'next';

interface Input {
  dir: string;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const { dir }: Input = req.body;
  if (dir) {
    const reader = new LlamaParseReader({resultType: "markdown"});
    const documents = await reader
      ?.loadData('C:\\Users\\Tomihar\\Downloads\\gitt\\projekt3_hb.pdf')
      .catch((err) => err);

    const mongodb_client: MongoClient = await clientPromise;
    const atlas_vector_search = new MongoDBAtlasVectorSearch({
      dbName: 'llamaindex_db',
      collectionName: 'indexes',
      indexName: 'vector_index'
    });
    const storageContext = await storageContextFromDefaults({
      vectorStore: atlas_vector_search
    });

    const serviceContext = await serviceContextFromDefaults();

    const vector_store_index = await VectorStoreIndex.fromDocuments(documents, {
      storageContext,
      serviceContext
    });

    res.status(200).json({
      payload: {
        result: documents
      }
    });
  } else {
    await res.revalidate(`/`);
    res.status(500).send('Error');
  }
}

export default handler;
