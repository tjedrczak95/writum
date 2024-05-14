import type { NextApiRequest, NextApiResponse } from 'next';
import { promises as fs } from 'fs';
import * as formidable from 'formidable';
import * as fss from 'fs';
import { Project, updateProject } from '@/lib/api/project';
import {
  Document,
  Metadata,
  MongoDBAtlasVectorSearch,
  OpenAI,
  OpenAIEmbedding,
  PDFReader,
  Settings,
  VectorStoreIndex,
  serviceContextFromDefaults,
  storageContextFromDefaults
} from 'llamaindex';
import { DEFAULT_GPT_SETTINGS } from 'pages/_app';

export const config = {
  api: {
    bodyParser: false,
    maxDuration: 60
  }
};

export const maxDuration = 60;

type ProcessedFiles = Array<[string, formidable.File]>;

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const targetPath = '/tmp/';
  let userId = '';
  let project: Project;
  let status = 200,
    resultBody = { status: 'ok', message: 'Pliki wczytano pomyślnie!' };

  /* Get files using formidable */
  const files = await new Promise<ProcessedFiles | undefined>(
    (resolve, reject) => {
      const form = new formidable.IncomingForm();
      const files: ProcessedFiles = [];
      form.on('file', function (field, file) {
        files.push([field, file]);
      });
      form.on('end', () => resolve(files));
      form.on('error', (err) => reject(err));
      form.parse(req, (e, el) => {
        userId = el?.userId?.toString()?.replaceAll(`"`, '') ?? '';
        project = JSON.parse(el?.project?.toString() ?? '');
      });
    }
  ).catch((e) => {
    (status = 500),
      (resultBody = {
        status: 'fail',
        message: 'Upload error'
      });
  });

  if (files?.length) {
    /* Create directory for uploads */
    try {
      await fs.access(targetPath);
    } catch (e) {
      try {
        await fs.mkdir(targetPath);
      } catch (err) {
        res.status(500).json({ error: err });
      }
    }

    /* Move uploaded files to directory */
    for (const file of files) {
      const tempPath = file[1].filepath;
      try {
        await fs.rename(tempPath, targetPath + file[1].originalFilename);
      } catch (err) {
        res.status(500).json({ error: err });
      }
    }

    // Index files and save to database
    let documentIds: string[] = [];
    const readerLLama = new PDFReader();
    const atlas_vector_search = new MongoDBAtlasVectorSearch({
      dbName: 'llamaindex_db',
      collectionName: 'indexes',
      indexName: 'vector_index'
    });
    const storageContext = await storageContextFromDefaults({
      vectorStore: atlas_vector_search
    });

    const embedModel = new OpenAIEmbedding({
      dimensions: DEFAULT_GPT_SETTINGS.dimensions,
      model: DEFAULT_GPT_SETTINGS.embedModel,
      maxRetries: DEFAULT_GPT_SETTINGS.maxRetries
    });

    const llm = new OpenAI({
      model: DEFAULT_GPT_SETTINGS?.model,
      temperature: DEFAULT_GPT_SETTINGS?.temperature,
      topP: DEFAULT_GPT_SETTINGS.topP,
      maxRetries: DEFAULT_GPT_SETTINGS.maxRetries
    });

    const serviceContext = serviceContextFromDefaults({
      chunkOverlap: DEFAULT_GPT_SETTINGS.chunkOverlap,
      chunkSize: DEFAULT_GPT_SETTINGS.chunkSize,
      embedModel: embedModel,
      llm: llm
    });
    let documentsLama: Document<Metadata>[] = [];
    const filePatchs = fss.readdirSync(targetPath);
    filePatchs?.forEach(async (file, index) => {
      try {
        documentIds.push(file);
        let parsedDocuments = await readerLLama?.loadData(targetPath + file);
        documentsLama?.push(...parsedDocuments);
      } catch (err) {
        res.status(500).json({ error: err });
      }
      documentsLama?.forEach((document, index) => {
        documentsLama[index].metadata = {
          ...documentsLama[index].metadata,
          userId: userId,
          projectId: project?.type === 'project' ? project?._id : undefined,
          competitionId:
            project?.type === 'competition' ? project?._id : undefined,
          file_path: file
        };
      });
      try {
        fss.rmSync(targetPath + file, { recursive: true, force: true });
      } catch (err) {
        res.status(500).json({ error: err });
      }
      if (filePatchs?.length === index + 1) {
        const newProjectObject = {
          ...project,
          documentIds: documentIds
        };
        try {
          await updateProject(newProjectObject);
        } catch (err) {
          res.status(500).json({ error: err });
        }
      }
      try {
        await VectorStoreIndex.fromDocuments(documentsLama, {
          storageContext,
          serviceContext
        });
        res.status(status).json(resultBody);
      } catch (err) {
        res.status(500).json({ error: err });
      }
    });
  }
};

export default handler;
