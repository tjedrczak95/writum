import type { NextApiRequest, NextApiResponse } from 'next';
import * as fss from 'fs';
import {
  Document,
  Metadata,
  MongoDBAtlasVectorSearch,
  PDFReader,
  Settings,
  SimpleDirectoryReader,
  VectorStoreIndex,
  serviceContextFromDefaults,
  storageContextFromDefaults
} from 'llamaindex';
import { Project, updateProject } from '@/lib/api/project';
import path from 'path';
interface Input {
  project: Project;
  userId: string;
}

export const config = {
  maxDuration: 60
};

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const targetPath = `/tmp/`;
  // let filePatchs: string[] = fss.readdirSync(targetPath);
  const { project, userId }: Input = req.body;
  let documentIds: string[] = [];
  let status = 200,
    resultBody = {
      status: 'ok',
      message: 'Pomyślnie wgrano pliki do bazy danych'
    };
  const readerLLama = new PDFReader();
  const atlas_vector_search = new MongoDBAtlasVectorSearch({
    dbName: 'llamaindex_db',
    collectionName: 'indexes',
    indexName: 'vector_index'
  });
  const storageContext = await storageContextFromDefaults({
    vectorStore: atlas_vector_search
  });

  const serviceContext = serviceContextFromDefaults({
    chunkOverlap: Settings.chunkOverlap,
    chunkSize: Settings.chunkSize,
    embedModel: Settings.embedModel,
    llm: Settings.llm
  });
  let documentsLama: Document<Metadata>[] = [];
  try {
  const filesList = fss.readdirSync(path.join(process.cwd(), targetPath));
  } catch (err) { res.status(500).json({error: err})}
  res.status(200).json({documents: path.join(process.cwd(), targetPath)});

  // filePatchs?.forEach(async (file, index) => {
  //   try {
  //     documentIds.push(file);
      // let parsedDocuments = await readerLLama?.loadData(targetPath + file);
      // documentsLama?.push(...parsedDocuments);
    //   res.status(status).json({file: targetPath + file});
    // } catch (err) {
    //   res.status(500).json({ error: err });
    // }
    // documentsLama?.forEach((document, index) => {
    //   documentsLama[index].metadata = {
    //     ...documentsLama[index].metadata,
    //     userId: userId,
    //     projectId: project?.type === 'project' ? project?._id : undefined,
    //     competitionId:
    //       project?.type === 'competition' ? project?._id : undefined,
    //     file_path: file
    //   };
    // });
    // try {
    //   fss.rmSync(targetPath + file, { recursive: true, force: true });
    // } catch (err) {
    //   res.status(500).json({ error: err });
    // }
    // if (filePatchs?.length === index + 1) {
    //   const newProjectObject = {
    //     ...project,
    //     documentIds: documentIds
    //   };
    //   try {
    //     await updateProject(newProjectObject);
    //   } catch (err) {
    //     res.status(500).json({ error: err });
    //   }
    // }
    // try {
    //   await VectorStoreIndex.fromDocuments(documentsLama, {
    //     storageContext,
    //     serviceContext
    //   });
    //   res.status(status).json(resultBody);
    // } catch (err) {
    //   res.status(500).json({ error: err });
    // }
  // });
};

export default handler;
