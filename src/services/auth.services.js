import { revisionCoinsDao } from "../dao/revision-coins.dao.js";
import { userDao } from "../dao/user.dao.js";
import { hashPassword, comparePassword } from "../utils/bcrypt.util.js";
import { generateToken } from "../utils/jwt.util.js"
import { v4 as uuidv4 } from 'uuid';

const signUpService = async (req) => {

    const { first_name, last_name, user_name, email, password, user_type, whatsapp_number, age_group } = req.body;

    if (!first_name || !last_name || !user_name || !email || !password || !age_group) {
        throw new Error('firstName, lastName, username, email, age group and password are required');
    }

    // Check if user already exists with same mail
    const existingUser = await userDao.getUserByEmail(email);

    if (existingUser?.length > 0) {
        throw new Error('User with this email already exists');
    }

    // Check if user already exists with same user_name
    const existingUserName = await userDao.getUserByUserName(user_name);

    if (existingUserName?.length > 0) {
        throw new Error('User with this username already exists');
    }

    // Hash the password
    const hashedPassword = await hashPassword(password);

    if (!hashedPassword) {
        throw new Error('Failed to hash password');
    }

    const userId = uuidv4();
    const updatedUser = {
        userId,
        first_name,
        last_name,
        user_name,
        email,
        password: hashedPassword,
        user_type,
        whatsapp_number,
        age_group,
        is_active: true,
    }
    const userResult = await userDao.createUser(updatedUser);

    const userCoins = await revisionCoinsDao.createCoin(userId, 0);
    return userResult;

}

const signInService = async (req) => {

    const { email, password } = req.body;

    const userData = { email, password }

    if (!email || !password) {
        throw new Error(`email and password is required to login.`)
    }

    const userResult = await userDao.getUser(userData);
    const userCoins = await revisionCoinsDao.getCoinByUserId(userResult.user_id);

    const isPasswordMatch = await comparePassword(password, userResult.password_hash)

    if (!isPasswordMatch) {
        throw new Error("entered password is not correct.")
    }

    const jwtToken = generateToken(userResult)

    return { token: jwtToken, userData: { ...userResult, coins: userCoins[0].coins } };
}

export const authServices = {
    signUpService,
    signInService
}