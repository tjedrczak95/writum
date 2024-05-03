import { ModalType } from '@/components/layout/settingsModal';
import clientPromise from '@/lib/mongodb';
import { BSON, ObjectId } from 'bson';
import { DeleteResult, InsertOneResult, UpdateResult } from 'mongodb';

export interface Project {
  _id: BSON.ObjectId | string;
  name: string;
  image: string;
  industry: string;
  userId: string;
  type: ModalType;
  documentIds?: string[];
}

export async function getUserProjects(
  userId: string
): Promise<Project[] | null> {
  const client = await clientPromise;
  let results: Project[] = [];
  try {
    const collection = client.db('writumdb').collection('projects');
    const query = { userId: { $eq: userId } };
    const cursor = collection?.find<Project>(query);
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

export async function updateProject({
  _id,
  image,
  industry,
  name,
  type,
  userId,
  documentIds
}: Partial<Project>): Promise<UpdateResult | null> {
  const client = await clientPromise;
  const newObject: Partial<Project> = {
    image: image,
    industry: industry,
    name: name,
    type: type,
    userId: userId,
    documentIds: documentIds
  };
  try {
    const collection = client.db('writumdb').collection('projects');
    const query = { _id: { $eq: new BSON.ObjectId(_id) } };
    const result = await collection?.updateOne(query, [
      { $set: { ...newObject } }
    ]);
    if (result?.modifiedCount === 0) {
      console.error('No documents updated!');
      return null;
    } else {
      return result;
    }
  } catch (e) {
    return null;
  }
}

export async function createProject(
  project: Partial<Project>
): Promise<InsertOneResult | null> {
  const client = await clientPromise;
  const newProject = 
  { 
    image: project?.image,
    industry: project?.industry,
    name: project?.name,
    type: project?.type,
    userId: project?.userId
  }
  try {
    const collection = client.db('writumdb').collection('projects');
    const result = await collection?.insertOne({ ...newProject });
    if (!result?.insertedId) {
      console.error('No documents created!');
      return null;
    } else {
      return result;
    }
  } catch (e) {
    return null;
  }
}

export async function deleteProject(
  _id: string | ObjectId
): Promise<DeleteResult | null> {
  const client = await clientPromise;
  try {
    const collection = client.db('writumdb').collection('projects');
    const query = { _id: { $eq: new BSON.ObjectId(_id) } };
    const result = await collection?.deleteOne(query);
    if (!result?.deletedCount) {
      console.error('No documents deleted!');
      return null;
    } else {
      return result;
    }
  } catch (e) {
    return null;
  }
}
