import type { NextApiRequest, NextApiResponse } from 'next';
import * as fss from 'fs';
import {
  LlamaParseReader,
  MongoDBAtlasVectorSearch,
  PDFReader,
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
  userId: string;
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const targetPath = `/tmp/`;
  let filePatchs: string[] = fss.readdirSync(targetPath);
  const { project, userId }: Input = req.body;
  const documentIds: string[] = [];
  let status = 200,
    resultBody = {
      status: 'ok',
      message: 'Pomyślnie wgrano pliki do bazy danych'
    };
  try {
    const readerLLama = new PDFReader();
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
      let documentsLama = await readerLLama?.loadData(targetPath + file);
      documentsLama?.forEach((document, index) => {
        console?.log(index);
        documentsLama[index].metadata = {
          ...documentsLama[index].metadata,
          userId: userId
        };
        console?.log(documentsLama[index]);
      });
      let llamaIds = documentsLama?.map((doc) => doc?.metadata?.file_path);
      documentIds.push(...llamaIds);
      fss.rmSync(targetPath + file, { recursive: true, force: true });
      if (filePatchs?.length === index + 1) {
        console?.log(documentIds);
        console?.log(filePatchs?.length);
        const newProjectObject = {
          ...project,
          documentIds: documentIds
        };
        await updateProject(newProjectObject);
        res.status(status).json(resultBody);
      }
      const vector_store_index = await VectorStoreIndex.fromDocuments(
        documentsLama,
        {
          storageContext,
          serviceContext
        }
      );
    });
  } catch (err) {
    status = 500;
    resultBody = { message: 'error', status: 'fail' };
    res.status(status).json(resultBody);
  }
};

export default handler;
