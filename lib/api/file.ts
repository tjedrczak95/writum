import { S3Client } from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';

export async function uploadFile(filename: string, contentType: string) {
  try {
    const client = new S3Client({
      region: process.env.AWS_REGION
    });
    const { url, fields } = await createPresignedPost(client, {
      Bucket: process.env.AWS_BUCKET_NAME ?? '',
      Key: filename,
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
    return ({ url, fields });
  } catch (error) {
    return ({ error: error });
  }
}
