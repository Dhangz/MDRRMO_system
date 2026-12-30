import jwt from "jsonwebtoken";

// Create a signed login token that identifies the user and their current session.
export const generateToken = (userId, sessionId) => {
  // jwt.sign() combines the data below with JWT_SECRET to create a secure token.
  return jwt.sign(
    // Store only identity-related values in the token payload.
    { id: userId, sessionId },

    // The secret comes from the environment and verifies the token later.
    process.env.JWT_SECRET,

    // The token will expire after 7 days, so the user must log in again.
    { expiresIn: "7d" }
  );
};
