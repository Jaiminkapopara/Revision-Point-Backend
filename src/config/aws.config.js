import { S3Client } from "@aws-sdk/client-s3";
import envKeys from "./env.config.js";


const s3Client = new S3Client({
    region: envKeys.AWS_REGION,
    credentials: {
        accessKeyId: envKeys.AWS_ACCESS_KEY_ID,
        secretAccessKey: envKeys.AWS_SECRET_ACCESS_KEY
    },
});

export const s3Services = {
    s3Client,
}