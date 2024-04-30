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
import { json } from 'stream/consumers';

interface Input {
  project: Project;
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const targetPath = `/tmp/`;
  let filePatchs: string[] = fss.readdirSync(targetPath);
  const { project }: Input = req.body;
  const documentIds: string[] = [];
  let status = 200,
    resultBody = {
      status: 'ok',
      message: filePatchs[0]
    };
  res.status(status).json(resultBody);
  // try {
  //   const readerLLama = new LlamaParseReader();
  //   const mongodb_client: MongoClient = await clientPromise;
  //   const atlas_vector_search = new MongoDBAtlasVectorSearch({
  //     dbName: 'llamaindex_db',
  //     collectionName: 'indexes',
  //     indexName: 'vector_index'
  //   });
  //   const storageContext = await storageContextFromDefaults({
  //     vectorStore: atlas_vector_search
  //   });

  //   const serviceContext = serviceContextFromDefaults();
  //   filePatchs?.forEach(async (file, index) => {
  //     const documentsLama = await readerLLama?.loadData(targetPath + file);
  //     let llamaIds = documentsLama?.map((doc) => doc?.id_);
  //     documentIds.push(...llamaIds);
  //     if (filePatchs?.length === index + 1) {
  //       console?.log(documentIds);
  //       console?.log(filePatchs?.length);
  //       const newProjectObject = {
  //         ...project,
  //         documentIds: documentIds
  //       };
  //       await updateProject(newProjectObject);
  //       fss.rmSync(targetPath, { recursive: true, force: true });
  //       res.status(status).json(resultBody);
  //     }
  //     const vector_store_index = await VectorStoreIndex.fromDocuments(
  //       documentsLama,
  //       {
  //         storageContext,
  //         serviceContext
  //       }
  //     );
  //   });
  // } catch (err) {
  //   status = 500;
  //   resultBody = { message: "error", status: 'fail' };
  //   res.status(status).json(resultBody);
  // }
};

export default handler;
