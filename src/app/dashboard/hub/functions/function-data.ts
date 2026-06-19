export interface FunctionRuleRecord {
  id: number;
  functionName: string;
  subFolder: string;
  keywords: string;
}

const FUNCTION_RULE_SEEDS: Omit<FunctionRuleRecord, 'id'>[] = [
  {
    functionName: 'Finance',
    subFolder: 'Audit-Coord',
    keywords: 'audit-plan, audit-timeline, audit-kickoff, group-audit',
  },
  {
    functionName: 'Finance',
    subFolder: 'Tax',
    keywords: 'VAT, corporate-tax, transfer-pricing, tax-return, tax-residency',
  },
  {
    functionName: 'Finance',
    subFolder: 'Treasury',
    keywords: 'bank-statement, FX, hedging, treasury, cash-pool',
  },
  {
    functionName: 'HR',
    subFolder: 'Employment',
    keywords: 'offer-letter, employment-contract, contractor-agreement, resignation, termination, leaver',
  },
  {
    functionName: 'HR',
    subFolder: 'Incentives',
    keywords: 'carry, MIP, LTIP, incentive-plan, vesting, performance-share',
  },
  {
    functionName: 'HR',
    subFolder: 'Payroll',
    keywords: 'payroll, payslip, salary, P60, P11D, gratuity',
  },
  {
    functionName: 'HR',
    subFolder: 'Training',
    keywords: 'training, course, certification, CPD, e-learning',
  },
  {
    functionName: 'IR',
    subFolder: 'Comms',
    keywords: 'LP-list, investor update',
  },
  {
    functionName: 'IR',
    subFolder: 'Fundraising',
    keywords: 'fundraise, pitch, deck, marketing-pack, NDA-prospect',
  },
  {
    functionName: 'IT',
    subFolder: 'Access',
    keywords: 'access-request, permission, account-creation, account-removal, leaver, joiner',
  },
  {
    functionName: 'IT',
    subFolder: 'DataRoom-Admin',
    keywords: 'dataroom-admin, VDR-admin, VDR-setup, intralinks.com, drooms.com, datasite.com, sharefile.com',
  },
  {
    functionName: 'IT',
    subFolder: 'Policies',
    keywords: 'IT-policy, InfoSec, security-policy, ISMS',
  },
  {
    functionName: 'Legal',
    subFolder: 'KYC-Framework',
    keywords: 'KYC-framework, KYC-policy, AML-policy, framework-update',
  },
  {
    functionName: 'Legal',
    subFolder: 'Policies',
    keywords: 'policy, code-of-conduct, conflict-of-interest, anti-bribery, anti-corruption, COI',
  },
  {
    functionName: 'Legal',
    subFolder: 'Templates',
    keywords: 'template',
  },
  {
    functionName: 'Ops',
    subFolder: 'Asset-Reports',
    keywords: 'KPI, performance, monthly-report, operational-update',
  },
  {
    functionName: 'Ops',
    subFolder: 'Insurance',
    keywords: 'insurance, D&O, liability, policy-renewal, premium',
  },
];

export const FUNCTION_RULE_RECORDS: FunctionRuleRecord[] = FUNCTION_RULE_SEEDS.map((seed, index) => ({
  id: index + 1,
  ...seed,
}));
