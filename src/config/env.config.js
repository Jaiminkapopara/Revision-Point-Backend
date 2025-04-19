import dotEnvFlow from 'dotenv-flow';

dotEnvFlow.config();

const envKeys = {
    ENV: process.env.ENV,
    PORT: process.env.PORT || 3000,
    DB_CONNECTION: {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        connectionLimit: process.env.DB_CONNECTION_LIMIT || 10,
    },

    JWT_SECRET: process.env.JWT_SECRET,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
    HASH_SALT: process.env.HASH_SALT || 10,
    
    AWS_REGION: process.env.AWS_REGION,
    AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID,
    AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY,
    S3_BUCKET_NAME: process.env.S3_BUCKET_NAME,

};

export default envKeys