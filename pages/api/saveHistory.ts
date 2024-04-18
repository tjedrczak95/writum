import clientPromise from '@/lib/mongodb';
import { ChatHistory } from 'llamaindex';
import { NextApiRequest, NextApiResponse } from 'next';

interface Input {
  chatHistory?: ChatHistory;
  userId: string;
  data: string;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Settings.chunkSize = 512;
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const { chatHistory, data, userId }: Input = req.body;
  const client = await clientPromise;
  const collection = client.db('writumdb').collection('chatHistory');
  if (chatHistory) {
    try {
      const newChatHistory = { ...chatHistory, data: data, userId: userId };
      const result = await collection?.insertOne(newChatHistory);
      res.status(200).json({
        payload: {
          result: result
        }
      });
    } catch (err) {
      res.status(500).send(err);
    }
  } else {
    await res.revalidate(`/`);
    res.status(500).send('Error');
  }
}

export default handler;
