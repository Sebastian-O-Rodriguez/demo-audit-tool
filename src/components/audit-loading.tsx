import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function AuditLoading() {
  return (
    <div className="space-y-12">
      {/* Summary bar */}
      <div className="rounded-lg border bg-muted/30 p-6 text-center">
        <Skeleton className="mx-auto h-4 w-32" />
        <Skeleton className="mx-auto mt-2 h-6 w-64" />
      </div>

      {/* 4 sections */}
      {["Biggest Gaps", "Quick Wins", "Projected Impact", "Suggested System"].map(
        (title, s) => (
          <div key={s} className="space-y-5">
            <div>
              <Skeleton className="h-3 w-8" />
              <Skeleton className="mt-2 h-8 w-48" />
              <Skeleton className="mt-1 h-4 w-72" />
            </div>
            {s < 3 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((card) => (
                  <Card key={card}>
                    <CardHeader>
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-3 w-1/3" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="mt-2 h-4 w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-2/3" />
                  <Skeleton className="mt-2 h-4 w-full" />
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-4 w-3/4" />
                      ))}
                    </div>
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        ),
      )}

      <p className="text-center text-sm text-muted-foreground">
        Analyzing your business — this usually takes 5-10 seconds
      </p>
    </div>
  );
}
