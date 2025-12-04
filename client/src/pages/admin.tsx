import { useQuery } from "@tanstack/react-query";
import { Download, Users, Eye, MousePointer, CheckCircle, Share2, TrendingUp, ArrowLeft, BarChart3 } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { AnalyticsStats } from "@shared/schema";

interface WaitlistEntry {
  email: string;
  timestamp: string;
}

interface WaitlistResponse {
  success: boolean;
  count: number;
  entries: WaitlistEntry[];
}

interface AnalyticsResponse {
  success: boolean;
  stats: AnalyticsStats;
}

function StatCard({ title, value, icon: Icon, subtext }: { 
  title: string; 
  value: string | number; 
  icon: typeof Users;
  subtext?: string;
}) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
          {subtext && (
            <p className="text-xs text-muted-foreground mt-1">{subtext}</p>
          )}
        </div>
        <div className="w-12 h-12 rounded-md bg-[#c2f2fe]/20 flex items-center justify-center">
          <Icon className="w-6 h-6 text-[#0891b2]" />
        </div>
      </div>
    </Card>
  );
}

function formatDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return isoString;
  }
}

function downloadCSV(entries: WaitlistEntry[]) {
  const headers = ["Email", "Signup Date"];
  const rows = entries.map((entry) => [
    entry.email,
    formatDate(entry.timestamp),
  ]);

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `feedbacklink-waitlist-${new Date().toISOString().split("T")[0]}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function AdminPage() {
  const { data: waitlistData, isLoading: waitlistLoading } = useQuery<WaitlistResponse>({
    queryKey: ["/api/admin/waitlist"],
  });

  const { data: analyticsData, isLoading: analyticsLoading } = useQuery<AnalyticsResponse>({
    queryKey: ["/api/admin/analytics"],
  });

  const isLoading = waitlistLoading || analyticsLoading;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
          <div className="flex items-center gap-4 flex-wrap">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back-home">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-admin-title">
                Admin Dashboard
              </h1>
              <p className="text-sm text-muted-foreground">
                Waitlist signups and analytics
              </p>
            </div>
          </div>
          <Button
            onClick={() => waitlistData?.entries && downloadCSV(waitlistData.entries)}
            disabled={!waitlistData?.entries?.length}
            data-testid="button-export-csv"
          >
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="h-4 bg-muted rounded w-1/2 mb-2" />
                <div className="h-8 bg-muted rounded w-1/3" />
              </Card>
            ))}
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-8">
              <StatCard
                title="Total Signups"
                value={waitlistData?.count || 0}
                icon={Users}
              />
              <StatCard
                title="Page Views"
                value={analyticsData?.stats?.pageViews || 0}
                icon={Eye}
              />
              <StatCard
                title="Conversion Rate"
                value={`${analyticsData?.stats?.conversionRate || 0}%`}
                icon={TrendingUp}
                subtext="Signups / Page Views"
              />
              <StatCard
                title="Form Interactions"
                value={analyticsData?.stats?.formFocus || 0}
                icon={MousePointer}
                subtext="Users who focused the email input"
              />
              <StatCard
                title="Form Submissions"
                value={analyticsData?.stats?.formSubmit || 0}
                icon={CheckCircle}
              />
              <StatCard
                title="Share Clicks"
                value={analyticsData?.stats?.shareClicks || 0}
                icon={Share2}
              />
            </div>

            {analyticsData?.stats?.variantStats && Object.keys(analyticsData.stats.variantStats).length > 0 && (
              <Card className="overflow-hidden mb-8">
                <div className="p-4 border-b border-border">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-muted-foreground" />
                    <h2 className="font-semibold text-foreground" data-testid="text-ab-testing-title">
                      A/B Test Results
                    </h2>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">
                          Variant
                        </th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">
                          Views
                        </th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">
                          Conversions
                        </th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">
                          Conversion Rate
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(analyticsData.stats.variantStats).map(([variantId, stats]) => {
                        const rate = stats.views > 0 ? ((stats.conversions / stats.views) * 100).toFixed(1) : "0";
                        return (
                          <tr 
                            key={variantId}
                            className="border-t border-border"
                            data-testid={`row-variant-${variantId}`}
                          >
                            <td className="px-4 py-3 text-sm text-foreground">
                              <Badge variant="outline" className="font-mono">
                                {variantId}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-sm text-foreground">
                              {stats.views}
                            </td>
                            <td className="px-4 py-3 text-sm text-foreground">
                              {stats.conversions}
                            </td>
                            <td className="px-4 py-3 text-sm text-foreground">
                              {rate}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            <Card className="overflow-hidden">
              <div className="p-4 border-b border-border">
                <h2 className="font-semibold text-foreground" data-testid="text-signups-title">
                  Waitlist Signups ({waitlistData?.count || 0})
                </h2>
              </div>
              
              {waitlistData?.entries?.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">
                          Email
                        </th>
                        <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">
                          Signup Date
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {waitlistData.entries.map((entry, index) => (
                        <tr 
                          key={entry.email + index}
                          className="border-t border-border"
                          data-testid={`row-signup-${index}`}
                        >
                          <td className="px-4 py-3 text-sm text-foreground">
                            {entry.email}
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">
                            {formatDate(entry.timestamp)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No signups yet</p>
                  <p className="text-sm mt-1">Share your landing page to start collecting emails</p>
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
