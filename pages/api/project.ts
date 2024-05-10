import { deleteFile, deleteFileFromDatabase } from '@/lib/api/file';
import {
  Project,
  createProject,
  deleteProject,
  updateProject
} from '@/lib/api/project';
import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'bson';
import { NextApiRequest, NextApiResponse } from 'next';

interface Input {
  project: Project;
  userId: string;
  _id: string | ObjectId;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Settings.chunkSize = 512;
  const { project, userId, _id }: Input = req.body;
  const client = await clientPromise;
  if (req.method === 'PATCH' && project?.userId === userId) {
    const result = await updateProject(project);
    result && result?.modifiedCount > 0
      ? res.status(200).json({
          message: `Modified ${result?.modifiedCount} documents. Upserted ${result?.upsertedCount} documents`
        })
      : res.status(500).send('Error');
  } else if (req.method === 'POST') {
    const result = await createProject(project);
    result ? res.status(200).send(result) : res.status(500).send('Error');
  } else if (req.method === 'DELETE' && project?.userId === userId) {
    project?.documentIds?.forEach((documentId) => {
      try {
        deleteFileFromDatabase(documentId);
      } catch (err) {
        res.status(500).send('Error deleting files');
      }
    });
    try {
      deleteFile(project?.image);
    } catch (err) {
      res.status(500).send('Error deleting project image');
    }
    const result = await deleteProject(_id);
    result ? res.status(200).send(result) : res.status(500).send('Error');
  } else {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
}

export default handler;
