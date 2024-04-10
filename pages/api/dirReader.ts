import { SimpleDirectoryReader } from 'llamaindex';
import type { NextApiRequest, NextApiResponse } from 'next';

interface Input {
  dir: string;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "POST") {
        res.status(405).json({ error: "Method not allowed" });
        return;
      }
  const { dir }: Input =
    req.body;
  if (dir) {
    const reader = new SimpleDirectoryReader();
    const documents = await reader.loadData({directoryPath: dir});
    const docsToText: string[] = documents?.map((doc) => doc.getText());
    docsToText.length;

    res.status(500).json({
      error: {dupa: docsToText[0]}
    });
  } else {
    await res.revalidate(`/`);
    res.status(200).send('ok.');
  }
}

export default handler;