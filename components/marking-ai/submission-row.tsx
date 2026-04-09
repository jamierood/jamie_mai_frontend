"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Icons } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TableCell, TableRow } from "@/components/ui/table";
import type { MockSubmission } from "@/mock/types";

interface SubmissionRowProps {
  submission: MockSubmission;
}

function SubmissionRow({ submission }: SubmissionRowProps) {
  const router = useRouter();
  const { id, student, assessment, created, mark, progress, status } =
    submission;

  const formattedDate = new Date(created).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const statusConfig = {
    complete: { variant: "success" as const, label: "Complete" },
    processing: { variant: "warning" as const, label: "Processing" },
    failed: { variant: "danger" as const, label: "Failed" },
  };

  const { variant, label } = statusConfig[status];

  return (
    <TableRow
      className="cursor-pointer transition-colors hover:bg-muted/50"
      onClick={() => {
        if (status === "complete") {
          router.push(`/mark-details/${id}`);
        }
      }}
    >
      <TableCell className="font-medium text-foreground">{student}</TableCell>
      <TableCell className="text-muted-foreground">{assessment}</TableCell>
      <TableCell className="text-muted-foreground">{formattedDate}</TableCell>
      <TableCell>
        {mark ? (
          <span className="font-medium tabular-nums text-foreground">
            {mark}
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">{progress}</TableCell>
      <TableCell>
        <Chip variant={variant}>{label}</Chip>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          {status === "complete" && (
            <Button
              size="sm"
              variant="default"
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/mark-details/${id}`);
              }}
            >
              Review
            </Button>
          )}
          {status === "failed" && (
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => e.stopPropagation()}
            >
              <Icons.refresh className="mr-1.5 size-3" />
              Retry
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger
              className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={(e) => e.stopPropagation()}
            >
              <Icons.moreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/mark-details/${id}`);
                }}
              >
                <Icons.view className="mr-2 size-4" />
                View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                <Icons.share className="mr-2 size-4" />
                Share
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                <Icons.download className="mr-2 size-4" />
                Download
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableCell>
    </TableRow>
  );
}

export { SubmissionRow };
