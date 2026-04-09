"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icons } from "@/lib/icons";

interface AssistantModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prompts: string[];
}

function AssistantModal({ open, onOpenChange, prompts }: AssistantModalProps) {
  const [query, setQuery] = useState("");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icons.ai className="size-5 text-primary" />
            Marking.ai Assistant
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Hi Sarah, how can I help?
          </p>

          {/* Suggested prompts */}
          <div className="flex flex-wrap gap-2">
            {prompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => setQuery(prompt)}
                className="rounded-lg border border-border bg-muted/30 px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-muted"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="flex gap-2">
            <Input
              placeholder="Ask anything about this page..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  // Visual only — no action
                  setQuery("");
                }
              }}
            />
            <Button size="icon" variant="default" disabled={!query.trim()}>
              <Icons.arrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { AssistantModal };
