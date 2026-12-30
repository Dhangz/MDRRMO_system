import createModel from "./BaseModel.js";

const Admin = createModel({
  table: "admins",
  fields: {
    username: "username",
    email: "email",
    pin: "pin",
  },
});

export default Admin;
