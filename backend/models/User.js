import createModel from "./BaseModel.js";

const User = createModel({
  table: "users",
  fields: {
    name: "name",
    username: "username",
    email: "email",
    password: "password",
    profilePic: "profile_pic",
    isVerified: "is_verified",
    verificationCode: "verification_code",
    verificationCodeExpires: "verification_code_expires",
    resetPasswordToken: "reset_password_token",
    resetPasswordExpires: "reset_password_expires",
  },
  defaults: {
    profilePic: "",
    isVerified: false,
  },
});

export default User;