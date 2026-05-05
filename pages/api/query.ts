import clientPromise from '@/lib/mongodb';
import {
  VectorStoreIndex,
  serviceContextFromDefaults,
  ContextChatEngine,
  ChatHistory,
  MetadataFilters,
  VectorIndexRetriever,
  RetrieveParams,
  NodeWithScore,
  MongoDBAtlasVectorSearch,
  Metadata,
  Document,
  OpenAIEmbedding,
  OpenAI
} from 'llamaindex';
import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from './auth/[...nextauth]';
import { DEFAULT_GPT_SETTINGS, GPT_Settings } from 'pages/_app';

export const config = {
  api: {
    maxDuration: 60
  }
};

export const maxDuration = 60;

export type VectorAppIndexRetrieverOptions = {
  index: VectorStoreIndex;
  similarityTopK?: number;
  imageSimilarityTopK?: number;
  preFilters?: MetadataFilters;
};

export class VectorAppIndexRetriever extends VectorIndexRetriever {
  constructor({
    index,
    similarityTopK,
    imageSimilarityTopK,
    preFilters
  }: VectorAppIndexRetrieverOptions) {
    super({ index, similarityTopK, imageSimilarityTopK });
    this.preFilters = preFilters;
  }
  async retrieve({ query }: RetrieveParams): Promise<NodeWithScore[]> {
    const filterArray = this?.preFilters;
    const client = await clientPromise;
    const cursor = client
      ?.db('llamaindex_db')
      .collection('indexes')
      .aggregate([
        {
          $search: {
            index: 'text_index',
            text: {
              query: query,
              path: 'text'
            }
          }
        },
        {
          $limit: 1
        }
      ]);

    const nodesWithScores: NodeWithScore<Metadata>[] = [];

    for await (const doc of cursor) {
      const document = new Document(doc);
      nodesWithScores?.push({ node: document, score: 1 });
    }

    if (filterArray?.filters) {
      await Promise.all(
        filterArray.filters.map(async (filter, index) => {
          let filterObject: MetadataFilters = { filters: [filter] };
          let res = await super.retrieve({ query, preFilters: filterObject });
          nodesWithScores.push(...res);
        })
      );
    }
    const sortedNodes = nodesWithScores.sort(
      (a, b) => (b?.score ?? 0) - (a?.score ?? 0)
    );
    const noDuplicateNodes = sortedNodes.filter(
      (ele, ind) =>
        ind ===
        sortedNodes.findIndex(
          (elem) =>
            elem.node?.id_ === ele?.node?.id_ &&
            elem?.node?.id_ === ele?.node?.id_
        )
    );
    return noDuplicateNodes?.slice(0, this.similarityTopK);
  }
}
export interface VectorAppIndexRetriever {
  preFilters?: MetadataFilters;
  constructor({
    index,
    similarityTopK,
    imageSimilarityTopK,
    preFilters
  }: VectorAppIndexRetrieverOptions): VectorAppIndexRetriever;
}
interface Input {
  query: string;
  chatHistory?: ChatHistory;
  userId: string;
  projectId: string;
  competitionId: string;
  gptSettings: GPT_Settings;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session?.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const { query, chatHistory, userId, competitionId, projectId, gptSettings }: Input =
    req.body;
    
  if (query) {
    const GPT_SETTINGS = {...DEFAULT_GPT_SETTINGS, ...gptSettings};
    const embedModel = new OpenAIEmbedding({
      dimensions: GPT_SETTINGS.dimensions,
      model: GPT_SETTINGS.embedModel,
      maxRetries: GPT_SETTINGS.maxRetries
    });
  
    const llm = new OpenAI({
      model: GPT_SETTINGS?.model,
      temperature: GPT_SETTINGS?.temperature,
      topP: GPT_SETTINGS.topP,
      maxRetries: GPT_SETTINGS.maxRetries
    });
    const vector_store = new MongoDBAtlasVectorSearch({
      dbName: 'llamaindex_db',
      collectionName: 'indexes',
      indexName: 'vector_index'
    });
    const serviceContext = serviceContextFromDefaults({
      chunkOverlap: GPT_SETTINGS.chunkOverlap,
      chunkSize: GPT_SETTINGS.chunkSize,
      embedModel: embedModel,
      llm: llm
    });
    const vector_store_index = await VectorStoreIndex.fromVectorStore(
      vector_store,
      serviceContext
    );

    const filters: MetadataFilters = {
      filters: [
        {
          filterType: 'ExactMatch',
          key: 'metadata.userId',
          value: userId ?? ''
        },
        {
          filterType: 'ExactMatch',
          key: 'metadata.projectId',
          value: projectId ?? ''
        },
        {
          filterType: 'ExactMatch',
          key: 'metadata.competitionId',
          value: competitionId ?? ''
        }
      ]
    };
    const retriever = new VectorAppIndexRetriever({
      index: vector_store_index,
      similarityTopK: 5,
      preFilters: filters
    });

    const chatEngine = new ContextChatEngine({
      retriever: retriever,
      chatHistory: chatHistory?.messages,
      chatModel: llm
    });
    try {
      const response = await chatEngine.chat({ message: query });
      res.status(200).json({
        payload: {
          result: response,
          chatHistory: chatEngine?.chatHistory
        }
      });
    } catch (err) {
      res.status(500).json({ error: err  });
    }
  } else {
    await res.revalidate(`/`);
    res.status(500).json('Error');
  }
}

export default handler;
