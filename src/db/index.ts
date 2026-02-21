import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

const queryClient = postgres(process.env.DATABASE_URL!);

const client = globalThis.queryClient || postgres(process.env.DATABASE_URL!);
if (process.env.NODE_ENV !== "production") globalThis.queryClient = client;

export const db = drizzle(queryClient, { schema });
