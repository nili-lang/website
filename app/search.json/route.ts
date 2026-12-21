import { searchEntries } from "@/lib/docs";

export const dynamic = "force-static";
export const revalidate = 3600;

export const GET = async () => Response.json(await searchEntries());
