
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

console.log("JEST SETUP FILE LOADED");
console.log(
  "Test DB URI exists:",
  Boolean(process.env.MONGODB_TEST_URI)
);

beforeAll(async () => {
  console.log("Connecting to test database...");

  await mongoose.connect(process.env.MONGODB_TEST_URI, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log("Test database connected");
  console.log("Connection state:", mongoose.connection.readyState);
});

afterAll(async () => {
  await mongoose.disconnect();
  console.log("Test database disconnected");
});
