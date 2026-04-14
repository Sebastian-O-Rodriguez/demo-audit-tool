"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import type { AuditInput, AuditOutput } from "@/lib/types";
import { generateAuditAction } from "@/actions/generate-audit";
import { presets } from "@/lib/mock";

interface AuditFormProps {
  onResult: (result: AuditOutput) => void;
  onError: (error: string) => void;
  onLoading: (loading: boolean) => void;
}

const MAX_LENGTH = 2000;
const MIN_LENGTH = 20;

export function AuditForm({ onResult, onError, onLoading }: AuditFormProps) {
  const [input, setInput] = useState<AuditInput>({
    businessDescription: "",
    websiteUrl: "",
    businessType: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handlePreset(index: number) {
    const preset = presets[index];
    setInput({
      businessDescription: preset.input.businessDescription,
      websiteUrl: preset.input.websiteUrl ?? "",
      businessType: preset.input.businessType ?? "",
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const trimmed = input.businessDescription.trim();
    if (trimmed.length < MIN_LENGTH) {
      onError(
        `Tell us a bit more — we need at least ${MIN_LENGTH} characters to give you a useful audit.`,
      );
      return;
    }

    setIsSubmitting(true);
    onLoading(true);
    onError("");

    const response = await generateAuditAction(input);

    if (response.success) {
      onResult(response.data);
    } else {
      onError(response.error);
    }

    setIsSubmitting(false);
    onLoading(false);
  }

  const charCount = input.businessDescription.length;
  const isOverLimit = charCount > MAX_LENGTH;
  const isUnderLimit = charCount > 0 && charCount < MIN_LENGTH;

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">Try an example:</span>
        {presets.map((preset, i) => (
          <button
            key={i}
            type="button"
            onClick={() => handlePreset(i)}
            disabled={isSubmitting}
            className="rounded-full border px-3 py-1 text-sm transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="businessDescription">
                What does your business do?
              </Label>
              <Textarea
                id="businessDescription"
                placeholder="Tell us about your business — what you sell, how you get customers, how many people on your team, what tools you use, and where things feel slow or manual. The more specific, the sharper your audit."
                value={input.businessDescription}
                onChange={(e) =>
                  setInput({ ...input, businessDescription: e.target.value })
                }
                rows={5}
                className="resize-none"
                disabled={isSubmitting}
              />
              <div className="flex justify-between text-xs">
                <p
                  className={
                    isUnderLimit
                      ? "text-destructive"
                      : "text-muted-foreground"
                  }
                >
                  {isUnderLimit
                    ? `${MIN_LENGTH - charCount} more characters needed`
                    : "More detail = more specific audit"}
                </p>
                <p
                  className={
                    isOverLimit ? "text-destructive" : "text-muted-foreground"
                  }
                >
                  {charCount}/{MAX_LENGTH}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="websiteUrl">Website (optional)</Label>
                <Input
                  id="websiteUrl"
                  type="text"
                  placeholder="yourcompany.com"
                  value={input.websiteUrl}
                  onChange={(e) =>
                    setInput({ ...input, websiteUrl: e.target.value })
                  }
                  disabled={isSubmitting}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="businessType">Industry (optional)</Label>
                <Input
                  id="businessType"
                  placeholder="e.g., B2B SaaS, E-commerce, Agency"
                  value={input.businessType}
                  onChange={(e) =>
                    setInput({ ...input, businessType: e.target.value })
                  }
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full text-base"
              disabled={isSubmitting || isOverLimit}
            >
              {isSubmitting
                ? "Analyzing your business..."
                : "Run My Audit"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
