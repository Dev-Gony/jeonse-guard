/**
 * Jeonse Guard — shared domain types.
 *
 * The engine is deterministic and pure: the same inputs and "now" always produce the
 * same assessment. Nothing here touches the network or the DOM.
 */

export type Lang = 'en' | 'ko';

export type YesNoUnknown = 'yes' | 'no' | 'unknown';

/** Where the tenant is in the lease lifecycle. */
export type ContractStage =
  | 'before_signing'
  | 'signed_before_movein'
  | 'moved_in'
  | 'deposit_due'
  | 'exemption_notice';

export type LandlordType = 'individual' | 'corporation' | 'trust' | 'public' | 'unknown';

/** Ownership change after the lease started. */
export type LandlordChange = 'no' | 'corporation' | 'trust' | 'other' | 'unknown';

export type GuaranteeType =
  | 'hug_return'
  | 'hug_loan'
  | 'hf'
  | 'sgi'
  | 'other'
  | 'none'
  | 'unknown';

export type HousingType = 'apartment' | 'villa' | 'officetel' | 'detached' | 'other' | 'unknown';

export type Responsiveness = 'yes' | 'evasive' | 'no' | 'unknown';

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'pass' | 'unknown';

export type Category = 'legal' | 'guarantee' | 'registry' | 'contract' | 'timeline';

export type Grade = 'safe' | 'caution' | 'high' | 'critical' | 'recovered';

/**
 * Everything the tenant tells Jeonse Guard. Deliberately contains **no personal
 * identifiers**: no name, address, phone number, account number or landlord name.
 * Only contract facts, amounts, dates and yes/no/not-sure statuses.
 */
export interface AssessmentInput {
  /** Lease lifecycle stage. */
  stage: ContractStage;
  /** True when the property is in the Seoul capital area (수도권). Used for HUG caps. */
  capitalArea: boolean;
  /** Deposit in KRW (전세보증금). */
  deposit: number;
  /** Estimated market value in KRW. 0 or missing means "not checked". */
  marketValue: number;
  /** Total senior debt — mortgages, provisional seizures and other prior claims (채권최고액 합계) in KRW. */
  seniorDebt: number;
  housingType: HousingType;

  // Landlord and registry
  landlordType: LandlordType;
  landlordChanged: LandlordChange;
  /** Registry extract (등기부등본) read within the last 7 days. */
  registryFresh: YesNoUnknown;
  /** Registered owner matches the person/entity who signed the lease. */
  ownerMatchesContract: YesNoUnknown;
  /** The property is registered under a trust (신탁 등기). */
  trustRegistered: YesNoUnknown;
  /** Provisional seizure, auction commencement, or similar in the registry. */
  seizureOrAuction: YesNoUnknown;
  /** Building register shows an illegal/unauthorised building or non-residential use. */
  buildingViolation: YesNoUnknown;
  /** Landlord has unpaid national/local taxes (납세증명서 check). */
  taxDelinquent: YesNoUnknown;

  // Tenant protections
  /** Move-in report (전입신고) filed. */
  moveInReported: YesNoUnknown;
  /** Fixed date (확정일자) obtained. */
  fixedDate: YesNoUnknown;
  /** The tenant's resident registration is still at the property. */
  residentAtProperty: YesNoUnknown;
  /** Deposit has been returned in full. */
  depositReturned: YesNoUnknown;

  // Guarantee
  guaranteeType: GuaranteeType;
  /** The guarantee is currently valid and in force. */
  guaranteeValid: YesNoUnknown;
  /** Received a guarantee-performance exemption notice (보증이행 면책 통보). */
  exemptionNotice: YesNoUnknown;
  /** ISO date (YYYY-MM-DD) the exemption notice arrived, when known. */
  noticeDate: string;

  // Lease timing and landlord communication
  /** ISO date the lease ends. */
  leaseEndDate: string;
  landlordResponsive: Responsiveness;

  // Before-signing special clauses
  clauseMortgageClearance: YesNoUnknown;
  clauseGuaranteeRefund: YesNoUnknown;
  clauseLandlordChangeNotice: YesNoUnknown;
  loanPrecheck: YesNoUnknown;

  // Recovery milestones (when an exemption notice arrived)
  reRegistered: YesNoUnknown;
  leaseholdOrder: YesNoUnknown;
  guaranteeReapplied: YesNoUnknown;
  guaranteeApproved: YesNoUnknown;
}

export type ScenarioId = 'safe' | 'corporation_change' | 'exemption_crisis';

export type VarValue = string | number | { i18n: string } | { i18nList: string[] };

/** A localized text reference: an i18n key plus optional substitutions. */
export interface EvidencePart {
  key: string;
  vars?: Record<string, VarValue>;
}

export interface Finding {
  id: string;
  status: Severity;
  /** Risk points this finding adds to the score (0 for pass/unknown). */
  penalty: number;
  category: Category;
  titleKey: string;
  whyKey: string;
  evidence: EvidencePart[];
  /** Action ids this finding triggers in the action plan. */
  actionIds: string[];
}

export interface Breakdown {
  category: Category;
  penalty: number;
}

export interface Assessment {
  rulesVersion: string;
  generatedAt: string;
  score: number;
  grade: Grade;
  recovered: boolean;
  findings: Finding[];
  breakdown: Breakdown[];
  counts: Record<Severity, number>;
  /** Ids of the findings that drive the score, worst first. */
  topFindingIds: string[];
  /** Key figures the UI shows next to the score. */
  metrics: {
    jeonseRatio: number | null;
    guaranteeCap: number;
    withinGuaranteeCap: boolean | null;
    daysToLeaseEnd: number | null;
    daysSinceNotice: number | null;
    hasOpposability: boolean;
    hasPriorityRight: boolean;
  };
}

export type Urgency = 'now' | 'soon' | 'before_expiry' | 'maintain';

export interface ActionItem {
  id: string;
  priority: number;
  urgency: Urgency;
  titleKey: string;
  detailKey: string;
  /** I18n keys of documents this action needs. */
  documentKeys: string[];
  link?: { labelKey: string; url: string };
  relatedFindingIds: string[];
}

export interface DocumentItem {
  id: string;
  labelKey: string;
  whyKey: string;
  whereKey: string;
}

export interface RecoveryMilestone {
  id: string;
  labelKey: string;
  hintKey: string;
  done: boolean;
  /** Day offset from the notice date, when the reference timeline gives one. */
  referenceDay: number | null;
}

export interface RecoveryTimeline {
  noticeDate: string | null;
  day: number | null;
  milestones: RecoveryMilestone[];
  /** The real-world reference case that inspired the playbook. */
  referenceDays: 240;
  referenceTotalInterestKrw: 3340800;
}

export interface ActionPlan {
  items: ActionItem[];
  documents: DocumentItem[];
  recovery: RecoveryTimeline | null;
}

export interface SavedState {
  version: number;
  inputs: AssessmentInput;
  scenarioId: ScenarioId | null;
  checkedActions: string[];
  checkedDocs: string[];
  updatedAt: string;
  lang?: Lang;
}

export interface ReportBundle {
  json: string;
  markdown: string;
  filenameBase: string;
}
