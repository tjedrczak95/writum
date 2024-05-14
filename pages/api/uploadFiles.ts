import type { NextApiRequest, NextApiResponse } from 'next';
import { promises as fs } from 'fs';
import * as formidable from 'formidable';
import * as fss from 'fs';
import path from 'path';

export const config = {
  api: {
    bodyParser: false
  }
};

type ProcessedFiles = Array<[string, formidable.File]>;

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const targetPath = '/tmp/';
  let status = 200,
    resultBody = { status: 'ok', message: 'Pliki wczytano pomyślnie!' };

  /* Get files using formidable */
  const files = await new Promise<ProcessedFiles | undefined>(
    (resolve, reject) => {
      const form = new formidable.IncomingForm();
      const files: ProcessedFiles = [];
      form.on('file', function (field, file) {
        files.push([field, file]);
      });
      form.on('end', () => resolve(files));
      form.on('error', (err) => reject(err));
      form.parse(req, () => {
        //
      });
    }
  ).catch((e) => {
    (status = 500),
      (resultBody = {
        status: 'fail',
        message: 'Upload error'
      });
  });

  if (files?.length) {
    /* Create directory for uploads */
    try {
      await fs.access(targetPath);
    } catch (e) {
      try {
        await fs.mkdir(targetPath);
      } catch (err) {
        res.status(500).json({ error: err });
      }
    }

    /* Move uploaded files to directory */
    for (const file of files) {
      const tempPath = file[1].filepath;
      try {
        await fs.rename(tempPath, targetPath + file[1].originalFilename);
      } catch (err) {
        res.status(500).json({ error: err });
      }
    }
  }
  try {
  const filesList = fss.readdirSync(__dirname);
  const serverFilesList = fss.readdirSync(process?.cwd());
  res.status(status).json({fa: filesList, fb: serverFilesList});
  }
  catch (err) { res.status(500).json({error: err})}
  res.status(status).json({message: 'okk'});
};

export default handler;
