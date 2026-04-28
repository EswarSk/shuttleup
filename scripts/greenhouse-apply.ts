import process from 'node:process';
if (!process.argv.includes('--platform')) {
  process.argv.push('--platform', 'greenhouse');
}

await import('../plugins/job-applier/scripts/apply');
