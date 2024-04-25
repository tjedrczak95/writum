import type { NextApiRequest, NextApiResponse } from 'next';
import * as fss from 'fs';
import path from 'path';
import {
  LlamaParseReader,
  MongoDBAtlasVectorSearch,
  SimpleDirectoryReader,
  VectorStoreIndex,
  serviceContextFromDefaults,
  storageContextFromDefaults
} from 'llamaindex';
import { MongoClient } from 'mongodb';
import clientPromise from '@/lib/mongodb';
import { Project, updateProject } from '@/lib/api/project';

interface Input {
  project: Project;
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const targetPath = path.join(process.cwd(), `/tmp/`);
  let filePatchs: string[] = fss.readdirSync(targetPath);
  const { project }: Input = req.body;
  const documentIds: string[] = [];
  let status = 200,
    resultBody = {
      status: 'ok',
      message: 'Pomyślnie wgrano pliki do bazy danych'
    };
  try {
    // const reader = new SimpleDirectoryReader();
    // const documents = await reader?.loadData(targetPath);
    const readerLLama = new LlamaParseReader();
    const mongodb_client: MongoClient = await clientPromise;
    const atlas_vector_search = new MongoDBAtlasVectorSearch({
      dbName: 'llamaindex_db',
      collectionName: 'indexes',
      indexName: 'vector_index'
    });
    const storageContext = await storageContextFromDefaults({
      vectorStore: atlas_vector_search
    });

    const serviceContext = serviceContextFromDefaults();
    filePatchs?.forEach(async (file, index) => {
      const documentsLama = await readerLLama?.loadData(targetPath + file);
      let llamaIds = documentsLama?.map((doc) => doc?.id_);
      documentIds.push(...llamaIds);
      if (filePatchs?.length === index + 1) {
        console?.log(documentIds);
        console?.log(filePatchs?.length);
        const newProjectObject = {
          ...project,
          documentIds: documentIds
        };
        await updateProject(newProjectObject);
        fss.rmSync(targetPath, { recursive: true, force: true });
      }
      const vector_store_index = await VectorStoreIndex.fromDocuments(
        documentsLama,
        {
          storageContext,
          serviceContext
        }
      );
    });
    res.status(status).json(resultBody);
  } catch (err) {
    res.status(500).json(err);
  }
};

export default handler;
