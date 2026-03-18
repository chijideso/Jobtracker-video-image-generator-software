import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { Job } from "@/lib/models/Job";
import KanbanBoard from "@/app/dashboard/Component/Kanbarndashboard";
import AddJobModal from "@/app/dashboard/Component/AddJobs";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) redirect("/");

  await connectToDatabase();

  const rawJobs = await Job.find({ userId: session.user.id }).lean();

  const jobs = rawJobs.map((job: any) => ({
    id: job._id.toString(),
    title: job.title,
    company: job.company,
    salary: job.salary,
    status: job.status,
    description: job.description || null,
    logo: job.logo ? { url: job.logo.url, publicId: job.logo.publicId } : null,
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Job Board</h1>
        <AddJobModal />
      </div>
      <KanbanBoard initialJobs={jobs} />
    </div>
  );
}
