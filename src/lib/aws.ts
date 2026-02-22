import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { BUCKET_NAME, r2Client } from "./r2";

export async function getPresignedUploadUrl(
    key: string,
    contentType = "image/jpeg",
    expiresInSeconds = 3600,
): Promise<string> {
    console.log("key", key, BUCKET_NAME);
    const command = new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
        ContentType: contentType,
    });
    return getSignedUrl(r2Client, command, { expiresIn: expiresInSeconds });
}