import { readFileSync } from "fs";
import path from "path";

describe("automatic booking expiry removal", () => {
  it("does not invoke the expiration RPC from the cron route", () => {
    const routeSource = readFileSync(
      path.join(process.cwd(), "src/app/api/cron/expire-bookings/route.ts"),
      "utf8"
    );

    expect(routeSource).not.toContain("createServiceClient");
    expect(routeSource).not.toContain("supabase.rpc");
    expect(routeSource).not.toContain("expire_overdue_bookings");
    expect(routeSource).toContain("Automatic booking expiration is disabled");
  });

  it("does not register a Vercel cron for automatic booking expiry", () => {
    const vercelConfig = readFileSync(path.join(process.cwd(), "vercel.json"), "utf8");

    expect(vercelConfig).not.toContain("expire-bookings");
    expect(vercelConfig).not.toContain("crons");
  });
});