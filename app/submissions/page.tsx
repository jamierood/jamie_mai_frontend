"use client";

import { useState, useMemo } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { UploadModal } from "@/components/marking-ai/upload-modal";
import { AssistantModal } from "@/components/marking-ai/assistant-modal";
import { SubmissionRow } from "@/components/marking-ai/submission-row";
import { Pagination } from "@/components/ui/pagination";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  mockSubmissions,
  mockAssessments,
  assistantPrompts,
} from "@/mock/data";
import type { SubmissionStatus } from "@/mock/types";

const PAGE_SIZE = 10;

type TabValue = "all" | SubmissionStatus;

export default function SubmissionsPage() {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabValue>("all");
  const [assessmentFilter, setAssessmentFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    let result = mockSubmissions;

    if (activeTab !== "all") {
      result = result.filter((s) => s.status === activeTab);
    }

    if (assessmentFilter !== "all") {
      result = result.filter((s) => s.assessmentId === assessmentFilter);
    }

    return result;
  }, [activeTab, assessmentFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleTabChange = (value: TabValue) => {
    setActiveTab(value);
    setCurrentPage(1);
  };

  const tabCounts = useMemo(() => {
    const base =
      assessmentFilter === "all"
        ? mockSubmissions
        : mockSubmissions.filter((s) => s.assessmentId === assessmentFilter);
    return {
      all: base.length,
      complete: base.filter((s) => s.status === "complete").length,
      processing: base.filter((s) => s.status === "processing").length,
      failed: base.filter((s) => s.status === "failed").length,
    };
  }, [assessmentFilter]);

  return (
    <AppShell
      title="Submissions"
      onStartMarking={() => setUploadOpen(true)}
      onAssistantOpen={() => setAssistantOpen(true)}
    >
      <div className="space-y-4">
        {/* Filters row */}
        <div className="flex items-center justify-between">
          <Tabs
            value={activeTab}
            onValueChange={(v) => handleTabChange(v as TabValue)}
          >
            <TabsList variant="line">
              <TabsTrigger value="all">
                All ({tabCounts.all})
              </TabsTrigger>
              <TabsTrigger value="processing">
                Processing ({tabCounts.processing})
              </TabsTrigger>
              <TabsTrigger value="complete">
                Complete ({tabCounts.complete})
              </TabsTrigger>
              <TabsTrigger value="failed">
                Failed ({tabCounts.failed})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Select
            value={assessmentFilter}
            onValueChange={(v) => {
              setAssessmentFilter(v ?? "all");
              setCurrentPage(1);
            }}
          >
            <SelectTrigger size="sm">
              <SelectValue placeholder="All assessments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All assessments</SelectItem>
              {mockAssessments.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Assessment</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Mark</TableHead>
                <TableHead>Progress</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[140px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map((submission) => (
                <SubmissionRow
                  key={submission.id}
                  submission={submission}
                />
              ))}
              {paginated.length === 0 && (
                <TableRow>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-sm text-muted-foreground"
                  >
                    No submissions found
                  </td>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="flex justify-center">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </div>

      <UploadModal open={uploadOpen} onOpenChange={setUploadOpen} />
      <AssistantModal
        open={assistantOpen}
        onOpenChange={setAssistantOpen}
        prompts={assistantPrompts.submissions}
      />
    </AppShell>
  );
}
