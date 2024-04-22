import clientPromise from '@/lib/mongodb';
import { BSON } from 'bson';

export interface Competition {
  _id: BSON.ObjectId | string;
  name: string;
  image: string;
  industry: string;
  userId: string;
}

export async function getUserCompetitions(
  userId: string
): Promise<Competition[] | null> {
  const client = await clientPromise;
  let results: Competition[];
  try {
    const collection = client.db('writumdb').collection('competitions');
    const query = { userId: { $eq: userId } };
    const cursor = collection?.find<Competition>(query);
    if ((await collection.countDocuments(query)) === 0) {
      console.error('No documents found!');
      return null;
    } else {
      results = [];
      let i = 0;
      for await (const doc of cursor) {
        results[i] = { ...doc, _id: doc?._id?.toString() };
        i++;
      }
      return results;
    }
  } catch (err) {
    return null;
  }
}
