import { HTTPStatusCode } from "../constant/httpsStatusCode.js"
import { authServices } from "../services/auth.services.js"
import { httpResponse } from "../utils/httpResponse.util.js"
import envKeys from "../config/env.config.js"
import { environment } from "../constant/environments.js"

// In production the web app and API live on different sites over HTTPS, which
// needs SameSite=None + Secure for the cookie to be sent cross-site.
// In local dev everything is http://localhost (same-site, no HTTPS), where the
// browser DROPS Secure/None cookies — so use Lax + non-secure there. Without
// this, the auth cookie is never stored locally and the first request after
// login fails with "No token provided", logging the user straight back out.
const isProduction =
    envKeys.ENV === environment.PRODUCTION || process.env.NODE_ENV === environment.PRODUCTION;

const THIRTY_DAYS_MS = 1000 * 60 * 60 * 24 * 30;

const authCookieOptions = {
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
};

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
        ...authCookieOptions,
        httpOnly: true,
        maxAge: THIRTY_DAYS_MS, // 30 days
    });

    res.cookie('user', JSON.stringify(user), {
        ...authCookieOptions, // not httpOnly so the frontend can read the user cookie
        maxAge: THIRTY_DAYS_MS, // 30 days
    });

    // Also return the token in the body. The web app and API are on different
    // sites in production (revisionpoint.com vs onrender.com), so the cookie is
    // a third-party cookie that browsers block. The frontend stores this token
    // and sends it as an Authorization: Bearer header, which is not subject to
    // cookie policies and works in every browser.
    httpResponse(req, res, HTTPStatusCode.Ok, "Sign in successful.", { ...user, token })
}

const userSignOut = async (req, res) => {
    // Clearing options must match how the cookies were set, or the browser
    // won't remove them.
    res.cookie('token', "", {
        ...authCookieOptions,
        httpOnly: true,
        expires: new Date(0),
    });

    res.cookie('user', "", {
        ...authCookieOptions,
        expires: new Date(0),
    });
    httpResponse(req, res, HTTPStatusCode.Ok, "Sign out successful.")
}

export const authControllers = {
    userSignUp,
    userSignIn,
    userSignOut
}