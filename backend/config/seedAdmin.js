import Admin from "../models/Admin.js";
import bcrypt from "bcryptjs";

export const seedAdmin = async () => {
  const exists = await Admin.findOne();
  if (exists) return;

  const username = process.env.ADMIN_USERNAME || "obrientroy";
  const email = process.env.ADMIN_EMAIL || "obrientroydangan@gmail.com";
  const pin = process.env.ADMIN_PIN || "1234";
  const hashedPin = await bcrypt.hash(pin, 10);

  await Admin.create({ username, email, pin: hashedPin });
  console.log("Default admin created.");
};
