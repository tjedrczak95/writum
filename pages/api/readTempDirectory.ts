import type { NextApiRequest, NextApiResponse } from 'next';
import * as fss from 'fs';
import {
  LlamaParseReader,
  MongoDBAtlasVectorSearch,
  Settings,
  VectorStoreIndex,
  serviceContextFromDefaults,
  storageContextFromDefaults
} from 'llamaindex';
import { Project, updateProject } from '@/lib/api/project';
interface Input {
  project: Project;
  userId: string;
}

export const config = {
  maxDuration: 120,
};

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
    const readerLLama = new LlamaParseReader({resultType: 'markdown'});
    const atlas_vector_search = new MongoDBAtlasVectorSearch({
      dbName: 'llamaindex_db',
      collectionName: 'indexes',
      indexName: 'vector_index'
    });
    const storageContext = await storageContextFromDefaults({
      vectorStore: atlas_vector_search
    });

    const serviceContext = serviceContextFromDefaults({chunkOverlap: Settings.chunkOverlap, chunkSize: Settings.chunkSize, embedModel: Settings.embedModel, llm: Settings.llm});
    filePatchs?.forEach(async (file, index) => {
      documentIds.push(file);
      let documentsLama = await readerLLama?.loadData(targetPath + file);
      documentsLama?.forEach((document, index) => {
        documentsLama[index].metadata = {
          ...documentsLama[index].metadata,
          userId: userId,
          projectId: project?.type === 'project' ? project?._id : undefined,
          competitionId: project?.type === 'competition' ? project?._id : undefined,
          file_path: file
        };
      });
      let llamaIds = documentsLama?.map((doc) => doc?.metadata?.file_path);
      fss.rmSync(targetPath + file, { recursive: true, force: true });
      if (filePatchs?.length === index + 1) {
        console?.log(documentIds);
        console?.log(filePatchs?.length);
        const newProjectObject = {
          ...project,
          documentIds: documentIds
        };
        await updateProject(newProjectObject);
      }
      await VectorStoreIndex.fromDocuments(
        documentsLama,
        {
          storageContext,
          serviceContext
        }
      );
      res.status(status).json(resultBody);
    });
  } catch (err) {
    status = 500;
    resultBody = { message: 'error', status: 'fail' };
    res.status(status).json(resultBody);
  }
};

export default handler;
