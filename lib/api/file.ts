import { DeleteObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import clientPromise from '../mongodb';
import { Project, updateProject } from './project';

export async function uploadFile(fileName: string, contentType: string) {
  try {
    const client = new S3Client({
      region: process.env.AWS_REGION
    });
    const { url, fields } = await createPresignedPost(client, {
      Bucket: process.env.AWS_BUCKET_NAME ?? '',
      Key: fileName,
      Conditions: [
        ['content-length-range', 0, 512000000], // up to 512 MB
        ['starts-with', '$Content-Type', contentType]
      ],
      Fields: {
        acl: 'public-read',
        'Content-Type': contentType
      },
      Expires: 600 // Seconds before the presigned post expires. 3600 by default.
    });
    return { url, fields };
  } catch (error) {
    console?.error(error);
    return { error: error };
  }
}

export async function deleteFileFromDatabase(fileName: string) {
  const client = await clientPromise;
  try {
    const collection = client.db('llamaindex_db').collection('indexes');
    const query = { 'metadata.file_path': { $eq: fileName } };
    const result = await collection?.deleteMany(query);
    if (!result?.deletedCount || result?.deletedCount === 0) {
      console.error('No documents deleted!');
      return null;
    } else {
      return result;
    }
  } catch (e) {
    return null;
  }
}

export async function deleteFile(fileName: string) {
  try {
    const client = new S3Client({
      region: process.env.AWS_REGION
    });
    const command = new DeleteObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME ?? '',
      Key: fileName?.split('.com/')[1]
    });
    const response = await client.send(command);
    return { response };
  } catch (error) {
    return { error: error };
  }
}

export async function deleteProjectFiles(project: Project) {
  const client = await clientPromise;
  console?.log(project);
  const collection = client.db('llamaindex_db').collection('indexes');
  const projectIdQuery = { 'metadata.projectId': { $eq: project?._id } };
  const competitionIdQuery = {
    'metadata.competitionId': { $eq: project?._id }
  };

  try {
    const result = await collection?.deleteMany(
      project?.type === 'project' ? projectIdQuery : competitionIdQuery
    );
    if (!result?.deletedCount || result?.deletedCount === 0) {
      console.error('No documents deleted!');
      return null;
    }
  } catch (e) {
    return e;
  }
  try {
    let newProject: Project = { ...project, documentIds: [] };
    const result = await updateProject(newProject);
    return true;
  } catch (e) {
    return e;
  }
}
