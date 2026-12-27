const baseUrl = process.env.SMOKE_TEST_URL ?? 'http://127.0.0.1:3000';
const protectedEndpoints = [
  '/api/transactions',
  '/api/transfers',
  '/api/recurring',
  '/api/reports?months=6',
  '/api/workouts/guided-routines',
  '/api/nutrition/recipes',
  '/api/billing',
];

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(baseUrl, { signal: AbortSignal.timeout(1500) });
      if (response.ok) return;
    } catch {
      // Next.js may still be starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('Next.js no respondió en ' + baseUrl + '.');
}

await waitForServer();

const failures = [];
for (const endpoint of protectedEndpoints) {
  try {
    const response = await fetch(new URL(endpoint, baseUrl), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      redirect: 'manual',
      signal: AbortSignal.timeout(10000),
    });
    if (response.status !== 401) {
      const body = (await response.text()).slice(0, 240);
      failures.push(endpoint + ' devolvió HTTP ' + response.status + ' en vez de 401. ' + body);
    } else {
      process.stdout.write('PASS ' + endpoint + ' → 401 sin sesión\n');
    }
  } catch (error) {
    failures.push(endpoint + ' falló: ' + (error instanceof Error ? error.message : String(error)));
  }
}

if (failures.length > 0) {
  for (const failure of failures) process.stderr.write('FAIL ' + failure + '\n');
  process.exitCode = 1;
} else {
  process.stdout.write('PASS: todas las APIs protegidas rechazaron solicitudes sin sesión.\n');
}
