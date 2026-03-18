import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import { Job } from "@/lib/models/Job";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";

const PAGE_SIZE = 6;

const STATUS_COLORS: Record<string, string> = {
  Applied: "bg-blue-100 text-blue-700",
  Interviewing: "bg-yellow-100 text-yellow-700",
  Offer: "bg-green-100 text-green-700",
  Rejected: "bg-red-100 text-red-700",
};

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function JobsPage({ searchParams }: PageProps) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/");

  await connectToDatabase();

  const params = await searchParams;
  const currentPage = Math.max(1, parseInt(params.page ?? "1", 10));

  const totalJobs = await Job.countDocuments({ userId: session.user.id });
  const totalPages = Math.ceil(totalJobs / PAGE_SIZE);

  const rawJobs = await Job.find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .skip((currentPage - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .lean();

  const jobs = rawJobs.map((job: any) => ({
    id: job._id.toString(),
    title: job.title,
    company: job.company,
    salary: job.salary ?? null,
    status: job.status,
    description: job.description ?? null,
    logo: job.logo?.url ?? null,
  }));

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">All Jobs</h1>
        <span className="text-sm text-muted-foreground">
          {totalJobs} job{totalJobs !== 1 ? "s" : ""} total
        </span>
      </div>

      {jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
          <p className="text-lg">No jobs found.</p>
          <p className="text-sm">Add your first job from the dashboard.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => (
              <Card key={job.id} className="flex flex-col overflow-hidden pt-0">
                {/* Logo / Cover — fixed height so all images are uniform */}
                <div className="h-44 w-full shrink-0 overflow-hidden bg-muted">
                  {job.logo ? (
                    <img
                      src={job.logo}
                      alt={`${job.company} logo`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted to-muted-foreground/10 text-5xl font-bold text-muted-foreground/30">
                      {job.company.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                <CardHeader className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base leading-tight">{job.title}</CardTitle>
                    <Badge
                      className={`shrink-0 text-xs ${STATUS_COLORS[job.status] ?? ""}`}
                      variant="secondary"
                    >
                      {job.status}
                    </Badge>
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">{job.company}</p>
                  {job.salary && (
                    <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                      {job.salary}
                    </p>
                  )}
                  {job.description && (
                    <CardDescription className="line-clamp-2 mt-1">
                      {job.description}
                    </CardDescription>
                  )}
                </CardHeader>

                <CardFooter>
                  <Button className="w-full bg-brand text-white hover:bg-brand/90" size="sm">
                    View Details
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href={currentPage > 1 ? `?page=${currentPage - 1}` : undefined}
                    aria-disabled={currentPage <= 1}
                    className={currentPage <= 1 ? "pointer-events-none opacity-50" : ""}
                  />
                </PaginationItem>

                {pageNumbers.map((page) => {
                  const isNearCurrent =
                    page === 1 ||
                    page === totalPages ||
                    Math.abs(page - currentPage) <= 1;

                  if (!isNearCurrent) {
                    if (page === 2 || page === totalPages - 1) {
                      return (
                        <PaginationItem key={`ellipsis-${page}`}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      );
                    }
                    return null;
                  }

                  return (
                    <PaginationItem key={page}>
                      <PaginationLink
                        href={`?page=${page}`}
                        isActive={page === currentPage}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}

                <PaginationItem>
                  <PaginationNext
                    href={currentPage < totalPages ? `?page=${currentPage + 1}` : undefined}
                    aria-disabled={currentPage >= totalPages}
                    className={currentPage >= totalPages ? "pointer-events-none opacity-50" : ""}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
}
