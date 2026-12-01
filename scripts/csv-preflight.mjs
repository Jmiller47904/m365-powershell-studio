import fs from 'node:fs';
import { planUserCreation, summarizeUserCreation } from '../lib/csv-preflight.mjs';
try {
  const [file, option, ...extra] = process.argv.slice(2);
  if (!file || extra.length || (option !== undefined && option !== '--summary')) throw new Error('Usage: node scripts/csv-preflight.mjs users.csv [--summary]');
  if (fs.statSync(file).size > 1_000_000) throw new Error('CSV exceeds 1 MB.');
  const plan = (option === '--summary' ? summarizeUserCreation : planUserCreation)(fs.readFileSync(file, 'utf8'));
  console.log(JSON.stringify(plan, null, 2));
  if (!plan.canProceedToReview) process.exitCode = 2;
} catch (error) {
  console.error(error.code ? 'Unable to read CSV file.' : error.message);
  process.exitCode = 1;
}
