import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ResourceViewer from "@/components/ResourceViewer";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    resourceId: string;
  }>;
};

export default async function FreeResourceViewerPage({
  params,
}: PageProps) {
  const { resourceId } = await params;

  if (!resourceId?.trim()) {
    notFound();
  }

  const resource = await prisma.resource.findFirst({
    where: {
      id: resourceId,
      active: true,
      accessLevel: "PUBLIC",
    },
    select: {
      id: true,
      title: true,
      description: true,
      type: true,
      url: true,
      driveFileId: true,
      driveFolderId: true,
      fileName: true,
      fileSize: true,
      mimeType: true,
      thumbnailUrl: true,
      course: {
        select: {
          id: true,
          name: true,
        },
      },
      chapter: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  });

  if (!resource) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <ResourceViewer
        resource={{
          ...resource,
          chapter: resource.chapter
            ? {
                id: resource.chapter.id,
                name: resource.chapter.title,
              }
            : undefined,
        }}
      />
    </main>
  );
}