// Home page "questions of the day" rotation.
export const DAILY_QUESTIONS = {
    // How many questions the home page shows each day.
    COUNT: 5,
    // Rows pulled before the diversity pick runs. Keeps the per-day shuffle
    // cheap while still leaving enough choice to spread the picks across
    // different subjects and topics.
    POOL_SIZE: 200,
    // The day flips at midnight in this zone instead of the server's zone, so
    // the rotation lines up with the audience's day.
    TIMEZONE: "Asia/Kolkata",
};
