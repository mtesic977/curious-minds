import { NextResponse } from "next/server";
import { contentSources } from "@/features/content/content-sources";

export function GET() {
  return NextResponse.json({
    sources: contentSources,
    publishingPolicy: "Imported content enters draft review and is never auto-published.",
  });
}
