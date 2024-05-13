import clientPromise from '@/lib/mongodb';
import { ObjectId } from 'bson';
import { ChatHistory } from 'llamaindex';
import { DeleteResult, Document, InsertOneResult } from 'mongodb';
import { History } from 'src/redux/slice/historySlice';



export async function getUserHistory(
  userId: string
): Promise<History[] | null> {
  const client = await clientPromise;
  let results: History[] = [];
  try {
    const collection = client.db('writumdb').collection('chatHistory');
    const query = { userId: { $eq: userId } };
    const cursor = collection?.find<History>(query);
    if ((await collection.countDocuments(query)) === 0) {
      console.error('No documents found!');
    }
    // Print returned documents
    let i = 0;
    for await (const doc of cursor) {
      results[i] = { ...doc, _id: doc?._id?.toString() };
      i++;
    }
  } finally {
    // await client.close();
  }
  if (results) {
    return results;
  } else {
    return null;
  }
}

export async function saveUserHistory(
  history: ChatHistory,
  userId: string,
  projectId: string,
  competitionId: string
): Promise<InsertOneResult<Document>> {
  const client = await clientPromise;
  let newHistory = {
    ...history,
    userId: userId,
    projectId: projectId,
    competitionId: competitionId,
    date: new Date().toISOString()
  };
  const collection = client.db('writumdb').collection('chatHistory');
  const result = await collection?.insertOne(newHistory);
  return result;
}

export async function deleteHistoryEntry(
  _id: string
): Promise<DeleteResult | any> {
  const client = await clientPromise;
  const collection = client.db('writumdb').collection('chatHistory');
  const query = { _id: { $eq: new ObjectId(_id) } };
  const result = await collection
    ?.deleteOne(query)
    ?.catch((err) => console?.error(err));
  return result;
}

export async function deleteUserHistory(
  userId: string
): Promise<DeleteResult | any> {
  const client = await clientPromise;
  const collection = client.db('writumdb').collection('chatHistory');
  const query = { userId: { $eq: userId } };
  const result = await collection
    ?.deleteMany(query)
    ?.catch((err) => console?.error(err));
  return result;
}
