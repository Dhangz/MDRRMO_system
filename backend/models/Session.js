import createModel from "./BaseModel.js";

const Session = createModel({
  table: "sessions",
  fields: {
    user: "user_id",
    token: "token",
    userAgent: "user_agent",
    expiresAt: "expires_at",
  },
});

export default Session;
