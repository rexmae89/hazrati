import { dir } from "../../../lib/db";
import { readFile } from "node:fs/promises";
export async function GET(
  _: Request,
  ctx: { params: Promise<{ name: string }> },
) {
  const { name } = await ctx.params;
  if (/^[a-f0-9-]{36}\.webp$/.test(name)) {
    const data = await readFile(dir + "/images/" + name).catch(() => null);
    if (data)
      return new Response(new Uint8Array(data), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "public,max-age=31536000,immutable",
        },
      });
  }
  return new Response(null, { status: 404 });
}
