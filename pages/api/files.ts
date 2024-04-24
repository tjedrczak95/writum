import { uploadFile } from '@/lib/api/file';
import { NextApiRequest, NextApiResponse } from 'next';

interface Input {
  filename: string;
  contentType: string;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Settings.chunkSize = 512;
  const { contentType, filename }: Input = req.body;
  if (req.method === 'POST') {
    const result = await uploadFile(filename, contentType);
    const {url, fields} = result;
    result
      ? res.status(200).send({url, fields})
      : res.status(500).send('Error');
  } else {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
}

export default handler;
