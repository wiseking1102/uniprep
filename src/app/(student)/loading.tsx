import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" className="loader space-y-8">
      <span className="sr-only">Loading your page</span>
      <Skeleton className="h-36 w-full rounded-[24px]" />
      <Skeleton className="h-52 w-full rounded-[18px]" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-28 rounded-[18px]" />
        <Skeleton className="h-28 rounded-[18px]" />
      </div>
    </div>
  );
}
