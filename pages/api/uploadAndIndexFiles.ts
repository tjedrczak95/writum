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
import { getServerSession } from 'next-auth';
import { authOptions } from './auth/[...nextauth]';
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

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const targetPath = '/tmp/';
  let userId = '';
  let project: Project | undefined;

  try {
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
    );

    if (!files?.length) {
      res.status(400).json({ error: 'No files provided' });
      return;
    }

    if (!project || !userId) {
      res.status(400).json({ error: 'Missing project or user info' });
      return;
    }

    /* Create directory for uploads */
    try {
      await fs.access(targetPath);
    } catch {
      await fs.mkdir(targetPath);
    }

    /* Move uploaded files to directory */
    for (const file of files) {
      const tempPath = file[1].filepath;
      await fs.rename(tempPath, targetPath + file[1].originalFilename);
    }

    /* Index files and save to database */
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
    const filePaths = fss.readdirSync(targetPath);

    for (const file of filePaths) {
      documentIds.push(file);
      const parsedDocuments = await readerLLama?.loadData(targetPath + file);
      documentsLama?.push(...parsedDocuments);

      documentsLama?.forEach((document) => {
        document.metadata = {
          ...document.metadata,
          userId: userId,
          projectId: project?.type === 'project' ? project?._id : undefined,
          competitionId:
            project?.type === 'competition' ? project?._id : undefined,
          file_path: file
        };
      });

      fss.rmSync(targetPath + file, { recursive: true, force: true });
    }

    await updateProject({
      ...project,
      documentIds: documentIds
    });

    await VectorStoreIndex.fromDocuments(documentsLama, {
      storageContext,
      serviceContext
    });

    res.status(200).json({ status: 'ok', message: 'Files uploaded successfully' });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Failed to process upload' });
  }
};

export default handler;
