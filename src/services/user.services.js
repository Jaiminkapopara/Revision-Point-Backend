import { userDao } from "../dao/user.dao.js";

const getUserById = async (req) => {
    const { userId } = req.params;

    if (!userId) {
        throw new Error("please provide a user id");
    }

    const [user] = await userDao.getUserById(userId);
    return {
        "user_id": user.user_id,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "user_name": user.user_name,
        "email": user.email,
        "user_type": user.user_type,
        "status": user.status,
        "whatsapp_number": user.whatsapp_number
    };
}

export const userServices = {
    getUserById
}