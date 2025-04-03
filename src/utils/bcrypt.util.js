import bcrypt from "bcrypt";
import envKeys from "../config/env.config.js";
import logger from "../utils/logger.util.js";

/**
 * Hashes a password securely using bcrypt.
 * @param {string} password - The plain text password.
 * @returns {Promise<string>} - The hashed password.
 */
export const hashPassword = async (password) => {
  if (!password) {
    logger.error("Password is required for hashing");
    throw new Error("Password is required for hashing");
  }

  if (!envKeys.HASH_SALT) {
    logger.error("HASH_SALT is not defined");
    throw new Error("HASH_SALT is not defined");
  }

  try {
    const saltRounds = envKeys.HASH_SALT;
    const salt = await bcrypt.genSalt(Number(saltRounds));
    const hashedPassword = bcrypt.hash(password, salt);
    return hashedPassword;
  } catch (error) {
    logger.error("Error occurred while hashing password:", error);
    throw error;
  }
};

/**
 * Compares a plain text password with a hashed password.
 * @param {string} password - The plain text password.
 * @param {string} hashedPassword - The stored hashed password.
 * @returns {Promise<boolean>} - True if passwords match, false otherwise.
 */
export const comparePassword = async (password, hashedPassword) => {
  if (!password || !hashedPassword) {
    throw new Error("Password and hashed password are required for comparison");
  }

  try {
    const isMatch = await bcrypt.compare(password, hashedPassword);
    return isMatch;
  } catch (error) {
    logger.error("Error occurred while comparing passwords:", error);
    throw error;
  }
};
