// packages/db/src/index.ts
import dotenv from "dotenv";
import path from "path";

dotenv.config();
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import { PrismaClient } from "./generated/prisma/index.js";

export const prismaClient = new PrismaClient();

