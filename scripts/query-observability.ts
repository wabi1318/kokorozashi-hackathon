type QueryMode = "logs" | "metrics" | "traces" | "journey";

const mode = process.argv[2] as QueryMode | undefined;

const endpoints = {
  loki: process.env.LOKI_BASE_URL ?? "http://127.0.0.1:3100",
  prometheus: process.env.PROMETHEUS_BASE_URL ?? "http://127.0.0.1:9090",
  tempo: process.env.TEMPO_BASE_URL ?? "http://127.0.0.1:3200"
} as const;

const printUsage = (): never => {
  console.error("Usage: npm run query:observability -- logs|metrics|traces|journey");
  process.exit(1);
};

const fetchText = async (url: string): Promise<string> => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`${url} returned ${response.status}`);
  }

  return response.text();
};

const run = async () => {
  if (!mode) {
    printUsage();
  }

  if (mode === "logs") {
    const query = encodeURIComponent('{service_name="deskloop-agent"}');
    const url = `${endpoints.loki}/loki/api/v1/query?query=${query}`;
    process.stdout.write(await fetchText(url));
    return;
  }

  if (mode === "metrics") {
    const query = encodeURIComponent("up");
    const url = `${endpoints.prometheus}/api/v1/query?query=${query}`;
    process.stdout.write(await fetchText(url));
    return;
  }

  if (mode === "traces") {
    const url = `${endpoints.tempo}/api/search`;
    process.stdout.write(await fetchText(url));
    return;
  }

  if (mode === "journey") {
    const query = encodeURIComponent('{name=~"dashboard.load|privacy.open"}');
    const url = `${endpoints.tempo}/api/search?tags=${query}`;
    process.stdout.write(await fetchText(url));
    return;
  }

  printUsage();
};

run().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Observability query failed: ${message}`);
  process.exit(1);
});
