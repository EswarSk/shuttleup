import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import process from 'node:process';

import { chromium, type Locator, type Page } from '@playwright/test';

type GemApplicationProfile = {
  resumePath: string;
  firstName: string;
  lastName: string;
  email: string;
  linkedinUrl?: string;
  heardAbout: string;
  whyInterested: string;
  proudOf: string;
  nextRole: string;
  newTechnology: string;
  location: string;
  bayAreaCommute: boolean;
  requiresVisaSponsorship: boolean;
  portfolioUrl?: string;
};

type GemApplicationConfig =
  | (GemApplicationProfile & {
      jobUrl: string;
    })
  | (GemApplicationProfile & {
      jobUrls: string[];
    });

type RawGemApplicationConfig = Partial<GemApplicationProfile> & {
  jobUrl?: string;
  jobUrls?: string[];
};

type CliOptions = {
  configPath: string;
  headed: boolean;
  submit: boolean;
};

function parseArgs(argv: string[]): CliOptions {
  let configPath = path.resolve(process.cwd(), 'gem-application.local.json');
  let headed = true;
  let submit = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === '--config') {
      const value = argv[index + 1];
      if (!value) {
        throw new Error('Missing value for --config');
      }

      configPath = path.resolve(process.cwd(), value);
      index += 1;
      continue;
    }

    if (arg === '--headless') {
      headed = false;
      continue;
    }

    if (arg === '--submit') {
      submit = true;
      continue;
    }

    throw new Error(`Unknown argument: ${arg}`);
  }

  return { configPath, headed, submit };
}

function loadConfig(configPath: string): GemApplicationConfig {
  if (!fs.existsSync(configPath)) {
    throw new Error(`Config file not found: ${configPath}`);
  }

  const raw = fs.readFileSync(configPath, 'utf8');
  const parsed = JSON.parse(raw) as RawGemApplicationConfig;

  const requiredFields = [
    'resumePath',
    'firstName',
    'lastName',
    'email',
    'heardAbout',
    'whyInterested',
    'proudOf',
    'nextRole',
    'newTechnology',
    'location',
    'bayAreaCommute',
    'requiresVisaSponsorship',
  ] as const;

  for (const field of requiredFields) {
    if (parsed[field] === undefined || parsed[field] === null || parsed[field] === '') {
      throw new Error(`Missing required config field: ${field}`);
    }
  }

  const hasSingleUrl = typeof parsed.jobUrl === 'string' && parsed.jobUrl.length > 0;
  const hasMultipleUrls = Array.isArray(parsed.jobUrls) && parsed.jobUrls.length > 0;

  if (!hasSingleUrl && !hasMultipleUrls) {
    throw new Error('Config must include either jobUrl or a non-empty jobUrls array');
  }

  const resumePath = path.resolve(process.cwd(), parsed.resumePath as string);
  if (!fs.existsSync(resumePath)) {
    throw new Error(`Resume file not found: ${resumePath}`);
  }

  const profile = {
    resumePath,
    firstName: parsed.firstName as string,
    lastName: parsed.lastName as string,
    email: parsed.email as string,
    linkedinUrl: parsed.linkedinUrl,
    heardAbout: parsed.heardAbout as string,
    whyInterested: parsed.whyInterested as string,
    proudOf: parsed.proudOf as string,
    nextRole: parsed.nextRole as string,
    newTechnology: parsed.newTechnology as string,
    location: parsed.location as string,
    bayAreaCommute: parsed.bayAreaCommute as boolean,
    requiresVisaSponsorship: parsed.requiresVisaSponsorship as boolean,
    portfolioUrl: parsed.portfolioUrl,
  } satisfies GemApplicationProfile;

  if (hasMultipleUrls) {
    return {
      ...profile,
      jobUrls: (parsed.jobUrls as string[]).map((url) => String(url)),
    };
  }

  return {
    ...profile,
    jobUrl: parsed.jobUrl as string,
  };
}

function toXPathLiteral(value: string): string {
  if (!value.includes("'")) {
    return `'${value}'`;
  }

  if (!value.includes('"')) {
    return `"${value}"`;
  }

  const parts = value.split("'");
  const concatParts: string[] = [];

  for (const [index, part] of parts.entries()) {
    concatParts.push(`'${part}'`);
    if (index < parts.length - 1) {
      concatParts.push(`"'"`);
    }
  }

  return `concat(${concatParts.join(', ')})`;
}

async function findFollowingControl(page: Page, prompt: string, selector: string): Promise<Locator> {
  const locator = page.locator(
    `xpath=(//*[normalize-space()=${toXPathLiteral(prompt)}])[1]/following::${selector}[1]`
  );

  const count = await locator.count();
  if (count !== 1) {
    throw new Error(`Unable to find a unique ${selector} following prompt: ${prompt}`);
  }

  return locator;
}

async function fillInput(page: Page, prompt: string, value: string): Promise<void> {
  const input = await findFollowingControl(page, prompt, 'input');
  await input.fill(value);
}

async function fillTextarea(page: Page, prompt: string, value: string): Promise<void> {
  const textarea = await findFollowingControl(page, prompt, 'textarea');
  await textarea.fill(value);
}

async function setRadio(page: Page, prompt: string, value: boolean): Promise<void> {
  const radioIndex = value ? 1 : 2;
  const radio = page.locator(
    `xpath=(//*[normalize-space()=${toXPathLiteral(prompt)}])[1]/following::input[@type="radio"][${radioIndex}]`
  );

  const count = await radio.count();
  if (count !== 1) {
    throw new Error(`Unable to find radio option for prompt: ${prompt}`);
  }

  await radio.check();
}

async function uploadResume(page: Page, prompt: string, resumePath: string): Promise<void> {
  const fileInput = page.locator(
    `xpath=(//*[normalize-space()=${toXPathLiteral(prompt)}])[1]/following::input[@type="file"][1]`
  );

  const count = await fileInput.count();
  if (count !== 1) {
    throw new Error(`Unable to find resume upload control for prompt: ${prompt}`);
  }

  await fileInput.setInputFiles(resumePath);
}

async function confirmSubmission(jobUrl: string): Promise<boolean> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const answer = await rl.question(
      `Type SUBMIT to click the final apply button for ${jobUrl}, or press Enter to skip: `
    );
    return answer.trim() === 'SUBMIT';
  } finally {
    rl.close();
  }
}

async function waitForReview(jobUrl: string): Promise<void> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    await rl.question(`Application filled for ${jobUrl}. Press Enter to continue: `);
  } finally {
    rl.close();
  }
}

async function fillGemApplication(
  page: Page,
  jobUrl: string,
  config: GemApplicationProfile
): Promise<void> {
  await page.goto(jobUrl, { waitUntil: 'domcontentloaded' });

  await fillInput(page, 'First name *', config.firstName);
  await fillInput(page, 'Last name *', config.lastName);
  await fillInput(page, 'Email *', config.email);

  if (config.linkedinUrl) {
    await fillInput(page, 'LinkedIn URL', config.linkedinUrl);
  }

  await uploadResume(page, 'Resume *', config.resumePath);
  await fillTextarea(page, 'How did you hear about us? *', config.heardAbout);
  await fillTextarea(page, 'Why are you interested in BackOps? *', config.whyInterested);
  await fillTextarea(page, 'What are you most proud of working on in your career? *', config.proudOf);
  await fillTextarea(page, 'What are you looking for in your next role? *', config.nextRole);
  await fillTextarea(page, 'What is a new technology that excited you? *', config.newTechnology);
  await fillInput(page, 'Location *', config.location);
  await setRadio(
    page,
    'Are you based in the San Francisco Bay Area and open to commuting to San Francisco 3 days/week? *',
    config.bayAreaCommute
  );
  await setRadio(
    page,
    'Will you now or in the future require visa sponsorship? If yes, select the type of sponsorship. *',
    config.requiresVisaSponsorship
  );

  if (config.portfolioUrl !== undefined) {
    await fillInput(page, 'Please share your portfolio with us', config.portfolioUrl);
  }
}

async function maybeSubmit(page: Page, jobUrl: string, submit: boolean): Promise<void> {
  if (!submit) {
    console.log('Application filled. No submission attempted. Re-run with --submit to continue.');
    return;
  }

  const confirmed = await confirmSubmission(jobUrl);
  if (!confirmed) {
    console.log('Submission aborted before clicking apply.');
    return;
  }

  const submitButton = page.getByRole('button', { name: 'Apply without saving' });
  await submitButton.click();
  console.log('Clicked the final apply button.');
}

function getJobUrls(config: GemApplicationConfig): string[] {
  if ('jobUrls' in config) {
    return config.jobUrls;
  }

  return [config.jobUrl];
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const config = loadConfig(options.configPath);

  const browser = await chromium.launch({ headless: !options.headed });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    const jobUrls = getJobUrls(config);
    const profile: GemApplicationProfile = config;

    for (const jobUrl of jobUrls) {
      await fillGemApplication(page, jobUrl, profile);
      await maybeSubmit(page, jobUrl, options.submit);
      if (options.headed && !options.submit) {
        await waitForReview(jobUrl);
      }
    }
  } finally {
    await context.close();
    await browser.close();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exitCode = 1;
});
