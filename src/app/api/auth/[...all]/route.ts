import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

const disabled = () => Response.json({ error: "accounts disabled" }, { status: 404 });
const handlers = auth ? toNextJsHandler(auth) : { GET: disabled, POST: disabled };

export const { GET, POST } = handlers;
