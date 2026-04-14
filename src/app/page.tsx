"use client";

import { useState, useRef } from "react";
import { AuditForm } from "@/components/audit-form";
import { AuditResults } from "@/components/audit-results";
import { AuditLoading } from "@/components/audit-loading";
import type { AuditOutput } from "@/lib/types";

export default function Home() {
  const [result, setResult] = useState<AuditOutput | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  function handleResult(data: AuditOutput) {
    setResult(data);
    setError("");
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <div className="border-b bg-muted/30 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Find the gaps costing
            <br className="hidden sm:block" />
            {" "}your business money
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-muted-foreground sm:mt-5 sm:text-lg">
            Describe what you do. Get a structured audit in seconds — blind
            spots, quick fixes, projected impact, and a system to tie it
            together.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <AuditForm
          onResult={handleResult}
          onError={setError}
          onLoading={setLoading}
        />
      </div>

      {/* Error */}
      {error && (
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-center text-sm text-destructive">
            {error}
          </div>
        </div>
      )}

      {/* Loading / Results */}
      <div
        ref={resultsRef}
        className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8"
      >
        {loading && <AuditLoading />}
        {!loading && result && <AuditResults data={result} />}
      </div>

      {/* Footer */}
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        Built by Guava AI
      </footer>
    </main>
  );
}
