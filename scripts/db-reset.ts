import fs from 'node:fs';
import path from 'node:path';

const dbPath = process.env.DATABASE_URL ?? './local.db';

function main() {
  const absolutePath = path.resolve(process.cwd(), dbPath);

  if (fs.existsSync(absolutePath)) {
    fs.rmSync(absolutePath, { force: true });
    console.log(`Removed database at ${dbPath}`);
  } else {
    console.log(`No database file found at ${dbPath}`);
  }
}

main();
