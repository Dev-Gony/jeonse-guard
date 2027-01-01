/**
 * Jeonse Guard — deterministic risk engine.
 *
 * `assess()` turns the checklist answers into a 0–100 risk score, a grade, and a list
 * of findings with the evidence and the legal reason behind each one. It is pure and
 * has no network or DOM dependency, so the same code runs in the React page, in the
 * agent's site actions, in tests and in the report generator.
 */
import type {
  ActionPlan,
  Assessment,
  AssessmentInput,
  Breakdown,
  Category,
  DocumentItem,
  EvidencePart,
  Finding,
  Grade,
  Lang,
  RecoveryTimeline,
  Severity,
} from './types';
import {
  ACTION_BY_ID,
  DOC_CATALOG,
  URGENCY_RANK,
} from './catalog';
import { RECOVERY_MILESTONES } from './scenarios';
import { t } from './i18n';

export const RULES_VERSION = '2026.12.1';

/** HUG deposit-return guarantee caps used as an illustrative comparison. */
export const HUG_CAP_CAPITAL = 700_000_000;
export const HUG_CAP_REGION = 500_000_000;

export function utcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/** Parse a YYYY-MM-DD string as UTC midnight. Returns null when empty or invalid. */
export function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Whole days from `a` to `b` (b − a). */
export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export interface Derived {
  today: Date;
  leaseEnd: Date | null;
  daysToLeaseEnd: number | null;
  notice: Date | null;
  daysSinceNotice: number | null;
  recovered: boolean;
  depositReturned: boolean;
  orderDone: boolean;
  residentEffective: boolean;
  hasOpposability: boolean;
  hasPriorityRight: boolean;
  ratio: number | null;
  cap: number;
  withinCap: boolean | null;
  afterMoveIn: boolean;
  beforeSigning: boolean;
  signedBeforeMoveIn: boolean;
  depositDue: boolean;
}

export function derive(input: AssessmentInput, now: Date = new Date()): Derived {
  const today = utcDay(now);
  const leaseEnd = parseIsoDate(input.leaseEndDate);
  const notice = parseIsoDate(input.noticeDate);
  const recovered = input.guaranteeApproved === 'yes';
  const depositReturned = input.depositReturned === 'yes' || recovered;
  const orderDone = input.leaseholdOrder === 'yes';
  const residentEffective =
    orderDone || input.residentAtProperty === 'yes' || input.reRegistered === 'yes';
  const hasOpposability = orderDone || (input.moveInReported === 'yes' && residentEffective);
  const hasPriorityRight = orderDone || (hasOpposability && input.fixedDate === 'yes');
  const ratio =
    input.marketValue > 0 && input.deposit > 0
      ? ((input.deposit + input.seniorDebt) / input.marketValue) * 100
      : null;
  const cap = input.capitalArea ? HUG_CAP_CAPITAL : HUG_CAP_REGION;
  const withinCap = input.deposit > 0 ? input.deposit <= cap : null;
  const afterMoveIn =
    input.stage === 'moved_in' ||
    input.stage === 'deposit_due' ||
    input.stage === 'exemption_notice';
  return {
    today,
    leaseEnd,
    daysToLeaseEnd: leaseEnd ? daysBetween(today, leaseEnd) : null,
    notice,
    daysSinceNotice: notice ? daysBetween(notice, today) : null,
    recovered,
    depositReturned,
    orderDone,
    residentEffective,
    hasOpposability,
    hasPriorityRight,
    ratio,
    cap,
    withinCap,
    afterMoveIn,
    beforeSigning: input.stage === 'before_signing',
    signedBeforeMoveIn: input.stage === 'signed_before_movein',
    depositDue: input.stage === 'deposit_due' || input.stage === 'exemption_notice',
  };
}

function ev(key: string, vars?: EvidencePart['vars']): EvidencePart {
  return vars ? { key, vars } : { key };
}

export interface AssessOptions {
  now?: Date;
}

/** Run the full assessment. Pure: the same input and `now` always give the same result. */
export function assess(input: AssessmentInput, options: AssessOptions = {}): Assessment {
  const now = options.now ?? new Date();
  const d = derive(input, now);
  const findings: Finding[] = [];

  const push = (
    id: string,
    status: Severity,
    penalty: number,
    category: Category,
    titleKey: string,
    whyKey: string,
    evidence: EvidencePart[],
    actionIds: string[],
  ) => {
    findings.push({ id, status, penalty, category, titleKey, whyKey, evidence, actionIds });
  };

  // ── Guarantee exemption notice ────────────────────────────────────────────
  if (input.exemptionNotice === 'yes') {
    const noticeEvidence: EvidencePart[] =
      d.daysSinceNotice !== null && input.noticeDate
        ? [ev('rule.exemption_notice.ev', { noticeDate: input.noticeDate, day: d.daysSinceNotice })]
        : [ev('rule.exemption_notice.evNoDate')];
    if (d.recovered) {
      push(
        'exemption_notice',
        'pass',
        0,
        'guarantee',
        'rule.exemption_notice.title',
        'rule.exemption_notice.why',
        noticeEvidence,
        ['finalize_after_approval'],
      );
    } else {
      push(
        'exemption_notice',
        'critical',
        50,
        'guarantee',
        'rule.exemption_notice.title',
        'rule.exemption_notice.why',
        noticeEvidence,
        [
          'keep_residence',
          're_register',
          'leasehold_order',
          'guarantee_claim',
          'certified_mail',
          'legal_aid',
          'photo_evidence',
          'keep_interest_records',
          'daily_registry_watch',
        ],
      );
    }
  }

  // ── Recovery milestones (pass marks) ──────────────────────────────────────
  if (d.recovered) {
    push('deposit_returned', 'pass', 0, 'guarantee', 'rule.deposit_returned.title', 'rule.deposit_returned.why', [ev('rule.deposit_returned.ev')], []);
  } else if (input.depositReturned === 'yes') {
    push('deposit_returned', 'pass', 0, 'guarantee', 'rule.deposit_returned.title', 'rule.deposit_returned.why', [ev('rule.deposit_returned.ev')], []);
  }
  if (input.reRegistered === 'yes' && !d.recovered) {
    push('re_registered', 'pass', 0, 'legal', 'rule.re_registered.title', 'rule.re_registered.why', [ev('rule.re_registered.ev')], []);
  }
  if (input.leaseholdOrder === 'yes' && !d.recovered) {
    push('leasehold_order', 'pass', 0, 'legal', 'rule.leasehold_order.title', 'rule.leasehold_order.why', [ev('rule.leasehold_order.ev')], []);
  }
  if (input.guaranteeReapplied === 'yes' && !d.recovered) {
    push('guarantee_reapplied', 'pass', 0, 'guarantee', 'rule.guarantee_reapplied.title', 'rule.guarantee_reapplied.why', [ev('rule.guarantee_reapplied.ev')], []);
  }

  // ── Landlord & ownership ──────────────────────────────────────────────────
  if (input.landlordChanged !== 'no' && input.landlordChanged !== 'unknown') {
    if (d.recovered) {
      push(
        'landlord_changed',
        'low',
        6,
        'legal',
        'rule.landlord_changed.title',
        'rule.landlord_changed.why',
        [ev('rule.landlord_changed.ev', { change: { i18n: `changeShort.${input.landlordChanged}` } })],
        [],
      );
    } else {
      push(
        'landlord_changed',
        'high',
        18,
        'legal',
        'rule.landlord_changed.title',
        'rule.landlord_changed.why',
        [ev('rule.landlord_changed.ev', { change: { i18n: `changeShort.${input.landlordChanged}` } })],
        ['guarantee_transfer', 'get_new_contract', 'registry_recheck'],
      );
    }
  } else if (input.landlordChanged === 'unknown' && d.afterMoveIn && !d.recovered) {
    push(
      'landlord_changed',
      'unknown',
      3,
      'legal',
      'rule.landlord_changed.unknownTitle',
      'rule.landlord_changed.why',
      [ev('rule.landlord_changed.evUnknown')],
      ['registry_recheck'],
    );
  }

  if (input.landlordType === 'corporation' && !d.recovered) {
    push(
      'corporate_landlord',
      'low',
      4,
      'legal',
      'rule.corporate_landlord.title',
      'rule.corporate_landlord.why',
      [ev('rule.corporate_landlord.ev')],
      ['get_new_contract'],
    );
  }

  // ── Tenant protections ────────────────────────────────────────────────────
  if (d.afterMoveIn && !d.depositReturned && !d.orderDone && !d.residentEffective) {
    push(
      'resident_moved_out',
      'critical',
      30,
      'legal',
      'rule.resident_moved_out.title',
      'rule.resident_moved_out.why',
      [ev('rule.resident_moved_out.ev')],
      ['keep_residence', 're_register', 'leasehold_order', 'legal_aid'],
    );
  }

  if (d.afterMoveIn && !d.depositReturned && !d.orderDone) {
    if (input.moveInReported === 'no') {
      push(
        'no_move_in_report',
        'high',
        22,
        'legal',
        'rule.no_move_in_report.title',
        'rule.no_move_in_report.why',
        [ev('rule.no_move_in_report.ev')],
        ['register_and_fixed_date'],
      );
    } else if (input.moveInReported === 'unknown') {
      push(
        'no_move_in_report',
        'unknown',
        8,
        'legal',
        'rule.no_move_in_report.unknownTitle',
        'rule.no_move_in_report.why',
        [ev('rule.no_move_in_report.evUnknown')],
        ['register_and_fixed_date'],
      );
    }

    if (input.fixedDate === 'no') {
      push(
        'no_fixed_date',
        'medium',
        14,
        'legal',
        'rule.no_fixed_date.title',
        'rule.no_fixed_date.why',
        [ev('rule.no_fixed_date.ev')],
        ['register_and_fixed_date'],
      );
    } else if (input.fixedDate === 'unknown') {
      push(
        'no_fixed_date',
        'low',
        6,
        'legal',
        'rule.no_fixed_date.unknownTitle',
        'rule.no_fixed_date.why',
        [ev('rule.no_fixed_date.evUnknown')],
        ['register_and_fixed_date'],
      );
    }
  }

  // ── Registry & property ───────────────────────────────────────────────────
  if (input.ownerMatchesContract === 'no') {
    push(
      'owner_mismatch',
      'high',
      25,
      'registry',
      'rule.owner_mismatch.title',
      'rule.owner_mismatch.why',
      [ev('rule.owner_mismatch.ev')],
      ['registry_recheck', 'legal_aid'],
    );
  } else if (input.ownerMatchesContract === 'unknown') {
    push(
      'owner_mismatch',
      'unknown',
      3,
      'registry',
      'rule.owner_mismatch.unknownTitle',
      'rule.owner_mismatch.why',
      [ev('rule.owner_mismatch.evUnknown')],
      ['registry_recheck'],
    );
  }

  if (input.registryFresh === 'no') {
    push(
      'registry_stale',
      'medium',
      10,
      'registry',
      'rule.registry_stale.title',
      'rule.registry_stale.why',
      [ev('rule.registry_stale.ev')],
      ['registry_recheck'],
    );
  } else if (input.registryFresh === 'unknown') {
    push(
      'registry_unknown',
      'low',
      5,
      'registry',
      'rule.registry_unknown.title',
      'rule.registry_unknown.why',
      [ev('rule.registry_unknown.ev')],
      ['registry_recheck'],
    );
  }

  if (input.seizureOrAuction === 'yes') {
    push(
      'seizure_or_auction',
      'critical',
      35,
      'registry',
      'rule.seizure_or_auction.title',
      'rule.seizure_or_auction.why',
      [ev('rule.seizure_or_auction.ev')],
      ['registry_recheck', 'legal_aid', 'daily_registry_watch', 'certified_mail'],
    );
  }

  if (input.trustRegistered === 'yes') {
    push(
      'trust_registered',
      'high',
      25,
      'registry',
      'rule.trust_registered.title',
      'rule.trust_registered.why',
      [ev('rule.trust_registered.ev')],
      ['registry_recheck', 'legal_aid'],
    );
  }

  if (input.buildingViolation === 'yes') {
    push(
      'building_violation',
      'medium',
      12,
      'registry',
      'rule.building_violation.title',
      'rule.building_violation.why',
      [ev('rule.building_violation.ev')],
      ['registry_recheck'],
    );
  }

  if (input.taxDelinquent === 'yes' && !d.recovered) {
    push(
      'tax_delinquent',
      'high',
      15,
      'registry',
      'rule.tax_delinquent.title',
      'rule.tax_delinquent.why',
      [ev('rule.tax_delinquent.evYes')],
      ['tax_check'],
    );
  } else if (input.taxDelinquent === 'unknown' && !d.recovered) {
    push(
      'tax_delinquent',
      'unknown',
      4,
      'registry',
      'rule.tax_delinquent.unknownTitle',
      'rule.tax_delinquent.why',
      [ev('rule.tax_delinquent.evUnknown')],
      ['tax_check'],
    );
  }

  // ── Jeonse ratio / senior debt ────────────────────────────────────────────
  if (d.ratio !== null) {
    const ratioVars = {
      ratio: Math.round(d.ratio * 10) / 10,
      depositKrw: input.deposit,
      seniorDebtKrw: input.seniorDebt,
      marketValueKrw: input.marketValue,
      totalKrw: input.deposit + input.seniorDebt,
    };
    const ratioEvidence = [ev('rule.jeonse_ratio.ev', ratioVars)];
    if (d.recovered) {
      push(
        'jeonse_ratio',
        'low',
        4,
        'registry',
        'rule.jeonse_ratio.title',
        'rule.jeonse_ratio.whyHigh',
        ratioEvidence,
        [],
      );
    } else if (d.ratio > 100) {
      push(
        'jeonse_ratio',
        'critical',
        30,
        'registry',
        'rule.jeonse_ratio.title',
        'rule.jeonse_ratio.whyCritical',
        ratioEvidence,
        d.beforeSigning
          ? ['loan_precheck', 'special_clauses']
          : ['registry_recheck', 'apply_guarantee', 'loan_precheck'],
      );
    } else if (d.ratio > 90) {
      push(
        'jeonse_ratio',
        'high',
        20,
        'registry',
        'rule.jeonse_ratio.title',
        'rule.jeonse_ratio.whyHigh',
        ratioEvidence,
        d.beforeSigning
          ? ['loan_precheck', 'special_clauses']
          : ['registry_recheck', 'apply_guarantee'],
      );
    } else if (d.ratio > 80) {
      push(
        'jeonse_ratio',
        'medium',
        10,
        'registry',
        'rule.jeonse_ratio.title',
        'rule.jeonse_ratio.whyMedium',
        ratioEvidence,
        d.beforeSigning ? ['loan_precheck'] : ['registry_recheck', 'apply_guarantee'],
      );
    } else {
      push(
        'ratio_ok',
        'pass',
        0,
        'registry',
        'rule.ratio_ok.title',
        'rule.ratio_ok.why',
        ratioEvidence,
        [],
      );
    }
  } else if (input.seniorDebt > 0 && input.deposit > 0 && !d.recovered) {
    const debtVars = { seniorDebtKrw: input.seniorDebt, depositKrw: input.deposit };
    if (input.seniorDebt >= input.deposit) {
      push(
        'senior_debt',
        'high',
        20,
        'registry',
        'rule.senior_debt.title',
        'rule.senior_debt.why',
        [ev('rule.senior_debt.evHigh', debtVars)],
        ['registry_recheck', 'loan_precheck'],
      );
    } else if (input.seniorDebt >= input.deposit * 0.5) {
      push(
        'senior_debt',
        'medium',
        10,
        'registry',
        'rule.senior_debt.title',
        'rule.senior_debt.why',
        [ev('rule.senior_debt.evMedium', debtVars)],
        ['registry_recheck', 'loan_precheck'],
      );
    }
  }

  // Registry clean pass
  if (
    input.registryFresh === 'yes' &&
    input.ownerMatchesContract === 'yes' &&
    input.trustRegistered === 'no' &&
    input.seizureOrAuction === 'no' &&
    input.buildingViolation === 'no' &&
    input.taxDelinquent === 'no'
  ) {
    push(
      'registry_clean',
      'pass',
      0,
      'registry',
      'rule.registry_clean.title',
      'rule.registry_clean.why',
      [ev('rule.registry_clean.ev')],
      [],
    );
  }

  // ── Guarantee ─────────────────────────────────────────────────────────────
  const hasNamedGuarantee =
    input.guaranteeType !== 'none' && input.guaranteeType !== 'unknown';

  if (
    !hasNamedGuarantee &&
    !d.beforeSigning &&
    !d.signedBeforeMoveIn &&
    !d.depositReturned
  ) {
    push(
      'no_guarantee',
      'medium',
      12,
      'guarantee',
      'rule.no_guarantee.title',
      'rule.no_guarantee.why',
      [ev('rule.no_guarantee.ev')],
      ['apply_guarantee'],
    );
  }

  if (input.deposit > 0 && !d.depositReturned && input.deposit > d.cap) {
    push(
      'guarantee_cap',
      'low',
      8,
      'guarantee',
      'rule.guarantee_cap.title',
      'rule.guarantee_cap.why',
      [ev('rule.guarantee_cap.ev', { depositKrw: input.deposit, capKrw: d.cap })],
      ['apply_guarantee'],
    );
  }

  if (hasNamedGuarantee && input.guaranteeValid === 'no' && !d.recovered) {
    push(
      'guarantee_invalid',
      'high',
      15,
      'guarantee',
      'rule.guarantee_invalid.title',
      'rule.guarantee_invalid.why',
      [ev('rule.guarantee_invalid.ev')],
      input.exemptionNotice === 'yes'
        ? ['guarantee_claim', 'written_confirm_expiry']
        : ['apply_guarantee', 'written_confirm_expiry'],
    );
  }

  if (hasNamedGuarantee && input.guaranteeValid === 'yes' && !d.recovered) {
    push(
      'guarantee_ok',
      'pass',
      0,
      'guarantee',
      'rule.guarantee_ok.title',
      'rule.guarantee_ok.why',
      [ev('rule.guarantee_ok.ev', { type: { i18n: `guaranteeType.${input.guaranteeType}` } })],
      [],
    );
  }

  // ── Lease timeline ────────────────────────────────────────────────────────
  let leaseEnding = false;
  if (!d.depositReturned && d.daysToLeaseEnd !== null && d.daysToLeaseEnd <= 30) {
    leaseEnding = true;
    if (d.daysToLeaseEnd < 0) {
      push(
        'lease_ending',
        'high',
        20,
        'timeline',
        'rule.lease_ending.title',
        'rule.lease_ending.why',
        [ev('rule.lease_ending.evPast', { daysPast: -d.daysToLeaseEnd })],
        ['keep_residence', 'leasehold_order', 'written_confirm_expiry'],
      );
    } else {
      push(
        'lease_ending',
        'medium',
        10,
        'timeline',
        'rule.lease_ending.title',
        'rule.lease_ending.why',
        [ev('rule.lease_ending.evSoon', { days: d.daysToLeaseEnd })],
        ['keep_residence', 'leasehold_order', 'written_confirm_expiry'],
      );
    }
  }

  if (
    !d.depositReturned &&
    (leaseEnding || input.exemptionNotice === 'yes') &&
    (input.landlordResponsive === 'evasive' || input.landlordResponsive === 'no')
  ) {
    push(
      'landlord_unresponsive',
      'medium',
      15,
      'timeline',
      'rule.landlord_unresponsive.title',
      'rule.landlord_unresponsive.why',
      [ev('rule.landlord_unresponsive.ev', { resp: { i18n: `resp.${input.landlordResponsive}` } })],
      ['certified_mail', 'legal_aid'],
    );
  }

  // ── Before-signing safeguards ─────────────────────────────────────────────
  if (d.beforeSigning) {
    const missing = [
      input.clauseMortgageClearance === 'no' ? 'special_clauses.mortgage' : null,
      input.clauseGuaranteeRefund === 'no' ? 'special_clauses.refund' : null,
      input.clauseLandlordChangeNotice === 'no' ? 'special_clauses.notice' : null,
    ].filter((x): x is string => x !== null);
    if (missing.length > 0) {
      push(
        'special_clauses',
        'medium',
        4 * missing.length,
        'contract',
        'rule.special_clauses.title',
        'rule.special_clauses.why',
        [ev('rule.special_clauses.ev', { missing: missing.length, clauses: { i18nList: missing } })],
        ['special_clauses'],
      );
    }
    if (input.loanPrecheck === 'no') {
      push(
        'loan_precheck',
        'medium',
        6,
        'contract',
        'rule.loan_precheck.title',
        'rule.loan_precheck.why',
        [ev('rule.loan_precheck.ev')],
        ['loan_precheck'],
      );
    }
  }

  // ── Pass: protections in place ────────────────────────────────────────────
  if (
    d.afterMoveIn &&
    !d.depositReturned &&
    d.hasOpposability &&
    d.hasPriorityRight &&
    input.exemptionNotice !== 'yes'
  ) {
    push(
      'protections_ok',
      'pass',
      0,
      'legal',
      'rule.protections_ok.title',
      'rule.protections_ok.why',
      [ev('rule.protections_ok.ev')],
      [],
    );
  }

  // ── Score ─────────────────────────────────────────────────────────────────
  const penalties = findings.filter((f) => f.penalty > 0);
  const totalPenalty = penalties.reduce((sum, f) => sum + f.penalty, 0);
  const score = Math.max(0, Math.min(100, Math.round(totalPenalty)));

  let grade: Grade;
  if (d.recovered) grade = 'recovered';
  else if (score >= 70) grade = 'critical';
  else if (score >= 45) grade = 'high';
  else if (score >= 15) grade = 'caution';
  else grade = 'safe';

  // Only the heaviest findings drive the score; unknown findings stay visible but
  // never count as strongly.
  const topFindingIds = [...penalties]
    .sort((a, b) => b.penalty - a.penalty)
    .slice(0, 5)
    .map((f) => f.id);

  const breakdown: Breakdown[] = [];
  for (const f of penalties) {
    const existing = breakdown.find((b) => b.category === f.category);
    if (existing) existing.penalty += f.penalty;
    else breakdown.push({ category: f.category, penalty: f.penalty });
  }
  breakdown.sort((a, b) => b.penalty - a.penalty);

  const counts: Record<Severity, number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    pass: 0,
    unknown: 0,
  };
  for (const f of findings) counts[f.status] += 1;

  return {
    rulesVersion: RULES_VERSION,
    generatedAt: now.toISOString(),
    score,
    grade,
    recovered: d.recovered,
    findings,
    breakdown,
    counts,
    topFindingIds,
    metrics: {
      jeonseRatio: d.ratio === null ? null : Math.round(d.ratio * 10) / 10,
      guaranteeCap: d.cap,
      withinGuaranteeCap: d.withinCap,
      daysToLeaseEnd: d.daysToLeaseEnd,
      daysSinceNotice: d.daysSinceNotice,
      hasOpposability: d.hasOpposability,
      hasPriorityRight: d.hasPriorityRight,
    },
  };
}

/** Build the action plan (ordered actions, documents and the recovery timeline). */
export function buildActionPlan(
  input: AssessmentInput,
  assessment: Assessment,
  now: Date = new Date(),
): ActionPlan {
  const d = derive(input, now);
  const ids = new Set<string>();
  const related = new Map<string, Set<string>>();

  const add = (id: string, findingId?: string) => {
    if (!ACTION_BY_ID[id]) return;
    ids.add(id);
    if (findingId) {
      if (!related.has(id)) related.set(id, new Set());
      related.get(id)!.add(findingId);
    }
  };

  for (const f of assessment.findings) {
    if (f.penalty <= 0) continue;
    for (const actionId of f.actionIds) add(actionId, f.id);
  }

  // Stage-driven plan items.
  if (d.beforeSigning) {
    add('registry_recheck');
    if (input.taxDelinquent !== 'no') add('tax_check');
  }
  if (d.signedBeforeMoveIn) {
    add('registry_recheck');
    add('register_and_fixed_date');
    add('apply_guarantee');
  }
  if (d.recovered) {
    add('finalize_after_approval');
    add('photo_evidence');
    add('watch_registry');
  }
  if (d.depositDue && !d.depositReturned) {
    add('written_confirm_expiry');
  }

  // Always-available maintenance items when the plan is thin.
  if (ids.size < 3) {
    if (d.afterMoveIn && d.hasOpposability && !d.depositReturned) add('maintain_protections');
    if (!d.recovered) add('recheck_before_expiry');
    add('watch_registry');
  }

  const items = [...ids]
    .map((id) => ACTION_BY_ID[id])
    .sort((a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] || a.order - b.order)
    .map((meta, index) => ({
      id: meta.id,
      priority: index + 1,
      urgency: meta.urgency,
      titleKey: meta.titleKey,
      detailKey: meta.detailKey,
      documentKeys: meta.documentIds.map((docId) => `doc.${docId}.label`),
      link: meta.link,
      relatedFindingIds: [...(related.get(meta.id) ?? [])],
    }));

  // Documents: union of the documents the chosen actions need, in catalog order.
  const needed = new Set<string>();
  for (const item of items) {
    const meta = ACTION_BY_ID[item.id];
    for (const docId of meta.documentIds) needed.add(docId);
  }
  if (needed.size === 0) {
    needed.add('registry');
    needed.add('lease_contract');
  }
  const documents: DocumentItem[] = DOC_CATALOG.filter((doc) => needed.has(doc.id)).map((doc) => ({
    id: doc.id,
    labelKey: doc.labelKey,
    whyKey: doc.whyKey,
    whereKey: doc.whereKey,
  }));

  const recovery = buildRecoveryTimeline(input, d);

  return { items, documents, recovery };
}

export function buildRecoveryTimeline(
  input: AssessmentInput,
  d: Derived = derive(input),
): RecoveryTimeline | null {
  if (input.exemptionNotice !== 'yes' && input.stage !== 'exemption_notice') return null;
  const milestones = RECOVERY_MILESTONES.map((m) => {
    const done = m.id === 'notice' ? true : input[m.field!] === 'yes';
    return {
      id: m.id,
      labelKey: `recovery.milestone.${m.id}.label`,
      hintKey: `recovery.milestone.${m.id}.hint`,
      done,
      referenceDay: m.referenceDay,
    };
  });
  return {
    noticeDate: input.noticeDate || null,
    day: d.daysSinceNotice,
    milestones,
    referenceDays: 240,
    referenceTotalInterestKrw: 3_340_800,
  };
}

/** A short deterministic plain-language summary (used for the local narrator). */
export function localNarrative(
  _input: AssessmentInput,
  assessment: Assessment,
  plan: ActionPlan,
  lang: Lang,
  _now: Date = new Date(),
): string {
  const lines: string[] = [];
  lines.push(t(lang, 'llm.narrative.grade', { grade: t(lang, `grade.${assessment.grade}`), score: assessment.score }));
  lines.push(t(lang, `headline.${assessment.grade}`));
  const top = plan.items.slice(0, 3);
  if (top.length === 0) {
    lines.push(t(lang, 'llm.narrative.safe'));
  } else {
    lines.push(t(lang, 'llm.narrative.top'));
    top.forEach((item, i) => {
      lines.push(t(lang, 'llm.narrative.step', { n: i + 1, step: t(lang, item.titleKey) }));
    });
  }
  if (assessment.recovered) {
    lines.push(
      assessment.metrics.daysSinceNotice !== null
        ? t(lang, 'results.recoveredBanner', { day: assessment.metrics.daysSinceNotice })
        : t(lang, 'results.recoveredBannerNoDay'),
    );
  }
  lines.push(t(lang, 'llm.narrative.disclaimer'));
  return lines.join('\n');
}

