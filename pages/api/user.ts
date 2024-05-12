import type { NextApiRequest, NextApiResponse } from 'next';
import { UserProps, searchUser, updateUser } from 'lib/api/user';

interface Input {
  user: UserProps
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { user }: Input = req.body;
  if (req.method === 'GET') {
    try {
      const result = await searchUser(req.query.query as string);
      return res.status(200).json(result);
    } catch (e: any) {
      console.log(e);
      return res.status(500).json({
        error: e.toString()
      });
    }
  } else if (req.method === 'PATCH') {
    try {
      const result = await updateUser({...user});
      return res.status(200).json(result);
    } catch (e: any) {
      console.log(e);
      return res.status(500).json({
        error: e.toString()
      });
    }
  } else {
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
