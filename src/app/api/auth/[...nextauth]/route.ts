// Auth.js handles sign-in, the OAuth callback from GitHub and sign-out here.
import { handlers } from "@/lib/auth";

export const { GET, POST } = handlers;
