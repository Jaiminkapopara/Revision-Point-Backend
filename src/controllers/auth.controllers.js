import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { authServices } from "../services/auth.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"

const userSignUp = async (req, res) => {
    const result = await authServices.signUpService(req)
    httpResponse(req, res, HTTPStatusCode.Ok, "sign up successful.", result)
}

const userSignIn = async (req, res) => {
    const { token, userData } = await authServices.signInService(req)

    const user = {
        user_id: userData.user_id,
        first_name: userData.first_name,
        last_name: userData.last_name,
        user_name: userData.user_name,
        email: userData.email,
        user_type: userData.user_type,
        status: userData.status,
        whatsapp_number: userData.whatsapp_number,
        coins: userData.coins
    }

    res.cookie('token', token, {
        httpOnly: true,
        secure: true,
        sameSite: 'None',
        maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
    });

    res.cookie('user', JSON.stringify(user), {
        secure: true,
        sameSite: "None",
        maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
    });

    // res.cookie('token', token, {
    //     httpOnly: true,
    //     secure: true,
    //     // sameSite: "strict", // CSRF protection
    //     sameSite: "none", 
    //     maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
    //     // domain: '.revision-point.vercel.app', // send cookie to specific domain
    //     // path: "/", // Available across entire app
    // });

    // res.cookie('user', JSON.stringify(user), {
    //     // httpOnly: true, (not httpOnly so frontend can read)
    //     secure: true,
    //     // sameSite: "strict", // CSRF protection
    //     sameSite: "none", 
    //     maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
    //     // domain: '.revision-point.vercel.app', // send cookie to specific domain
    //     // path: "/", // Available across entire app
    // });

    httpResponse(req, res, HTTPStatusCode.Ok, "Sign in successful.", user)
}

const userSignOut = async (req, res) => {
    res.cookie('token', "", {
        httpOnly: true,
        secure: true,
        sameSite: 'None',
        expires: new Date(0),
    });

    res.cookie('user', "", {
        secure: true,
        sameSite: "None",
        expires: new Date(0),
    });
    httpResponse(req, res, HTTPStatusCode.Ok, "Sign out successful.")
}

export const authControllers = {
    userSignUp,
    userSignIn,
    userSignOut
}