import clientPromise from '@/lib/mongodb';
import { SimpleMongoReader, VectorStoreIndex } from 'llamaindex';
import type { NextApiRequest, NextApiResponse } from 'next';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  try {
    const mongoClient = await clientPromise;
    // @ts-expect-error
    const reader = new SimpleMongoReader(mongoClient);
    const documents = await reader
      ?.loadData('llamaindex_db', 'indexes')
      .catch((err) => err);

    const vector_store_index = await VectorStoreIndex.fromDocuments(documents);

    res.status(200).json({
      data: documents
    });
  } catch (err) {
    await res.revalidate(`/`);
    res.status(500).send(err);
  }
}

export default handler;
