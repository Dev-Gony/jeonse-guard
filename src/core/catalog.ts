/**
 * Jeonse Guard — catalog of actions and documents.
 *
 * The assessment engine decides *which* actions apply; this catalog holds their stable
 * identity, their urgency order and the official links. Every item keeps its own
 * i18n keys (see i18n.ts).
 */
import type { Urgency } from './types';

export interface ActionMeta {
  id: string;
  /** Lower numbers sort first within the same urgency band. */
  order: number;
  urgency: Urgency;
  titleKey: string;
  detailKey: string;
  documentIds: string[];
  link?: { labelKey: string; url: string };
}

export interface DocMeta {
  id: string;
  labelKey: string;
  whyKey: string;
  whereKey: string;
}

export const LINKS = {
  iros: { labelKey: 'footer.source.iros', url: 'https://www.iros.go.kr' },
  gov24: { labelKey: 'footer.source.gov24', url: 'https://www.gov.kr' },
  hometax: { labelKey: 'footer.source.hometax', url: 'https://www.hometax.go.kr' },
  wetax: { labelKey: 'footer.source.hometax', url: 'https://www.wetax.go.kr' },
  hug: { labelKey: 'footer.source.hug', url: 'https://www.khug.or.kr' },
  klac: { labelKey: 'footer.source.klac', url: 'https://www.klac.or.kr' },
  scourt: { labelKey: 'footer.source.scourt', url: 'https://www.scourt.go.kr' },
} as const;

export const DOC_CATALOG: DocMeta[] = [
  { id: 'registry', labelKey: 'doc.registry.label', whyKey: 'doc.registry.why', whereKey: 'doc.registry.where' },
  { id: 'building_register', labelKey: 'doc.building_register.label', whyKey: 'doc.building_register.why', whereKey: 'doc.building_register.where' },
  { id: 'lease_contract', labelKey: 'doc.lease_contract.label', whyKey: 'doc.lease_contract.why', whereKey: 'doc.lease_contract.where' },
  { id: 'new_contract', labelKey: 'doc.new_contract.label', whyKey: 'doc.new_contract.why', whereKey: 'doc.new_contract.where' },
  { id: 'corporate_register', labelKey: 'doc.corporate_register.label', whyKey: 'doc.corporate_register.why', whereKey: 'doc.corporate_register.where' },
  { id: 'resident_registration', labelKey: 'doc.resident_registration.label', whyKey: 'doc.resident_registration.why', whereKey: 'doc.resident_registration.where' },
  { id: 'fixed_date_stamp', labelKey: 'doc.fixed_date_stamp.label', whyKey: 'doc.fixed_date_stamp.why', whereKey: 'doc.fixed_date_stamp.where' },
  { id: 'payment_proof', labelKey: 'doc.payment_proof.label', whyKey: 'doc.payment_proof.why', whereKey: 'doc.payment_proof.where' },
  { id: 'bank_statement', labelKey: 'doc.bank_statement.label', whyKey: 'doc.bank_statement.why', whereKey: 'doc.bank_statement.where' },
  { id: 'guarantee_policy', labelKey: 'doc.guarantee_policy.label', whyKey: 'doc.guarantee_policy.why', whereKey: 'doc.guarantee_policy.where' },
  { id: 'exemption_notice', labelKey: 'doc.exemption_notice.label', whyKey: 'doc.exemption_notice.why', whereKey: 'doc.exemption_notice.where' },
  { id: 'certified_mail', labelKey: 'doc.certified_mail.label', whyKey: 'doc.certified_mail.why', whereKey: 'doc.certified_mail.where' },
  { id: 'leasehold_order', labelKey: 'doc.leasehold_order.label', whyKey: 'doc.leasehold_order.why', whereKey: 'doc.leasehold_order.where' },
  { id: 'claim_receipts', labelKey: 'doc.claim_receipts.label', whyKey: 'doc.claim_receipts.why', whereKey: 'doc.claim_receipts.where' },
  { id: 'tax_certificate', labelKey: 'doc.tax_certificate.label', whyKey: 'doc.tax_certificate.why', whereKey: 'doc.tax_certificate.where' },
  { id: 'id_card', labelKey: 'doc.id_card.label', whyKey: 'doc.id_card.why', whereKey: 'doc.id_card.where' },
  { id: 'photo_evidence', labelKey: 'doc.photo_evidence.label', whyKey: 'doc.photo_evidence.why', whereKey: 'doc.photo_evidence.where' },
];

export const DOC_BY_ID: Record<string, DocMeta> = Object.fromEntries(DOC_CATALOG.map((d) => [d.id, d]));

export const ACTION_CATALOG: ActionMeta[] = [
  {
    id: 'keep_residence',
    order: 1,
    urgency: 'now',
    titleKey: 'action.keep_residence.title',
    detailKey: 'action.keep_residence.detail',
    documentIds: ['lease_contract', 'payment_proof'],
  },
  {
    id: 're_register',
    order: 2,
    urgency: 'now',
    titleKey: 'action.re_register.title',
    detailKey: 'action.re_register.detail',
    documentIds: ['id_card', 'resident_registration'],
    link: LINKS.gov24,
  },
  {
    id: 'leasehold_order',
    order: 3,
    urgency: 'now',
    titleKey: 'action.leasehold_order.title',
    detailKey: 'action.leasehold_order.detail',
    documentIds: ['lease_contract', 'new_contract', 'payment_proof', 'resident_registration', 'registry'],
    link: LINKS.scourt,
  },
  {
    id: 'guarantee_claim',
    order: 4,
    urgency: 'now',
    titleKey: 'action.guarantee_claim.title',
    detailKey: 'action.guarantee_claim.detail',
    documentIds: ['guarantee_policy', 'exemption_notice', 'leasehold_order', 'payment_proof', 'claim_receipts'],
    link: LINKS.hug,
  },
  {
    id: 'certified_mail',
    order: 6,
    urgency: 'now',
    titleKey: 'action.certified_mail.title',
    detailKey: 'action.certified_mail.detail',
    documentIds: ['certified_mail', 'lease_contract'],
  },
  {
    id: 'legal_aid',
    order: 7,
    urgency: 'now',
    titleKey: 'action.legal_aid.title',
    detailKey: 'action.legal_aid.detail',
    documentIds: ['registry', 'lease_contract'],
    link: LINKS.klac,
  },
  {
    id: 'guarantee_transfer',
    order: 5,
    urgency: 'now',
    titleKey: 'action.guarantee_transfer.title',
    detailKey: 'action.guarantee_transfer.detail',
    documentIds: ['new_contract', 'corporate_register', 'guarantee_policy'],
    link: LINKS.hug,
  },
  {
    id: 'get_new_contract',
    order: 9,
    urgency: 'soon',
    titleKey: 'action.get_new_contract.title',
    detailKey: 'action.get_new_contract.detail',
    documentIds: ['lease_contract', 'new_contract', 'corporate_register'],
  },
  {
    id: 'registry_recheck',
    order: 10,
    urgency: 'soon',
    titleKey: 'action.registry_recheck.title',
    detailKey: 'action.registry_recheck.detail',
    documentIds: ['registry', 'building_register'],
    link: LINKS.iros,
  },
  {
    id: 'tax_check',
    order: 11,
    urgency: 'soon',
    titleKey: 'action.tax_check.title',
    detailKey: 'action.tax_check.detail',
    documentIds: ['tax_certificate'],
    link: LINKS.hometax,
  },
  {
    id: 'register_and_fixed_date',
    order: 12,
    urgency: 'soon',
    titleKey: 'action.register_and_fixed_date.title',
    detailKey: 'action.register_and_fixed_date.detail',
    documentIds: ['resident_registration', 'fixed_date_stamp'],
    link: LINKS.gov24,
  },
  {
    id: 'apply_guarantee',
    order: 13,
    urgency: 'before_expiry',
    titleKey: 'action.apply_guarantee.title',
    detailKey: 'action.apply_guarantee.detail',
    documentIds: ['guarantee_policy'],
    link: LINKS.hug,
  },
  {
    id: 'special_clauses',
    order: 8,
    urgency: 'now',
    titleKey: 'action.special_clauses.title',
    detailKey: 'action.special_clauses.detail',
    documentIds: ['lease_contract'],
  },
  {
    id: 'loan_precheck',
    order: 14,
    urgency: 'soon',
    titleKey: 'action.loan_precheck.title',
    detailKey: 'action.loan_precheck.detail',
    documentIds: ['bank_statement'],
  },
  {
    id: 'written_confirm_expiry',
    order: 15,
    urgency: 'before_expiry',
    titleKey: 'action.written_confirm_expiry.title',
    detailKey: 'action.written_confirm_expiry.detail',
    documentIds: ['guarantee_policy', 'lease_contract'],
    link: LINKS.hug,
  },
  {
    id: 'photo_evidence',
    order: 17,
    urgency: 'maintain',
    titleKey: 'action.photo_evidence.title',
    detailKey: 'action.photo_evidence.detail',
    documentIds: ['photo_evidence', 'claim_receipts'],
  },
  {
    id: 'keep_interest_records',
    order: 18,
    urgency: 'maintain',
    titleKey: 'action.keep_interest_records.title',
    detailKey: 'action.keep_interest_records.detail',
    documentIds: ['bank_statement'],
  },
  {
    id: 'daily_registry_watch',
    order: 19,
    urgency: 'maintain',
    titleKey: 'action.daily_registry_watch.title',
    detailKey: 'action.daily_registry_watch.detail',
    documentIds: ['registry'],
    link: LINKS.iros,
  },
  {
    id: 'finalize_after_approval',
    order: 16,
    urgency: 'maintain',
    titleKey: 'action.finalize_after_approval.title',
    detailKey: 'action.finalize_after_approval.detail',
    documentIds: ['guarantee_policy', 'leasehold_order', 'bank_statement'],
  },
  {
    id: 'maintain_protections',
    order: 20,
    urgency: 'maintain',
    titleKey: 'action.maintain_protections.title',
    detailKey: 'action.maintain_protections.detail',
    documentIds: ['resident_registration', 'fixed_date_stamp'],
  },
  {
    id: 'recheck_before_expiry',
    order: 21,
    urgency: 'before_expiry',
    titleKey: 'action.recheck_before_expiry.title',
    detailKey: 'action.recheck_before_expiry.detail',
    documentIds: ['registry', 'guarantee_policy'],
  },
  {
    id: 'watch_registry',
    order: 22,
    urgency: 'maintain',
    titleKey: 'action.watch_registry.title',
    detailKey: 'action.watch_registry.detail',
    documentIds: ['registry'],
    link: LINKS.iros,
  },
];

export const ACTION_BY_ID: Record<string, ActionMeta> = Object.fromEntries(
  ACTION_CATALOG.map((a) => [a.id, a]),
);

export const URGENCY_RANK: Record<Urgency, number> = {
  now: 0,
  soon: 1,
  before_expiry: 2,
  maintain: 3,
};
