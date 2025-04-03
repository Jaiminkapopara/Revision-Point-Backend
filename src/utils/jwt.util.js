import jwt from 'jsonwebtoken';
import logger from '../utils/logger.util.js';
import envKeys from '../config/env.config.js';

export const generateToken = (user) => {
    if(!envKeys.JWT_SECRET || !envKeys.JWT_EXPIRES_IN){
        logger.error('JWT_SECRET and JWT_EXPIRES_IN are required');
        throw new Error('JWT_SECRET and JWT_EXPIRES_IN are required');
    }

    if(!user){
        logger.error('User is not provided to generate token');
        throw new Error('User is not provided to generate token');
    }

    logger.info(`Generated JWT token for user ${user.user_name} (${user.email})`);
    return jwt.sign(
        user, 
        envKeys.JWT_SECRET, 
        { expiresIn: envKeys.JWT_EXPIRES_IN }
    );
};

export const verifyToken = (token) => {
    if(!envKeys.JWT_SECRET){
        logger.error('JWT_SECRET is not defined');
        throw new Error('JWT_SECRET is not defined');
    }

    if(!token){
        logger.error('Token is not provided to verify');
        throw new Error('Token is not provided to verify');
    }

    return jwt.verify(token, envKeys.JWT_SECRET);
};
