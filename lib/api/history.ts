import clientPromise from '@/lib/mongodb';
import { remark } from 'remark';
import remarkMdx from 'remark-mdx';
import { serialize } from 'next-mdx-remote/serialize';

interface Message {
  text: string;
  type: 'request' | 'response';
  date: string;
}

export interface HistoryProps {
  username: string;
  messages: Message[];
  date: string;
}

export interface ResultProps {
  _id: string;
  histgory: HistoryProps;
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

export async function getHistory(
  username: string
): Promise<HistoryProps | null> {
  const client = await clientPromise;
  const collection = client.db('writumdb').collection('history');
  const results = await collection.findOne<HistoryProps>({ username });
  if (results) {
    return {
      ...results
    };
  } else {
    return null;
  }
}
