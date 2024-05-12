import clientPromise from '@/lib/mongodb';
import { BSON, ObjectId } from 'bson';
import { UpdateResult } from 'mongodb';
import { GPT_Settings } from 'pages/_app';

export interface UserProps {
  name: string;
  id: string;
  username: string;
  email: string;
  image: string;
  verified: boolean;
  _id: string | ObjectId | null;
  settings: {
    activeProject: string;
    activeCompetition: string;
    gptSettings: GPT_Settings;
  };
}

export interface ResultProps {
  _id: string;
  users: UserProps[];
}

export async function getUser(email: string): Promise<UserProps | null> {
  const client = await clientPromise;
  const collection = client.db('test').collection('users');
  const results = await collection.findOne<UserProps>({ email });
  if (results) {
    return {
      ...results,
      id: results?._id?.toString() ?? '',
      _id: null
    };
  } else {
    return null;
  }
}

export async function searchUser(query: string): Promise<UserProps[]> {
  const client = await clientPromise;
  const collection = client.db('test').collection('users');
  return await collection
    .aggregate<UserProps>([
      {
        $search: {
          index: 'name-index',
          /* 
          name-index is a search index as follows:

          {
            "mappings": {
              "fields": {
                "followers": {
                  "type": "number"
                },
                "name": {
                  "analyzer": "lucene.whitespace",
                  "searchAnalyzer": "lucene.whitespace",
                  "type": "string"
                },
                "username": {
                  "type": "string"
                }
              }
            }
          }

          */
          text: {
            query: query,
            path: {
              wildcard: '*' // match on both name and username
            },
            fuzzy: {},
            score: {
              // search ranking algorithm: multiply relevance score by the log1p of follower count
              function: {
                multiply: [
                  {
                    score: 'relevance'
                  },
                  {
                    log1p: {
                      path: {
                        value: 'followers'
                      }
                    }
                  }
                ]
              }
            }
          }
        }
      },
      {
        // filter out users that are not verified
        $match: {
          verified: true
        }
      },
      // limit to 10 results
      {
        $limit: 10
      },
      {
        $project: {
          _id: 0,
          emailVerified: 0,
          score: {
            $meta: 'searchScore'
          }
        }
      }
    ])
    .toArray();
}

export const updateUser = async ({
  name,
  username,
  id,
  email,
  image,
  settings,
  verified
}: Partial<UserProps>): Promise<UpdateResult | null> => {
  const client = await clientPromise;
  const newUser: Partial<UserProps> = {
    email: email,
    image: image,
    name: name,
    settings: settings,
    username: username,
    verified: verified
  };
  const collection = client.db('test').collection('users');
  const query = { _id: { $eq: new BSON.ObjectId(id ?? '') } };
  const result = await collection.updateOne(query, [{ $set: { ...newUser } }]);
  return result;
};
