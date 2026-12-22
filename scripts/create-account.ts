import fs from 'node:fs';
import { createUser, markAccountsInitialized, type CreateUserParams } from '../server/userStore.ts';

async function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', () => resolve(data));
    process.stdin.on('error', reject);
  });
}

async function main() {
  const skipIfExists = process.argv.includes('--once');
  const fileFlagIdx = process.argv.indexOf('--file');
  const raw =
    fileFlagIdx >= 0 && process.argv[fileFlagIdx + 1]
      ? fs.readFileSync(process.argv[fileFlagIdx + 1], 'utf8')
      : await readStdin();

  if (!raw.trim()) {
    console.error('No account payload provided. Pipe a JSON array of accounts via stdin.');
    process.exit(1);
  }

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    console.error('Payload must be a JSON array of account objects.');
    process.exit(1);
  }

  const summary: Array<{ id: string; username: string; role: string; status: string }> = [];
  let hasErrors = false;

  for (const item of parsed as CreateUserParams[]) {
    const res = await createUser(item, { skipIfExists });
    if (res.ok) {
      summary.push({
        id: res.user.id,
        username: res.user.username,
        role: res.user.role,
        status: res.skipped ? 'already_exists' : 'created',
      });
    } else {
      hasErrors = true;
      summary.push({
        id: '-',
        username: item.username,
        role: item.role,
        status: `error: ${res.error}`,
      });
    }
  }

  if (!hasErrors) {
    markAccountsInitialized();
  }

  console.log(JSON.stringify(summary, null, 2));
  if (hasErrors) process.exit(1);
}

main().catch((err) => {
  console.error('Account provisioning failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
