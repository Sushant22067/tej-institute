import { notFound } from "next/navigation";
import ResourceViewer from "@/components/resources/ResourceViewer";

type PageProps = {
  params: Promise<{
    resourceId: string;
  }>;
};

async function getResource(resourceId: string) {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";

  try {
    const response = await fetch(
      `${baseUrl}/api/free-resources/library/${resourceId}`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();

    if (!data.success || !data.resource) {
      return null;
    }

    return data.resource;
  } catch (error) {
    console.error(
      "Free resource viewer error:",
      error
    );

    return null;
  }
}

export default async function FreeResourceViewerPage({
  params,
}: PageProps) {
  const { resourceId } = await params;

  const resource = await getResource(resourceId);

  if (!resource) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <ResourceViewer resource={resource} />
    </main>
  );
}