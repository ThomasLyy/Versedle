import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";

/** Côté navigateur : même origine que le site, routes /api/auth/*. */
export const authClient = createAuthClient({ plugins: [usernameClient()] });
