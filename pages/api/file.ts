import { ModalType } from '@/components/layout/settingsModal';
import {
  deleteFileFromDatabase,
  deleteProjectFiles,
  uploadFile
} from '@/lib/api/file';
import { Project } from '@/lib/api/project';
import { NextApiRequest, NextApiResponse } from 'next';

interface Input {
  fileName: string;
  contentType: string;
  project: Project;
  type: ModalType;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Settings.chunkSize = 512;
  const { contentType, fileName, project }: Input = req.body;
  if (req.method === 'POST') {
    const result = await uploadFile(fileName, contentType);
    const { url, fields } = result;
    result
      ? res.status(200).send({ url, fields })
      : res.status(500).send('Error');
  } else if (req.method === 'DELETE') {
    const result = !project
      ? await deleteFileFromDatabase(fileName)
      : await deleteProjectFiles(project);
    result ? res.status(200).send({ result }) : res.status(500).send('Error');
  } else {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
}

export default handler;
