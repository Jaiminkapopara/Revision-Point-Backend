import { PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { getSignedUrl as awsGetSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Services } from '../../config/aws.config.js';
import logger from "../../utils/logger.util.js";

export const listObjects = async (bucketName, prefix = '') => {
    try {
        const command = new ListObjectsV2Command({
            Bucket: bucketName,
            Prefix: prefix,
            Delimiter: '/'
        });
        const response = await s3Services.s3Client.send(command);
        return response;
    } catch (e) {
        logger.error("Error in listObjects: ", e);
        throw e;
    }
}

export const getObject = async (bucketName, key) => {
    try {
        const command = new GetObjectCommand({
            Bucket: bucketName,
            Key: key,
        });
        const response = await s3Services.s3Client.send(command);
        return response;
    } catch (e) {
        logger.error("Error in getObject: ", e);
        throw e;
    }
}

export const uploadObject = async (bucketName, key, body, mimetype) => {
    try {
        // Pass the Buffer directly so ContentLength is exact. The previous
        // PassThrough + stream.readableLength approach under-reported the length
        // for larger buffers, which could truncate or hang the upload.
        const buffer = Buffer.isBuffer(body) ? body : Buffer.from(body);

        const command = new PutObjectCommand({
            Bucket: bucketName,
            Key: key,
            Body: buffer,
            ContentLength: buffer.length,
            ...(mimetype ? { ContentType: mimetype } : {}),
        });

        const response = await s3Services.s3Client.send(command);
        return response;
    } catch (e) {
        logger.error("Error in uploadObject: ", e)
        throw e;
    }
}

export const generateSignedUrl = async (bucketName, key, expiresIn = 3600) => {
    try {
        let commandOptions = {
            Bucket: bucketName,
            Key: key,
        };

        if (key.includes('chats/messages')) {
            const fullFileName = key.split('/')[key.split('/').length - 1];
            const fileName = fullFileName.substring(fullFileName.indexOf('_') + 1);
            commandOptions.ResponseContentDisposition = `attachment; filename="${encodeURIComponent(fileName)}"`;
        }

        const command = new GetObjectCommand(commandOptions);
        const signedUrl = await awsGetSignedUrl(s3Services.s3Client, command, { expiresIn });
        return signedUrl;
    } catch (e) {
        logger.error("Error in generateSignedUrl: ", e);
        throw e;
    }
}

export const generateUploadSignedUrl = async (bucketName, key, expiresIn = 3600) => {
    try {
        const command = new PutObjectCommand({
            Bucket: bucketName,
            Key: key,
        });
        const signedUrl = await awsGetSignedUrl(s3Services.s3Client, command, { expiresIn });
        return signedUrl;
    } catch (e) {
        logger.error("Error in generateUploadSignedUrl: ", e);
        throw e;
    }
}

export const deleteObject = async (bucketName, key) => {
    try {
        const command = new DeleteObjectCommand({
            Bucket: bucketName,
            Key: key,
        });
        const response = await s3Services.s3Client.send(command);
        return response;
    } catch (e) {
        logger.error("Error in deleteObject: ", e);
        throw e;
    }
}
