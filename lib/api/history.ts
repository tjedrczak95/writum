import clientPromise from '@/lib/mongodb';
import { remark } from 'remark';
import remarkMdx from 'remark-mdx';
import { serialize } from 'next-mdx-remote/serialize';
import { BSON } from 'bson';

interface Message {
  content: string;
  role: string;
}

export interface HistoryProps {
  _id: BSON.ObjectId | string;
  userId: string;
  messages: Message[];
  date: string;
  messagesBefore: number;
}

export async function getMdxSource(postContents: string) {
  // Use remark plugins to convert markdown into HTML string
  const processedContent = await remark()
    // Native remark plugin that parses markdown into MDX
    .use(remarkMdx)
    .process(postContents);

  // Convert converted html to string format
  const contentHtml = String(processedContent);

  // Serialize the content string into MDX
  const mdxSource = await serialize(contentHtml);

  return mdxSource;
}

export async function getUserHistory(
  userId: string
): Promise<HistoryProps[] | null> {
  const client = await clientPromise;
  let results: HistoryProps[] = [];
  try {
    const collection = client.db('writumdb').collection('chatHistory');
    const query = { userId: { $eq: userId } };
    const cursor = collection?.find<HistoryProps>(query);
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
