import { randomBytes } from "node:crypto";
import { writeFile } from "node:fs/promises";

const variableNames = ["POSTGRES_PASSWORD", "JWT_SECRET", "COOKIE_SECRET"];
const data = variableNames.map((name) => `${name}=${randomBytes(32).toString("hex")}`).join("\n");
try {
  await writeFile(new URL("../.env", import.meta.url), `${data}\n`, { flag: "wx", mode: 0o600 });
  console.log("Created poc/.env.");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log("poc/.env already exists.");
}
