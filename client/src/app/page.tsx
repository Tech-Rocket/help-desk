import { HealthStatus } from "@/components/health-status";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-3xl font-semibold">
        Help Desk, I&apos;m learning how to use Claude AI
      </h1>
      <HealthStatus />
    </main>
  );
}
