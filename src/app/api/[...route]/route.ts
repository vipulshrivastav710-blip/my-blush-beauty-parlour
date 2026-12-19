import { getWorkerEnv } from "@/lib/cloudflare/env";
import { handleWorkerApiRequest } from "@/lib/cloudflare/apiRouter";

async function dispatch(request: Request): Promise<Response> {
  const env = await getWorkerEnv();
  return handleWorkerApiRequest(request, env);
}

export const GET = dispatch;
export const POST = dispatch;
export const PUT = dispatch;
export const PATCH = dispatch;
export const DELETE = dispatch;
export const OPTIONS = dispatch;
