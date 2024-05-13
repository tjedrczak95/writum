import {
  deleteHistoryEntry,
  deleteUserHistory,
  saveUserHistory
} from '@/lib/api/history';
import clientPromise from '@/lib/mongodb';
import { ChatHistory } from 'llamaindex';
import { NextApiRequest, NextApiResponse } from 'next';

interface Input {
  chatHistory: ChatHistory;
  userId: string;
  projectId: string;
  competitionId: string;
  _id: string;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  let status = 200,
    resultBody = {
      status: 'ok',
      message: 'Pomyślnie dodano wpis historii'
    };
  // Settings.chunkSize = 512;
  const { chatHistory, userId, projectId, competitionId, _id }: Input = req.body;
  const client = await clientPromise;
  if (req.method === 'POST') {
    const result = await saveUserHistory(chatHistory, userId, projectId, competitionId);
    result?.insertedId
      ? res.status(status).send(resultBody)
      : res.status(500).send('Error');
  } else if (req.method === 'DELETE' && _id) {
    const result = await deleteHistoryEntry(_id);
    result?.deletedCount
      ? res.status(200).send({ message: 'Usunięto zapis historii' })
      : res.status(500).send({ error: result });
  } else if (req.method === 'DELETE' && userId) {
    const result = await deleteUserHistory(userId);
    result?.deletedCount
      ? res.status(200).send({ message: 'Usunięto historię użytkownika' })
      : res.status(500).send({ message: 'Wystąpił błąd' });
  } else {
    res.status(405).send({ error: 'Method not allowed' });
    return;
  }
}

export default handler;
