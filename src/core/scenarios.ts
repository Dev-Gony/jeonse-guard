/**
 * Jeonse Guard — three one-click sample scenarios.
 *
 * Every scenario is built relative to "now" so the demo always reads correctly. All of
 * them use made-up, generic figures and contain no real personal data. The third
 * scenario follows the shape of a real 240-day recovery in Korea (landlord changed to a
 * corporation → exemption notice → re-registration → leasehold order → HUG approval at
 * D+240), with every name, address and amount replaced.
 */
import type { AssessmentInput, ScenarioId } from './types';

export interface Scenario {
  id: ScenarioId;
  nameKey: string;
  descKey: string;
  input: AssessmentInput;
}

/** Format a Date as YYYY-MM-DD in UTC (stable across time zones). */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Return a YYYY-MM-DD string `days` from `now` (negative = in the past). */
export function isoDaysFrom(now: Date, days: number): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  d.setUTCDate(d.getUTCDate() + days);
  return isoDate(d);
}

/** A blank but valid input for "before signing" — the form's starting point. */
export function emptyInput(): AssessmentInput {
  return {
    stage: 'before_signing',
    capitalArea: true,
    deposit: 0,
    marketValue: 0,
    seniorDebt: 0,
    housingType: 'unknown',
    landlordType: 'unknown',
    landlordChanged: 'no',
    registryFresh: 'unknown',
    ownerMatchesContract: 'unknown',
    trustRegistered: 'unknown',
    seizureOrAuction: 'unknown',
    buildingViolation: 'unknown',
    taxDelinquent: 'unknown',
    moveInReported: 'no',
    fixedDate: 'no',
    residentAtProperty: 'no',
    depositReturned: 'no',
    guaranteeType: 'unknown',
    guaranteeValid: 'unknown',
    exemptionNotice: 'no',
    noticeDate: '',
    leaseEndDate: '',
    landlordResponsive: 'unknown',
    clauseMortgageClearance: 'no',
    clauseGuaranteeRefund: 'no',
    clauseLandlordChangeNotice: 'no',
    loanPrecheck: 'no',
    reRegistered: 'no',
    leaseholdOrder: 'no',
    guaranteeReapplied: 'no',
    guaranteeApproved: 'no',
  };
}

export function buildScenarios(now: Date = new Date()): Scenario[] {
  const safe: AssessmentInput = {
    ...emptyInput(),
    stage: 'moved_in',
    capitalArea: true,
    deposit: 200_000_000,
    marketValue: 320_000_000,
    seniorDebt: 0,
    housingType: 'apartment',
    landlordType: 'individual',
    landlordChanged: 'no',
    registryFresh: 'yes',
    ownerMatchesContract: 'yes',
    trustRegistered: 'no',
    seizureOrAuction: 'no',
    buildingViolation: 'no',
    taxDelinquent: 'no',
    moveInReported: 'yes',
    fixedDate: 'yes',
    residentAtProperty: 'yes',
    depositReturned: 'no',
    guaranteeType: 'hug_return',
    guaranteeValid: 'yes',
    exemptionNotice: 'no',
    noticeDate: '',
    leaseEndDate: isoDaysFrom(now, 280),
    landlordResponsive: 'yes',
    clauseMortgageClearance: 'yes',
    clauseGuaranteeRefund: 'yes',
    clauseLandlordChangeNotice: 'yes',
    loanPrecheck: 'yes',
    reRegistered: 'no',
    leaseholdOrder: 'no',
    guaranteeReapplied: 'no',
    guaranteeApproved: 'no',
  };

  const corporationChange: AssessmentInput = {
    ...emptyInput(),
    stage: 'moved_in',
    capitalArea: true,
    deposit: 280_000_000,
    marketValue: 390_000_000,
    seniorDebt: 60_000_000,
    housingType: 'villa',
    landlordType: 'corporation',
    landlordChanged: 'corporation',
    registryFresh: 'yes',
    ownerMatchesContract: 'unknown',
    trustRegistered: 'no',
    seizureOrAuction: 'no',
    buildingViolation: 'no',
    taxDelinquent: 'unknown',
    moveInReported: 'yes',
    fixedDate: 'yes',
    residentAtProperty: 'yes',
    depositReturned: 'no',
    guaranteeType: 'hug_loan',
    guaranteeValid: 'unknown',
    exemptionNotice: 'no',
    noticeDate: '',
    leaseEndDate: isoDaysFrom(now, 75),
    landlordResponsive: 'evasive',
    clauseMortgageClearance: 'unknown',
    clauseGuaranteeRefund: 'unknown',
    clauseLandlordChangeNotice: 'unknown',
    loanPrecheck: 'yes',
    reRegistered: 'no',
    leaseholdOrder: 'no',
    guaranteeReapplied: 'no',
    guaranteeApproved: 'no',
  };

  const exemptionCrisis: AssessmentInput = {
    ...emptyInput(),
    stage: 'exemption_notice',
    capitalArea: true,
    deposit: 100_000_000,
    marketValue: 125_000_000,
    seniorDebt: 20_000_000,
    housingType: 'villa',
    landlordType: 'corporation',
    landlordChanged: 'corporation',
    registryFresh: 'yes',
    ownerMatchesContract: 'yes',
    trustRegistered: 'no',
    seizureOrAuction: 'no',
    buildingViolation: 'no',
    taxDelinquent: 'unknown',
    moveInReported: 'yes',
    fixedDate: 'no',
    residentAtProperty: 'no',
    depositReturned: 'no',
    guaranteeType: 'hug_return',
    guaranteeValid: 'no',
    exemptionNotice: 'yes',
    noticeDate: isoDaysFrom(now, -5),
    leaseEndDate: isoDaysFrom(now, -40),
    landlordResponsive: 'no',
    clauseMortgageClearance: 'unknown',
    clauseGuaranteeRefund: 'unknown',
    clauseLandlordChangeNotice: 'unknown',
    loanPrecheck: 'yes',
    reRegistered: 'no',
    leaseholdOrder: 'no',
    guaranteeReapplied: 'no',
    guaranteeApproved: 'no',
  };

  return [
    { id: 'safe', nameKey: 'scenario.safe.name', descKey: 'scenario.safe.desc', input: safe },
    {
      id: 'corporation_change',
      nameKey: 'scenario.corporation_change.name',
      descKey: 'scenario.corporation_change.desc',
      input: corporationChange,
    },
    {
      id: 'exemption_crisis',
      nameKey: 'scenario.exemption_crisis.name',
      descKey: 'scenario.exemption_crisis.desc',
      input: exemptionCrisis,
    },
  ];
}

/** The recovery timeline milestones in display order. */
export const RECOVERY_MILESTONES: Array<{
  id: 'notice' | 're_registered' | 'leasehold_order' | 'guarantee_reapplied' | 'guarantee_approved';
  referenceDay: number;
  field?: keyof AssessmentInput;
}> = [
  { id: 'notice', referenceDay: 0 },
  { id: 're_registered', referenceDay: 7, field: 'reRegistered' },
  { id: 'leasehold_order', referenceDay: 35, field: 'leaseholdOrder' },
  { id: 'guarantee_reapplied', referenceDay: 70, field: 'guaranteeReapplied' },
  { id: 'guarantee_approved', referenceDay: 240, field: 'guaranteeApproved' },
];

/** The real-world reference that inspired the playbook (anonymised). */
export const REFERENCE_CASE = {
  totalDays: 240 as const,
  totalInterestKrw: 3_340_800 as const,
  dailyInterestKrw: 13_920,
};
