import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

import type { Locator, Page } from '@playwright/test';

import { getReusablePage } from './session';

type QuestionBank = {
  fields: Record<string, string[]>;
};

type CandidateProfile = {
  resumeName: string;
  resumePath: string;
  firstName: string;
  lastName: string;
  preferredFirstName?: string;
  preferredFirstNameEnglish?: string;
  legalFirstNameEnglish?: string;
  legalLastNameEnglish?: string;
  email: string;
  phone?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  location: {
    city: string;
    state?: string;
    country?: string;
    display: string;
    gemDisplay?: string;
    bayAreaCommute?: boolean;
  };
  defaults: {
    workAuthorization?: boolean;
    requiresSponsorship?: boolean;
    assumeWorkAuthorizationIfSponsorshipAsked?: boolean;
  };
  answers: {
    heardAbout?: string;
    proudOf?: string;
    nextRole?: string;
    newTechnology?: string;
  };
  experienceHighlights?: string[];
};

type CliOptions = {
  profilePath: string;
  submit: boolean;
  jobUrls: string[];
  platform?: string;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const BANK_PATH = path.join(PLUGIN_ROOT, 'docs/question-bank.json');
const PROFILES_DIR = path.join(PLUGIN_ROOT, 'profiles');

function parseArgs(argv: string[]): CliOptions {
  let profilePath = '';
  let submit = false;
  let platform: string | undefined;
  const jobUrls: string[] = [];

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--profile') {
      profilePath = path.resolve(process.cwd(), argv[index + 1] ?? '');
      index += 1;
      continue;
    }

    if (arg === '--job-url') {
      jobUrls.push(argv[index + 1] ?? '');
      index += 1;
      continue;
    }

    if (arg === '--job-urls') {
      const raw = argv[index + 1] ?? '';
      jobUrls.push(...raw.split(',').map((value) => value.trim()).filter(Boolean));
      index += 1;
      continue;
    }

    if (arg === '--platform') {
      const value = argv[index + 1];
      if (!value) {
        throw new Error('Missing value for --platform');
      }
      platform = value;
      index += 1;
      continue;
    }

    if (arg === '--submit') {
      submit = true;
      continue;
    }

    throw new Error(`Unknown argument: ${arg}`);
  }

  return {
    profilePath: profilePath || resolveDefaultProfilePath(),
    submit,
    jobUrls,
    platform,
  };
}

function resolveDefaultProfilePath(): string {
  const candidates = fs
    .readdirSync(PROFILES_DIR)
    .filter((name) => name.endsWith('.profile.local.json'))
    .sort();

  if (candidates.length !== 1) {
    throw new Error('Pass --profile when there is not exactly one local profile in plugins/job-applier/profiles');
  }

  return path.join(PROFILES_DIR, candidates[0]!);
}

function loadJson<T>(filePath: string): T {
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
}

function requireVariants(bank: QuestionBank, key: string): string[] {
  const variants = bank.fields[key];
  if (!variants) {
    throw new Error(`Missing question bank entry for ${key}`);
  }
  return variants;
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

function detectPlatform(jobUrl: string, forcedPlatform?: string): 'gem' | 'greenhouse' | 'ashby' {
  if (forcedPlatform === 'gem' || forcedPlatform === 'greenhouse' || forcedPlatform === 'ashby') {
    return forcedPlatform;
  }

  if (jobUrl.includes('jobs.gem.com')) {
    return 'gem';
  }

  if (jobUrl.includes('greenhouse.io')) {
    return 'greenhouse';
  }

  if (jobUrl.includes('ashbyhq.com') || jobUrl.includes('ashby_jid=')) {
    return 'ashby';
  }

  throw new Error(`Unsupported job platform for URL: ${jobUrl}`);
}

function buildWhyInterested(profile: CandidateProfile, jobDescription: string, companyName: string): string {
  const normalizedJob = normalize(jobDescription);
  const focusAreas: string[] = [];

  if (normalizedJob.includes('agentic')) {
    focusAreas.push('agentic product experiences');
  }
  if (normalizedJob.includes('natural language')) {
    focusAreas.push('natural language interfaces');
  }
  if (normalizedJob.includes('full stack') || normalizedJob.includes('full-stack')) {
    focusAreas.push('full-stack ownership');
  }
  if (normalizedJob.includes('advertis') || normalizedJob.includes('campaign')) {
    focusAreas.push('customer-facing ad and campaign tooling');
  }
  if (normalizedJob.includes('supply chain')) {
    focusAreas.push('workflow automation with measurable operational impact');
  }

  const focus = focusAreas.length > 0 ? focusAreas.join(', ') : 'production AI systems with clear business impact';
  const roleFit = (profile.experienceHighlights ?? []).slice(0, 2).join(' ');

  return `I am interested in ${companyName} because this role combines ${focus}. My recent work has focused on shipping production-grade LLM systems with strong safeguards and full-stack execution, and that maps directly to the kind of durable, customer-facing engineering problems described here. ${roleFit}`;
}

function inferCompanyName(jobDescription: string, jobUrl: string): string {
  const normalizedJob = normalize(jobDescription);
  if (normalizedJob.includes('moloco')) {
    return 'Moloco';
  }
  if (normalizedJob.includes('backops')) {
    return 'BackOps';
  }
  if (jobUrl.includes('moloco')) {
    return 'Moloco';
  }
  if (jobUrl.includes('backops')) {
    return 'BackOps';
  }
  return 'the company';
}

function getBooleanDefault(profile: CandidateProfile, key: 'workAuthorization' | 'requiresSponsorship'): boolean {
  if (key === 'workAuthorization') {
    return profile.defaults.workAuthorization ?? profile.defaults.assumeWorkAuthorizationIfSponsorshipAsked === true;
  }

  return profile.defaults.requiresSponsorship ?? false;
}

async function getJobDescription(page: Page, platform: 'gem' | 'greenhouse' | 'ashby'): Promise<string> {
  if (platform === 'gem') {
    const main = page.locator('main');
    if ((await main.count()) === 1) {
      return (await main.innerText()).slice(0, 6000);
    }
    return '';
  }

  const main = page.locator('main');
  if ((await main.count()) === 1) {
    return (await main.innerText()).slice(0, 8000);
  }
  return '';
}

function toAshbyApplicationUrl(jobUrl: string): string {
  if (jobUrl.includes('/application')) {
    return jobUrl;
  }

  const url = new URL(jobUrl);
  if (url.hostname.includes('anrok.com')) {
    const ashbyJid = url.searchParams.get('ashby_jid');
    if (!ashbyJid) {
      throw new Error(`Could not derive Ashby application URL from ${jobUrl}`);
    }

    const direct = new URL(`https://jobs.ashbyhq.com/anrok/${ashbyJid}/application`);
    const utmSource = url.searchParams.get('utm_source');
    if (utmSource) {
      direct.searchParams.set('utm_source', utmSource);
    }
    return direct.toString();
  }

  const direct = new URL(jobUrl);
  if (!direct.pathname.endsWith('/application')) {
    direct.pathname = `${direct.pathname.replace(/\/$/, '')}/application`;
  }
  return direct.toString();
}

async function waitForReview(jobUrl: string): Promise<void> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    await rl.question(`Application filled for ${jobUrl}. Press Enter to continue: `);
  } finally {
    rl.close();
  }
}

async function confirmSubmission(jobUrl: string): Promise<boolean> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(
      `Type SUBMIT to click the final apply button for ${jobUrl}, or press Enter to skip: `
    );
    return answer.trim() === 'SUBMIT';
  } finally {
    rl.close();
  }
}

async function findFollowingControl(page: Page, variants: string[], selector: string): Promise<Locator> {
  for (const variant of variants) {
    const escaped = variant.replace(/"/g, '\\"');
    const locator = page.locator(
      `xpath=(//*[contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), "${escaped}")])[1]/following::${selector}[1]`
    );

    const count = await locator.count();
    if (count === 1) {
      return locator;
    }
  }

  throw new Error(`Unable to find control for variants: ${variants.join(', ')}`);
}

async function fillGem(page: Page, jobUrl: string, profile: CandidateProfile, bank: QuestionBank, submit: boolean) {
  await page.goto(jobUrl, { waitUntil: 'load' });
  await page.getByText('Ready to apply?', { exact: true }).waitFor();

  const jobDescription = await getJobDescription(page, 'gem');
  const companyName = inferCompanyName(jobDescription, jobUrl);
  const whyInterested = buildWhyInterested(profile, jobDescription, companyName);

  await (await findFollowingControl(page, requireVariants(bank, 'firstName'), 'input')).fill(profile.firstName);
  await (await findFollowingControl(page, requireVariants(bank, 'lastName'), 'input')).fill(profile.lastName);
  await (await findFollowingControl(page, requireVariants(bank, 'email'), 'input')).fill(profile.email);
  await (await findFollowingControl(page, requireVariants(bank, 'linkedinUrl'), 'input')).fill(profile.linkedinUrl ?? '');
  await (await findFollowingControl(page, requireVariants(bank, 'location'), 'input')).fill(
    profile.location.gemDisplay ?? profile.location.display
  );
  await (await findFollowingControl(page, requireVariants(bank, 'portfolioUrl'), 'input')).fill(profile.portfolioUrl ?? '');

  await (await findFollowingControl(page, ['resume'], 'input[@type="file"]')).setInputFiles(profile.resumePath);
  await (await findFollowingControl(page, requireVariants(bank, 'heardAbout'), 'textarea')).fill(profile.answers.heardAbout ?? '');
  await (await findFollowingControl(page, requireVariants(bank, 'whyInterested'), 'textarea')).fill(whyInterested);
  await (await findFollowingControl(page, requireVariants(bank, 'proudOf'), 'textarea')).fill(profile.answers.proudOf ?? '');
  await (await findFollowingControl(page, requireVariants(bank, 'nextRole'), 'textarea')).fill(profile.answers.nextRole ?? '');
  await (await findFollowingControl(page, requireVariants(bank, 'newTechnology'), 'textarea')).fill(
    profile.answers.newTechnology ?? ''
  );

  const commuteSelector = getBooleanDefault(profile, 'workAuthorization');
  void commuteSelector;

  const commuteRadios = page.locator('input[type="radio"]');
  const radioCount = await commuteRadios.count();
  if (radioCount >= 4) {
    await commuteRadios.nth(profile.location.bayAreaCommute ? 0 : 1).check({ force: true });
    await commuteRadios.nth(getBooleanDefault(profile, 'requiresSponsorship') ? 2 : 3).check({ force: true });
  }

  if (!submit) {
    console.log('Application filled. No submission attempted.');
    await waitForReview(jobUrl);
    return;
  }

  if (!(await confirmSubmission(jobUrl))) {
    console.log('Submission aborted before clicking apply.');
    return;
  }

  await page.getByRole('button', { name: 'Apply without saving' }).click();
}

async function clickUnique(locator: Locator) {
  const count = await locator.count();
  if (count !== 1) {
    throw new Error(`Expected unique locator, found ${count}`);
  }
  await locator.click();
}

async function fillUnique(locator: Locator, value: string) {
  const count = await locator.count();
  if (count !== 1) {
    throw new Error(`Expected unique locator, found ${count}`);
  }
  await locator.fill(value);
}

async function chooseCombobox(page: Page, name: string, value: string) {
  const combobox = page.getByRole('combobox', { name, exact: true });
  await clickUnique(combobox);
  await combobox.fill(value);

  const option = page.getByRole('option', { name: value, exact: false });
  if ((await option.count()) > 0) {
    await option.click();
    return;
  }

  await combobox.press('ArrowDown');
  await combobox.press('Enter');
}

async function chooseSelect(page: Page, name: string, value: 'Yes' | 'No') {
  const combobox = page.getByRole('combobox', { name, exact: true });
  await clickUnique(combobox);
  const option = page.getByRole('option', { name: value, exact: true });
  if ((await option.count()) !== 1) {
    throw new Error(`Could not find ${value} option for ${name}`);
  }
  await option.click();
}

async function chooseAshbyYesNo(page: Page, promptVariants: string[], value: boolean) {
  const choice = value ? 'Yes' : 'No';
  for (const variant of promptVariants) {
    const escaped = variant.replace(/"/g, '\\"');
    const locator = page.locator(
      `xpath=(//*[contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), "${escaped}")])[1]/following::button[normalize-space()="${choice}"][1]`
    );
    if ((await locator.count()) === 1) {
      await locator.click();
      return;
    }
  }

  throw new Error(`Could not answer Ashby prompt with ${choice}`);
}

async function chooseAshbyYesNoByIndex(page: Page, index: number, value: boolean) {
  const buttons = page.getByRole('button', { name: value ? 'Yes' : 'No', exact: true });
  const count = await buttons.count();
  if (count <= index) {
    throw new Error(`Could not answer Ashby prompt at index ${index}`);
  }
  await buttons.nth(index).click();
}

async function fillGreenhouse(
  page: Page,
  jobUrl: string,
  profile: CandidateProfile,
  bank: QuestionBank,
  submit: boolean
) {
  await page.goto(jobUrl, { waitUntil: 'load' });
  await clickUnique(page.getByRole('button', { name: 'Apply', exact: true }));
  await page.getByRole('heading', { name: 'Apply for this job', exact: true }).waitFor();

  const jobDescription = await getJobDescription(page, 'greenhouse');
  const companyName = inferCompanyName(jobDescription, jobUrl);
  const whyInterested = buildWhyInterested(profile, jobDescription, companyName);
  void whyInterested;
  void bank;

  await fillUnique(page.getByRole('textbox', { name: 'First Name', exact: true }), profile.firstName);
  await fillUnique(page.getByRole('textbox', { name: 'Last Name', exact: true }), profile.lastName);
  await fillUnique(
    page.getByRole('textbox', { name: 'Preferred First Name', exact: true }),
    profile.preferredFirstName ?? profile.firstName
  );
  await fillUnique(page.getByRole('textbox', { name: 'Email', exact: true }), profile.email);

  await chooseCombobox(page, 'Country', 'United States');
  if (profile.phone) {
    await fillUnique(page.getByRole('textbox', { name: 'Phone', exact: true }), profile.phone);
  }
  await chooseCombobox(page, 'Location (City)', profile.location.display);

  await page.locator('input[type="file"]').first().setInputFiles(path.resolve(profile.resumePath));

  await fillUnique(
    page.getByRole('textbox', { name: 'Preferred First Name (English)', exact: true }),
    profile.preferredFirstNameEnglish ?? profile.firstName
  );
  await fillUnique(
    page.getByRole('textbox', { name: 'Legal First Name (English)', exact: true }),
    profile.legalFirstNameEnglish ?? profile.firstName
  );
  await fillUnique(
    page.getByRole('textbox', { name: 'Legal Last Name (English)', exact: true }),
    profile.legalLastNameEnglish ?? profile.lastName
  );

  if (profile.linkedinUrl) {
    await fillUnique(page.getByRole('textbox', { name: 'LinkedIn Profile', exact: true }), profile.linkedinUrl);
  }

  await chooseSelect(
    page,
    "Do you have authorization to work in this job's location?",
    getBooleanDefault(profile, 'workAuthorization') ? 'Yes' : 'No'
  );
  await chooseSelect(
    page,
    'Will you now or in the future require sponsorship to work for Moloco?',
    getBooleanDefault(profile, 'requiresSponsorship') ? 'Yes' : 'No'
  );

  console.log('Application filled. No submission attempted.');

  if (!submit) {
    await waitForReview(jobUrl);
    return;
  }

  if (!(await confirmSubmission(jobUrl))) {
    console.log('Submission aborted before clicking apply.');
    return;
  }

  await page.getByRole('button', { name: 'Submit application', exact: true }).click();
}

async function fillAshby(
  page: Page,
  jobUrl: string,
  profile: CandidateProfile,
  bank: QuestionBank,
  submit: boolean
) {
  await page.goto(toAshbyApplicationUrl(jobUrl), { waitUntil: 'load' });
  await page.getByText('Upload your resume here to autofill key application fields.', { exact: false }).waitFor();

  const jobDescription = await getJobDescription(page, 'ashby');
  const companyName = inferCompanyName(jobDescription, jobUrl);
  const whyInterested = buildWhyInterested(profile, jobDescription, companyName);
  void whyInterested;

  const fileInputs = page.locator('input[type="file"]');
  if ((await fileInputs.count()) >= 1) {
    await fileInputs.nth(0).setInputFiles(path.resolve(profile.resumePath));
  }

  await fillUnique(
    page.getByRole('textbox', { name: requireVariants(bank, 'name')[0], exact: false }),
    `${profile.firstName} ${profile.lastName}`
  );
  await fillUnique(
    page.getByRole('textbox', { name: requireVariants(bank, 'email')[0], exact: false }),
    profile.email
  );
  await fillUnique(
    page.getByRole('textbox', { name: requireVariants(bank, 'linkedinUrl')[1], exact: false }),
    profile.linkedinUrl ?? ''
  );

  try {
    await chooseAshbyYesNo(page, requireVariants(bank, 'workAuthorization'), getBooleanDefault(profile, 'workAuthorization'));
    await chooseAshbyYesNo(page, requireVariants(bank, 'requiresSponsorship'), getBooleanDefault(profile, 'requiresSponsorship'));
    await chooseAshbyYesNo(page, requireVariants(bank, 'bayAreaCommute'), profile.location.bayAreaCommute ?? false);
  } catch {
    await chooseAshbyYesNoByIndex(page, 0, getBooleanDefault(profile, 'workAuthorization'));
    await chooseAshbyYesNoByIndex(page, 1, getBooleanDefault(profile, 'requiresSponsorship'));
    await chooseAshbyYesNoByIndex(page, 2, profile.location.bayAreaCommute ?? false);
  }

  const cityState = `${profile.location.city}, ${profile.location.state ?? ''}`.replace(/, $/, '');
  const cityStateBox = page.getByRole('combobox', { name: 'Start typing...', exact: true });
  if ((await cityStateBox.count()) === 1) {
    await cityStateBox.fill(cityState);
    await cityStateBox.press('ArrowDown');
    await cityStateBox.press('Enter');
  }

  console.log('Application filled. No submission attempted.');

  if (!submit) {
    await waitForReview(jobUrl);
    return;
  }

  if (!(await confirmSubmission(jobUrl))) {
    console.log('Submission aborted before clicking apply.');
    return;
  }

  await page.getByRole('button', { name: 'Submit Application', exact: true }).click();
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const profile = loadJson<CandidateProfile>(options.profilePath);
  const bank = loadJson<QuestionBank>(BANK_PATH);

  if (options.jobUrls.length === 0) {
    throw new Error('Pass at least one --job-url or --job-urls');
  }

  const { page, reused } = await getReusablePage();
  console.log(reused ? 'Reusing existing Playwright Chromium session.' : 'Opened new Playwright Chromium session.');

  for (const jobUrl of options.jobUrls) {
    const platform = detectPlatform(jobUrl, options.platform);
    if (platform === 'gem') {
      await fillGem(page, jobUrl, profile, bank, options.submit);
      continue;
    }

    if (platform === 'greenhouse') {
      await fillGreenhouse(page, jobUrl, profile, bank, options.submit);
      continue;
    }

    await fillAshby(page, jobUrl, profile, bank, options.submit);
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
