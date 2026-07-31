import { pbkdf2Sync, randomBytes } from "node:crypto";

const password = process.argv[2];

if (!password || password.length < 10) {
  console.error("请提供至少 10 位的临时密码：pnpm auth:hash -- <密码>");
  process.exit(1);
}

const iterations = 310_000;
const salt = randomBytes(16);
const derived = pbkdf2Sync(password, salt, iterations, 32, "sha256");

console.log(
  `pbkdf2_sha256$${iterations}$${salt.toString("base64")}$${derived.toString("base64")}`,
);
