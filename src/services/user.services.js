import { userDao } from "../dao/user.dao.js";

const getUserById = async (req) => {
    const { userId } = req.params;

    if (!userId) {
        throw new Error("please provide a user id");
    }

    const user = await userDao.getUserById(userId);
    return user;
}

export const userServices = {
    getUserById
}