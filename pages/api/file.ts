import { deleteFileFromDatabase, uploadFile } from '@/lib/api/file';
import { NextApiRequest, NextApiResponse } from 'next';

interface Input {
  fileName: string;
  contentType: string;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Settings.chunkSize = 512;
  const { contentType, fileName }: Input = req.body;
  if (req.method === 'POST') {
    const result = await uploadFile(fileName, contentType);
    const { url, fields } = result;
    result
      ? res.status(200).send({ url, fields })
      : res.status(500).send('Error');
  } else if (req.method === 'DELETE') {
    const result = await deleteFileFromDatabase(fileName);
    result ? res.status(200).send({ result }) : res.status(500).send('Error');
  } else {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
}

export default handler;
