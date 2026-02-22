// src/lib/r2.ts
import { S3Client } from "@aws-sdk/client-s3";
import dotenv from "dotenv";

dotenv.config();

const accessKeyId = process.env.R2_ACCESS_KEY;
const secretAccessKey = process.env.R2_SECRET_KEY;
const endpoint = process.env.R2_ENDPOINT;
const bucketName = process.env.R2_BUCKET_NAME;

if (!accessKeyId || !secretAccessKey || !endpoint || !bucketName) {
    console.error("Missing R2 configuration:", {
        accessKeyId: accessKeyId ? "set" : "MISSING",
        secretAccessKey: secretAccessKey ? "set" : "MISSING",
        endpoint: endpoint ? "set" : "MISSING",
        bucketName: bucketName ? "set" : "MISSING",
    });
    throw new Error("R2 credentials not properly configured");
}

export const r2Client = new S3Client({
    region: "auto",
    endpoint: endpoint,
    credentials: {
        accessKeyId,
        secretAccessKey,
    },
});

export const BUCKET_NAME = bucketName;