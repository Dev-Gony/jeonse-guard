/**
 * Jeonse Guard — English (default) and Korean text.
 *
 * The engine emits keys, never prose. Everything the user reads goes through `t()`.
 * Variables named `*Krw` are formatted as Korean currency, `*Pct` as percentages and
 * `*Days` as a day count.
 */
import type { Lang, VarValue } from './types';

type Dict = Record<string, string>;

const en: Dict = {
  // ── Common ────────────────────────────────────────────────────────────────
  'common.yes': 'Yes',
  'common.no': 'No',
  'common.unknown': 'Not sure',
  'common.next': 'Next',
  'common.back': 'Back',
  'common.close': 'Close',
  'common.optional': 'optional',
  'common.days': 'days',
  'common.day': 'Day',
  'common.dayShort': 'D+{n}',

  // ── App frame ─────────────────────────────────────────────────────────────
  'app.title': 'Jeonse Guard',
  'app.tagline': 'Jeonse safety inspection agent',
  'app.heroTitle': 'Check your jeonse before the contract — and if the guarantee fails, know exactly what to do next.',
  'app.heroLead':
    'A 2-minute inspection across the registry, landlord, guarantee, and tenant protections. You get a risk score, the legal reason behind each flag, a prioritized action plan and the documents you need. Everything runs in your browser; no sign-in, no personal data.',
  'app.badgePrivate': 'Runs locally · no sign-in',
  'app.badgeAgentic': 'Open Agentic Web · agent-callable',
  'app.disclaimerShort':
    'General information only — not legal advice. Rules and guarantee terms change; confirm with HUG, the registry, or a lawyer.',
  'nav.checklist': 'Inspection',
  'nav.results': 'Result & plan',
  'nav.plan': 'Action plan',
  'nav.assistant': 'Ask the agent',
  'lang.label': 'Language',
  'lang.en': 'English',
  'lang.ko': '한국어',

  // ── Scenarios ─────────────────────────────────────────────────────────────
  'scenario.label': 'Try a sample scenario',
  'scenario.safe.name': 'Clean lease',
  'scenario.safe.desc': 'Moved in, registry clean, HUG guarantee in force, move-in report and fixed date done.',
  'scenario.corporation_change.name': 'Landlord changed to a corporation',
  'scenario.corporation_change.desc': 'Ownership moved to a company after move-in. The guarantee and the lease must be transferred.',
  'scenario.exemption_crisis.name': 'Exemption crisis — the D+240 path',
  'scenario.exemption_crisis.desc': 'An exemption notice arrived after moving out. Shows the recovery playbook that took a real tenant 240 days.',
  'scenario.loaded': 'Scenario loaded: {name}',
  'scenario.reset': 'Start over',
  'scenario.resetConfirm': 'Clear the form and start over?',

  // ── Stages, enums ─────────────────────────────────────────────────────────
  'stage.label': 'Where are you now?',
  'stage.before_signing': 'Before signing the contract',
  'stage.signed_before_movein': 'Signed, before move-in',
  'stage.moved_in': 'Moved in',
  'stage.deposit_due': 'Lease ending / deposit due back',
  'stage.exemption_notice': 'Received an exemption notice (면책 통보)',

  'landlordType.individual': 'Individual',
  'landlordType.corporation': 'Corporation',
  'landlordType.trust': 'Trust company',
  'landlordType.public': 'Public / institutional',
  'landlordType.unknown': 'Not sure',

  'landlordChange.no': 'No change',
  'landlordChange.corporation': 'Changed to a corporation',
  'landlordChange.trust': 'Changed to a trust',
  'landlordChange.other': 'Changed to another owner',
  'landlordChange.unknown': 'Not sure',
  'changeShort.corporation': 'a corporation',
  'changeShort.trust': 'a trust',
  'changeShort.other': 'another owner',

  'guaranteeType.hug_return': 'HUG deposit-return guarantee (전세보증금반환보증)',
  'guaranteeType.hug_loan': 'HUG guarantee on the jeonse loan (전세자금대출 보증)',
  'guaranteeType.hf': 'HF (주택금융공사)',
  'guaranteeType.sgi': 'SGI / other insurer',
  'guaranteeType.other': 'Other guarantee',
  'guaranteeType.none': 'No guarantee',
  'guaranteeType.unknown': 'Not sure',

  'housing.apartment': 'Apartment',
  'housing.villa': 'Villa / multi-family house (빌라·다세대)',
  'housing.officetel': 'Residential officetel',
  'housing.detached': 'Detached / multi-household',
  'housing.other': 'Other',
  'housing.unknown': 'Not sure',

  'resp.yes': 'Responsive',
  'resp.evasive': 'Evasive / keeps redirecting',
  'resp.no': 'Not answering at all',
  'resp.unknown': 'Not sure',

  // ── Form fields ───────────────────────────────────────────────────────────
  'form.title': 'Contract checklist',
  'form.subtitle': 'Answer what you know. "Not sure" is a valid answer — it becomes a verification task.',
  'form.section.context': 'Contract basics',
  'form.section.registry': 'Registry, building & landlord',
  'form.section.protection': 'Tenant protections',
  'form.section.guarantee': 'Guarantee & notices',
  'form.section.timeline': 'Lease timeline & landlord',
  'form.section.contract': 'Before-signing safeguards',
  'form.section.recovery': 'Recovery progress (after an exemption notice)',
  'form.section.recoveryHint': 'Check each step as you complete it. The score and the plan update instantly.',
  'form.amountHint': 'Amounts in Korean won. Privacy: everything stays in this browser — no names, addresses or account numbers are asked for.',
  'form.privacyNote': 'This form never asks for your name, address, phone number or account details.',

  'field.stage.help': 'The checks and the action plan change with the stage.',
  'field.capitalArea.label': 'Property in the Seoul capital area (수도권)?',
  'field.capitalArea.help': 'HUG’s deposit cap is higher in the capital area (illustrative: ₩700M vs ₩500M elsewhere).',
  'field.deposit.label': 'Deposit (전세보증금)',
  'field.deposit.help': 'The jeonse deposit you paid or are about to pay.',
  'field.marketValue.label': 'Estimated market value',
  'field.marketValue.help': 'Leave 0 if you have not checked. If set, the jeonse ratio is calculated precisely.',
  'field.seniorDebt.label': 'Senior debt (mortgages, seizures)',
  'field.seniorDebt.help': 'Total of mortgages (채권최고액) and any seizure on the registry, plus other prior claims.',
  'field.housingType.label': 'Housing type',
  'field.housingType.help': 'Zero-rate guarantee products cover housing only; residential use matters.',
  'field.landlordType.label': 'Who is the landlord on the contract?',
  'field.landlordType.help': 'If it is a corporation, check the corporate registry (법인등기부) and who has authority to sign.',
  'field.landlordChanged.label': 'Has the owner changed since you moved in?',
  'field.landlordChanged.help': 'Look at 갑구 of the registry: ownership changes are listed there.',
  'field.registryFresh.label': 'Registry extract read in the last 7 days?',
  'field.registryFresh.help': 'Pull a fresh copy from 인터넷등기소; a registry older than a week proves nothing today.',
  'field.ownerMatchesContract.label': 'Does the registered owner match the landlord who signed?',
  'field.ownerMatchesContract.help': 'Check the name on 갑구 against the contract and the ID / corporate registry.',
  'field.trustRegistered.label': 'Is the property registered under a trust (신탁)?',
  'field.trustRegistered.help': 'A trust registration means the trustee acts for the property; a lease with the beneficiary alone needs care.',
  'field.seizureOrAuction.label': 'Provisional seizure, auction or similar in the registry?',
  'field.seizureOrAuction.help': 'Look for 가압류, 압류, 경매개시결정 in 갑구.',
  'field.buildingViolation.label': 'Building register shows a violation or non-residential use?',
  'field.buildingViolation.help': 'Check 건축물대장 on 정부24: 위반건축물 mark and 용도가 주택인지.',
  'field.taxDelinquent.label': 'Landlord has unpaid taxes?',
  'field.taxDelinquent.help': 'Ask for a 납세증명서 (홈택스/위택스) and check the 안심전세 app.',
  'field.moveInReported.label': 'Move-in report (전입신고) filed?',
  'field.moveInReported.help': 'This is what gives you opposability (대항력) to keep the deposit against later buyers.',
  'field.fixedDate.label': 'Fixed date (확정일자) obtained?',
  'field.fixedDate.help': 'The fixed date sets your priority over other creditors.',
  'field.residentAtProperty.label': 'Is your resident registration still at the property?',
  'field.residentAtProperty.help': 'Moving your 주민등록 out (or losing actual residence) can end opposability while the deposit is unpaid.',
  'field.depositReturned.label': 'Has the deposit been returned in full?',
  'field.depositReturned.help': 'Select "Yes" only after the money is in your account.',
  'field.guaranteeType.label': 'Which guarantee do you have?',
  'field.guaranteeType.help': 'HUG return guarantee, HUG loan guarantee, HF, SGI or none.',
  'field.guaranteeValid.label': 'Is the guarantee valid and in force right now?',
  'field.guaranteeValid.help': 'A guarantee can lapse on an ownership change, expiry, or after an exemption notice.',
  'field.exemptionNotice.label': 'Received a guarantee exemption notice (보증이행 면책 통보)?',
  'field.exemptionNotice.help': 'HUG (or the guarantor) told you it has no obligation to pay. This is a critical signal.',
  'field.noticeDate.label': 'Date the notice arrived',
  'field.noticeDate.help': 'Used to count D+ days against the reference timeline.',
  'field.leaseEndDate.label': 'Lease end date',
  'field.leaseEndDate.help': 'The date on the contract. If it has passed and the deposit is unpaid, you are in the deposit-due phase.',
  'field.landlordResponsive.label': 'How is the landlord responding about the deposit?',
  'field.landlordResponsive.help': 'Evasive replies or a new contact person every time are a warning sign.',
  'field.clauseMortgageClearance.label': 'Clause: mortgage cleared before the balance is paid',
  'field.clauseMortgageClearance.help': '"잔금 전 근저당 말소" — without it, a loan can be registered right before you pay.',
  'field.clauseGuaranteeRefund.label': 'Clause: contract cancelled and deposit refunded if guarantee/loan is refused',
  'field.clauseGuaranteeRefund.help': '"보증보험·대출 불가 시 계약 해제 및 계약금 반환".',
  'field.clauseLandlordChangeNotice.label': 'Clause: succession and notice when the landlord changes',
  'field.clauseLandlordChangeNotice.help': '"임대인 변경 시 보증 승계·통지" — so a change cannot silently drop your guarantee.',
  'field.loanPrecheck.label': 'Loan eligibility pre-checked before signing?',
  'field.loanPrecheck.help': 'A pre-check (가심사) with the bank and HUG before the contract saves the deposit.',
  'field.reRegistered.label': 'Re-registered your residence at the property (재전입)',
  'field.reRegistered.help': 'While the deposit is unpaid and the old door code still works, you can move your 주민등록 back without a new lease. Ask a lawyer before trying.',
  'field.leaseholdOrder.label': 'Leasehold registration order filed or completed (임차권등기명령)',
  'field.leaseholdOrder.help': 'A court order registered on the property keeps opposability even after you move out. Takes about 3 weeks and one more week if the owner does not collect the notice.',
  'field.guaranteeReapplied.label': 'HUG guarantee performance claimed (보증이행 청구)',
  'field.guaranteeReapplied.help': 'Apply after 1 month from lease end, and within 3 months of the guarantee accident. Bring copies of everything.',
  'field.guaranteeApproved.label': 'HUG approved the claim in full (전액 승인)',
  'field.guaranteeApproved.help': 'In the reference case the approval came at D+240 and the deposit was paid to the loan bank.',

  // ── Grades and headlines ──────────────────────────────────────────────────
  'grade.safe': 'Low risk',
  'grade.caution': 'Caution',
  'grade.high': 'High risk',
  'grade.critical': 'Critical',
  'grade.recovered': 'Recovered',
  'grade.safe.short': 'Safe',
  'grade.caution.short': 'Caution',
  'grade.high.short': 'High',
  'grade.critical.short': 'Critical',
  'grade.recovered.short': 'Recovered',
  'headline.safe': 'Your protections are in place. Re-check the registry before expiry.',
  'headline.caution': 'A few gaps are open. Close them before the lease end date.',
  'headline.high': 'Real risk is present. Act on the items below now.',
  'headline.critical': 'Critical risk. The deposit is exposed — follow the action plan in order.',
  'headline.recovered': 'Recovered. Keep the documents and confirm the payout reached the loan bank.',

  // ── Results UI ────────────────────────────────────────────────────────────
  'results.title': 'Inspection result',
  'results.empty': 'Load a sample scenario or fill in the checklist to see your risk score and action plan.',
  'results.score': 'Risk score',
  'results.scoreOutOf': 'out of 100',
  'results.metric.jeonseRatio': 'Jeonse ratio',
  'results.metric.jeonseRatioNa': 'Market value not checked',
  'results.metric.cap': 'HUG deposit cap',
  'results.metric.withinCap': 'Within the cap',
  'results.metric.overCap': 'Above the cap',
  'results.metric.opposability': 'Opposability (대항력)',
  'results.metric.priority': 'Priority right (확정일자)',
  'results.metric.yes': 'Held',
  'results.metric.no': 'At risk',
  'results.metric.daysToLeaseEnd': 'Days to lease end',
  'results.metric.pastDue': '{n} days past the end',
  'results.metric.daysSinceNotice': 'Days since the notice',
  'results.topActions': 'Do these first',
  'results.breakdown': 'Where the points come from',
  'results.findings': 'Findings ({n})',
  'results.finding.pass': 'OK',
  'results.finding.unknown': 'Unknown',
  'results.evidence': 'What we saw',
  'results.why': 'Why it matters',
  'results.showPassed': 'Show {n} checks that passed',
  'results.hidePassed': 'Hide passed checks',
  'results.recoveredBanner':
    'Recovered at D+{day}. The reference case reached full approval at D+240 after paying ₩3,340,800 in loan interest. Keep every document.',
  'results.recoveredBannerNoDay': 'Recovered. Keep every document and confirm the payout reached the loan bank.',
  'results.updatedAt': 'Saved locally · updated {when}',
  'results.localSaved': 'Saved in this browser',
  'results.disclaimerTitle': 'Not legal advice',

  // ── Categories ────────────────────────────────────────────────────────────
  'cat.legal': 'Opposability & residence',
  'cat.guarantee': 'Guarantee',
  'cat.registry': 'Registry & property',
  'cat.contract': 'Contract',
  'cat.timeline': 'Timeline & landlord',

  // ── Rules ─────────────────────────────────────────────────────────────────
  'rule.exemption_notice.title': 'Guarantee exemption notice received',
  'rule.exemption_notice.why':
    'Once the guarantor says it will not perform (면책), the guarantee stops being a backstop. The job now is to restore your legal protections, register a leasehold order if needed, and file the performance claim inside the statutory window.',
  'rule.exemption_notice.ev': 'Notice recorded {noticeDate} · D+{day} since the notice',
  'rule.exemption_notice.evNoDate': 'Exemption notice recorded',

  'rule.landlord_changed.title': 'Landlord changed: {change}',
  'rule.landlord_changed.unknownTitle': 'Ownership change not confirmed yet',
  'rule.landlord_changed.why':
    'An ownership change does not erase an existing lease or your opposability, but the new owner is now your landlord. Your guarantee and loan do not transfer by themselves — you must ask HUG and the bank to complete succession. “You don’t need to do anything” is not true.',
  'rule.landlord_changed.ev': 'Registry ownership moved: {change}',
  'rule.landlord_changed.evUnknown': 'Ownership change since move-in: not sure',

  'rule.corporate_landlord.title': 'Landlord is a corporation',
  'rule.corporate_landlord.why':
    'With a corporate landlord, check the corporate registry (법인등기부), the representative’s authority and the corporate seal. Keep a contract in the corporation’s name.',
  'rule.corporate_landlord.ev': 'Landlord type: corporation',

  'rule.resident_moved_out.title': 'Resident registration is not at the property while the deposit is unpaid',
  'rule.resident_moved_out.why':
    'Opposability (대항력) normally ends when you move out and transfer your 주민등록. While the deposit is unpaid, do not move your resident registration out and do not hand back the keys. If you already moved out, a re-registration (재전입) or a leasehold registration order (임차권등기명령) may restore protection — check the door code still works and act fast.',
  'rule.resident_moved_out.ev': 'Resident registration not at the property · deposit not returned',

  'rule.no_move_in_report.title': 'No move-in report on record',
  'rule.no_move_in_report.unknownTitle': 'Move-in report not confirmed yet',
  'rule.no_move_in_report.why':
    'The move-in report (전입신고) plus actual residence is what makes the lease effective against later buyers. File it on the balance day, never later than you can help.',
  'rule.no_move_in_report.ev': 'Move-in report: not filed',
  'rule.no_move_in_report.evUnknown': 'Move-in report: not sure',

  'rule.no_fixed_date.title': 'No fixed date obtained',
  'rule.no_fixed_date.unknownTitle': 'Fixed date not confirmed yet',
  'rule.no_fixed_date.why':
    'A fixed date (확정일자) gives you priority over other creditors in the order of registration. Get it at the 주민센터 on the same day as the move-in report (with a leasehold registration order it becomes less relevant).',
  'rule.no_fixed_date.ev': 'Fixed date: not obtained · deposit not returned',
  'rule.no_fixed_date.evUnknown': 'Fixed date: not sure · deposit not returned',

  'rule.owner_mismatch.title': 'Registered owner does not match the person who signed',
  'rule.owner_mismatch.unknownTitle': 'Registered owner not yet compared with the contract',
  'rule.owner_mismatch.why':
    'A lease signed with someone other than the registered owner may not bind the owner. Stop payments, check authority (power of attorney, corporate register), and confirm with the registry or a lawyer.',
  'rule.owner_mismatch.ev': 'Owner on registry ≠ landlord on contract',
  'rule.owner_mismatch.evUnknown': 'Owner on registry not compared with the contract yet',

  'rule.registry_stale.title': 'Registry extract is not recent',
  'rule.registry_stale.why':
    'Mortgages, seizures and ownership changes appear on the registry without notice. Pull a fresh extract (인터넷등기소) within 7 days of any payment, and again on the balance day.',
  'rule.registry_stale.ev': 'Registry extract read more than 7 days ago',

  'rule.registry_unknown.title': 'Registry not checked recently',
  'rule.registry_unknown.why':
    'If you have not looked at the registry in the last 7 days, you do not know what is registered now. Pull a fresh extract today.',
  'rule.registry_unknown.ev': 'Registry recency: not sure',

  'rule.seizure_or_auction.title': 'Seizure, provisional seizure or auction in the registry',
  'rule.seizure_or_auction.why':
    'A provisional seizure (가압류) or auction commencement (경매개시결정) means other creditors are already moving on the property. Your deposit may be at the back of the queue. Get legal help and check the registry daily.',
  'rule.seizure_or_auction.ev': 'Registry shows a seizure/auction entry',

  'rule.trust_registered.title': 'Property registered under a trust (신탁)',
  'rule.trust_registered.why':
    'When a property is in trust, the trustee (신탁회사) owns it and must consent to the lease. A lease signed with the beneficiary alone may be unenforceable. Check the trust register (신탁원부) and get the trustee’s written consent.',
  'rule.trust_registered.ev': 'Trust registration present',

  'rule.building_violation.title': 'Building register shows a violation or non-residential use',
  'rule.building_violation.why':
    'Illegal buildings (위반건축물) and non-residential units can be refused by guarantee products and complicate eviction. Check 건축물대장 on 정부24.',
  'rule.building_violation.ev': 'Building register: violation or non-residential use',

  'rule.tax_delinquent.title': 'Landlord tax arrears',
  'rule.tax_delinquent.unknownTitle': 'Tax arrears not checked yet',
  'rule.tax_delinquent.why':
    'Unpaid national and local taxes become claims that can take priority over your deposit. Ask for a 납세증명서 and check the 안심전세 app before signing.',
  'rule.tax_delinquent.evYes': 'Landlord has unpaid taxes',
  'rule.tax_delinquent.evUnknown': 'Tax arrears not checked yet',

  'rule.jeonse_ratio.title': 'Jeonse ratio is {ratio}%',
  'rule.jeonse_ratio.whyCritical':
    'Deposit plus senior debt exceeds the market value — a “gap” (깡통전세) where the property cannot cover the claims. Walk away unless the price or debt changes.',
  'rule.jeonse_ratio.whyHigh':
    'At this ratio, a small price fall or a new mortgage puts your deposit behind the claims. Renegotiate or reconsider.',
  'rule.jeonse_ratio.whyMedium':
    'The buffer is thin. Keep the ratio below 80% and re-check before the balance day.',
  'rule.jeonse_ratio.ev': 'Deposit {depositKrw} + senior debt {seniorDebtKrw} = {totalKrw} against a market value of {marketValueKrw} ({ratio}%)',

  'rule.senior_debt.title': 'Senior debt is large compared with the deposit',
  'rule.senior_debt.why':
    'Mortgages and seizures are repaid before you. Without an accurate market value we compare them to the deposit: when the debt approach or exceed the deposit, the property is unlikely to cover both.',
  'rule.senior_debt.evHigh': 'Senior debt {seniorDebtKrw} ≥ deposit {depositKrw}',
  'rule.senior_debt.evMedium': 'Senior debt {seniorDebtKrw} is at least half of the deposit {depositKrw}',

  'rule.no_guarantee.title': 'No deposit guarantee',
  'rule.no_guarantee.why':
    'A deposit-return guarantee (전세보증금반환보증) is the backstop if the landlord does not pay. Apply to HUG or HF after you have the move-in report and fixed date — and treat a refusal as a signal to reconsider the contract.',
  'rule.no_guarantee.ev': 'Guarantee: none or unknown',

  'rule.guarantee_cap.title': 'Deposit is above the HUG cap',
  'rule.guarantee_cap.why':
    'HUG’s deposit-return guarantee has a maximum deposit (illustrative: ₩700M in the capital area, ₩500M elsewhere) and a jeonse-ratio limit. Above it, HUG cannot back you; check HF or another product.',
  'rule.guarantee_cap.ev': 'Deposit {depositKrw} vs cap {capKrw}',

  'rule.guarantee_invalid.title': 'Guarantee is not currently valid',
  'rule.guarantee_invalid.why':
    'A guarantee that lapsed (on expiry, an ownership change or an exemption notice) no longer protects the deposit. Contact the guarantor to see whether it can be restored or claimed.',
  'rule.guarantee_invalid.ev': 'Guarantee validity: no',

  'rule.lease_ending.title': 'Lease is ending with the deposit unpaid',
  'rule.lease_ending.why':
    'At the end of the lease, do not move out or move your resident registration before the deposit is in your account. Ask HUG and the bank in writing what happens at expiry, and start the leasehold-order and claim steps first.',
  'rule.lease_ending.evSoon': 'Lease ends in {days} days · deposit not returned',
  'rule.lease_ending.evPast': 'Lease ended {daysPast} days ago · deposit not returned',

  'rule.landlord_unresponsive.title': 'Landlord is not responding about the deposit',
  'rule.landlord_unresponsive.why':
    'Evasive replies, a new contact person every time, or no answer near expiry are a warning sign. Put every request in a certified mail (내용증명) and keep the receipts.',
  'rule.landlord_unresponsive.ev': 'Landlord response: {resp}',

  'rule.special_clauses.title': 'Missing protective special clauses ({missing} of 3)',
  'rule.special_clauses.why':
    'Before signing, add: (1) mortgage cleared before the balance; (2) contract cancelled and deposit refunded if a guarantee or loan is refused; (3) succession and notice when the landlord changes. Re-read the registry on the balance day.',
  'rule.special_clauses.ev': 'Missing: {clauses}',
  'special_clauses.mortgage': 'mortgage cleared before the balance',
  'special_clauses.refund': 'refund if guarantee/loan refused',
  'special_clauses.notice': 'succession and notice on landlord change',

  'rule.loan_precheck.title': 'Loan eligibility not pre-checked',
  'rule.loan_precheck.why':
    'Get a pre-check (가심사) from the bank and HUG before signing. In the reference case the loan limit — not the tenant — decided which homes were possible.',
  'rule.loan_precheck.ev': 'Loan pre-check: no',

  'rule.protections_ok.title': 'Opposability and fixed date are in place',
  'rule.protections_ok.why':
    'Move-in report plus actual residence (대항력) and a fixed date (확정일자) are the core protections of a jeonse tenant. Keep your resident registration at the property until the deposit is back.',
  'rule.protections_ok.ev': 'Move-in report · fixed date · resident registration at the property',

  'rule.registry_clean.title': 'Registry checks passed',
  'rule.registry_clean.why': 'Fresh registry, owner matches, no trust registration, seizure or auction entry.',
  'rule.registry_clean.ev': 'Registry read recently · owner matches · no trust, seizure or auction',

  'rule.guarantee_ok.title': 'Guarantee is in force',
  'rule.guarantee_ok.why':
    'The guarantee is valid now. Remember it only works while your protections (opposability / leasehold registration) are kept: never move out before the deposit is paid.',
  'rule.guarantee_ok.ev': 'Guarantee type: {type} · valid',

  'rule.ratio_ok.title': 'Jeonse ratio is healthy ({ratio}%)',
  'rule.ratio_ok.why': 'Deposit plus senior debt stays comfortably below the market value.',
  'rule.ratio_ok.ev': 'Deposit {depositKrw} + senior debt {seniorDebtKrw} against {marketValueKrw} ({ratio}%)',

  'rule.deposit_returned.title': 'Deposit returned in full',
  'rule.deposit_returned.why': 'The deposit is back in your account. Close out the leasehold registration and keep the records.',
  'rule.deposit_returned.ev': 'Deposit returned: yes',

  'rule.leasehold_order.title': 'Leasehold registration order completed',
  'rule.leasehold_order.why': 'The order preserves your opposability and priority even after you move out. Keep the decision letter.',
  'rule.leasehold_order.ev': '임차권등기명령: completed',

  'rule.re_registered.title': 'Residence re-registered at the property',
  'rule.re_registered.why': 'Re-registering (재전입) restores the base of opposability. Keep proof of the date and actual residence.',
  'rule.re_registered.ev': '재전입: done',

  'rule.guarantee_reapplied.title': 'Guarantee performance claim filed',
  'rule.guarantee_reapplied.why': 'The claim is in. Follow up by email so there is a written record, and keep copies of everything you submitted.',
  'rule.guarantee_reapplied.ev': '보증이행 청구: filed',

  // ── Actions ───────────────────────────────────────────────────────────────
  'action.keep_residence.title': 'Do not move out or move your resident registration yet',
  'action.keep_residence.detail':
    'Until the deposit is in your account, keep your 주민등록 at the property and do not hand back the keys or the door code. Moving out first is the single most common way tenants lose their guarantee.',
  'action.re_register.title': 'Re-register your residence at the property (재전입)',
  'action.re_register.detail':
    'If you already moved out and the deposit is unpaid, check whether the old door code still opens. If it does, move back in (even a mattress and a rice cooker), and re-register at the 주민센터. A lawyer in the reference case advised exactly this: while the deposit is unpaid, re-registration can be done without a new lease. Ask a lawyer or 대한법률구조공단 before acting.',
  'action.leasehold_order.title': 'File a leasehold registration order (임차권등기명령)',
  'action.leasehold_order.detail':
    'The district court can order a registration that keeps your opposability and priority after you move out. It took about 3 weeks in the reference case, plus a week when the owner did not collect the notice. Bring both the old contract and the new owner’s contract if the landlord changed.',
  'action.guarantee_claim.title': 'File the HUG guarantee performance claim (보증이행 청구)',
  'action.guarantee_claim.detail':
    'Apply after 1 month from lease end, and within 3 months of the guarantee accident. Send everything in copies of 2–3 sets, photograph each page, and keep every receipt. In the reference case the approval came at D+240 and paid the deposit in full to the loan bank.',
  'action.certified_mail.title': 'Send a certified mail (내용증명) demanding the deposit',
  'action.certified_mail.detail':
    'A 내용증명 needs three copies (sender, post office, file). It creates a dated record and often brings the landlord to the table. Keep every receipt.',
  'action.legal_aid.title': 'Get free legal help (대한법률구조공단, 132)',
  'action.legal_aid.detail':
    'Consultation is free for eligible tenants. If the first branch is booked for weeks, ask another branch — in the reference case a nearby branch had a slot the next day.',
  'action.guarantee_transfer.title': 'Transfer the guarantee and loan to the new owner',
  'action.guarantee_transfer.detail':
    'Take the new lease contract in the new owner’s name and the corporate register to HUG and the bank and complete guarantee succession / assignment of claims. Do not accept “there is nothing you need to do”.',
  'action.get_new_contract.title': 'Get a lease contract in the new owner’s name',
  'action.get_new_contract.detail':
    'Keep both the old contract and the new one. The court and HUG will ask for both when the landlord has changed.',
  'action.registry_recheck.title': 'Pull a fresh registry extract and building register',
  'action.registry_recheck.detail':
    'Check 갑구 (ownership, seizure, auction), 을구 (mortgages) and 건축물대장 (violation, residential use). Do it today, then again before any payment.',
  'action.tax_check.title': 'Check the landlord’s tax arrears',
  'action.tax_check.detail':
    'Ask for a 납세증명서, check 홈택스/위택스 and the 안심전세 app. Unpaid taxes can rank ahead of your deposit.',
  'action.register_and_fixed_date.title': 'File the move-in report and get a fixed date on the balance day',
  'action.register_and_fixed_date.detail':
    'Go to the 주민센터 the same day you pay the balance: move-in report (전입신고) and fixed date (확정일자) together. Keep the stamps and the resident registration certificate.',
  'action.apply_guarantee.title': 'Apply for a deposit-return guarantee (HUG / HF)',
  'action.apply_guarantee.detail':
    'Apply as soon as you have the move-in report and fixed date. If the guarantee is refused, treat that as a signal the contract is too risky.',
  'action.special_clauses.title': 'Add the three protective special clauses',
  'action.special_clauses.detail':
    'Before signing: (1) “잔금 전 근저당 말소”; (2) “보증보험·대출 불가 시 계약 해제 및 계약금 반환”; (3) “임대인 변경 시 보증 승계·통지”. Also re-read the registry on the balance day.',
  'action.loan_precheck.title': 'Get a loan eligibility pre-check',
  'action.loan_precheck.detail':
    'Ask the bank and HUG for a pre-check (가심사) before signing. The loan limit is usually the tightest constraint, not the deposit.',
  'action.written_confirm_expiry.title': 'Confirm the expiry procedure in writing, 3+ months ahead',
  'action.written_confirm_expiry.detail':
    'Ask HUG and the bank in writing what happens at expiry: renewal, automatic release, or a performance claim. Do not rely on a phone call.',
  'action.photo_evidence.title': 'Photograph and duplicate every document you submit',
  'action.photo_evidence.detail':
    'In the reference case HUG repeatedly asked again for documents it had already received. Keep 2–3 copies of everything and note the date of each submission.',
  'action.keep_interest_records.title': 'Keep paying or recording the loan interest',
  'action.keep_interest_records.detail':
    'While the claim is pending the loan stays yours and interest accrues (₩13,920 a day in the reference case; ₩3,340,800 over 240 days). Ask the bank about deferral and keep every statement.',
  'action.daily_registry_watch.title': 'Open the registry extract daily while in dispute',
  'action.daily_registry_watch.detail':
    'Check that the owner is not registering new rights over the property. It takes one minute a day.',
  'action.finalize_after_approval.title': 'Close out after approval',
  'action.finalize_after_approval.detail':
    'Confirm the payout reached the loan bank, keep the approval and decision letters, and check whether the leasehold registration is released.',
  'action.maintain_protections.title': 'Keep your protections in place until the deposit is back',
  'action.maintain_protections.detail':
    'Your move-in report, fixed date and resident registration are working together. Do not move your resident registration or hand over the keys before the deposit arrives.',
  'action.recheck_before_expiry.title': 'Re-check the registry and confirm the expiry plan',
  'action.recheck_before_expiry.detail':
    'At least 3 months before the lease ends, pull a fresh registry extract and ask HUG and the bank in writing what happens at expiry.',
  'action.watch_registry.title': 'Re-check the registry every few months',
  'action.watch_registry.detail':
    'Set a reminder to pull the registry extract and check for new mortgages, seizures or ownership changes.',

  // ── Documents ─────────────────────────────────────────────────────────────
  'doc.registry.label': 'Registry extract (등기부등본)',
  'doc.registry.why': 'Shows ownership (갑구), mortgages and liens (을구), seizure and auction entries.',
  'doc.registry.where': '인터넷등기소 (iros.go.kr)',
  'doc.building_register.label': 'Building register (건축물대장)',
  'doc.building_register.why': 'Shows illegal-building marks and whether the use is residential.',
  'doc.building_register.where': '정부24 (gov.kr)',
  'doc.lease_contract.label': 'Original lease contract (임대차계약서)',
  'doc.lease_contract.why': 'The court and HUG ask for it; keep the original and copies.',
  'doc.lease_contract.where': 'Your file · landlord',
  'doc.new_contract.label': 'Lease contract in the new owner’s name',
  'doc.new_contract.why': 'A landlord change needs a contract in the new owner’s name; keep both contracts.',
  'doc.new_contract.where': 'New landlord · corporate officer',
  'doc.corporate_register.label': 'Corporate registry & power of attorney (법인등기부등본·위임장)',
  'doc.corporate_register.why': 'Shows who can act for the corporate landlord and with what seal.',
  'doc.corporate_register.where': '인터넷등기소 · landlord',
  'doc.resident_registration.label': 'Resident registration certificate (주민등록등본)',
  'doc.resident_registration.why': 'Proves where you live and the date the move-in report took effect.',
  'doc.resident_registration.where': '주민센터 · 정부24',
  'doc.fixed_date_stamp.label': 'Fixed-date confirmation (확정일자부)',
  'doc.fixed_date_stamp.why': 'Proves the date you get priority over other creditors.',
  'doc.fixed_date_stamp.where': '주민센터',
  'doc.payment_proof.label': 'Deposit payment proof & loan statements',
  'doc.payment_proof.why': 'Bank transfers, receipt, loan account statements and interest payments.',
  'doc.payment_proof.where': 'Your bank',
  'doc.guarantee_policy.label': 'Guarantee certificate & policy (보증서·약관)',
  'doc.guarantee_policy.why': 'Shows the guarantee type, period and exclusions (면책 사유).',
  'doc.guarantee_policy.where': 'HUG · HF · insurer',
  'doc.exemption_notice.label': 'Exemption notice (보증이행 면책 통보서)',
  'doc.exemption_notice.why': 'The notice that says the guarantor will not perform — the clock starts here.',
  'doc.exemption_notice.where': 'HUG · insurer',
  'doc.certified_mail.label': 'Certified mail, 3 copies (내용증명 3부)',
  'doc.certified_mail.why': 'Sender copy, post office receipt and file copy; it dates your demand.',
  'doc.certified_mail.where': 'Post office',
  'doc.leasehold_order.label': 'Leasehold order application & decision (임차권등기명령 신청서·결정문)',
  'doc.leasehold_order.why': 'Shows the court order that preserves opposability after move-out.',
  'doc.leasehold_order.where': 'District court (법원) · 등기소',
  'doc.claim_receipts.label': 'Copies of everything sent to HUG (2–3 sets)',
  'doc.claim_receipts.why': 'HUG may ask again for documents it already received; keep copies and dates.',
  'doc.claim_receipts.where': 'Your file',
  'doc.tax_certificate.label': 'Landlord tax payment certificate (납세증명서)',
  'doc.tax_certificate.why': 'Shows unpaid national and local taxes that could rank ahead of you.',
  'doc.tax_certificate.where': '홈택스 · 위택스 · landlord',
  'doc.id_card.label': 'ID card (신분증)',
  'doc.id_card.why': 'Needed at the 주민센터, court and HUG counters.',
  'doc.id_card.where': 'Your wallet',
  'doc.photo_evidence.label': 'Photos of submitted documents',
  'doc.photo_evidence.why': 'Photograph every page you submit and note the date and counter.',
  'doc.photo_evidence.where': 'Your phone',
  'doc.bank_statement.label': 'Loan account record',
  'doc.bank_statement.why': 'Shows overdue interest and the final payout to the loan bank.',
  'doc.bank_statement.where': 'Your bank',

  // ── Urgency ───────────────────────────────────────────────────────────────
  'urgency.now': 'Do now',
  'urgency.soon': 'Next',
  'urgency.before_expiry': 'Before expiry',
  'urgency.maintain': 'Keep doing',
  'plan.title': 'Action plan',
  'plan.subtitle': 'Ordered by urgency. Check items off as you go — progress is saved in this browser.',
  'plan.documents': 'Documents checklist',
  'plan.documentsSubtitle': 'What to collect and where to get it.',
  'plan.stepDone': 'Done',
  'plan.link': 'Open',
  'plan.checkedOf': '{done} of {total} done',

  // ── Recovery timeline ─────────────────────────────────────────────────────
  'recovery.title': 'Recovery timeline — the D+240 path',
  'recovery.subtitle':
    'A real tenant’s case: an exemption notice, a re-registration, a leasehold order and a log — D+240 full approval. Mark each step you complete on the right.',
  'recovery.day': 'D+{day}',
  'recovery.dayUnknown': 'Notice date not entered',
  'recovery.noticeDate': 'Notice date',
  'recovery.reference': 'Reference case: 240 days · ₩3,340,800 interest paid · deposit paid in full to the loan bank',
  'recovery.milestone.notice.label': 'Exemption notice received',
  'recovery.milestone.notice.hint': 'Day 0 — the clock starts. Secure the evidence pack.',
  'recovery.milestone.re_registered.label': 'Re-registered residence (재전입)',
  'recovery.milestone.re_registered.hint': 'Restores opposability while the old door code still works.',
  'recovery.milestone.leasehold_order.label': 'Leasehold order completed (임차권등기명령)',
  'recovery.milestone.leasehold_order.hint': 'About 3 weeks at court, plus a week if the owner does not collect the notice.',
  'recovery.milestone.guarantee_reapplied.label': 'Guarantee performance claim filed (보증이행 청구)',
  'recovery.milestone.guarantee_reapplied.hint': 'After 1 month from lease end, within 3 months of the guarantee accident.',
  'recovery.milestone.guarantee_approved.label': 'Full approval (전액 승인)',
  'recovery.milestone.guarantee_approved.hint': 'The deposit is paid to the loan bank; keep every document.',
  'recovery.daysShort': 'D+{n}',

  // ── Export ────────────────────────────────────────────────────────────────
  'export.title': 'Export your report',
  'export.subtitle': 'Your inputs stay on this device. Download a copy for a lawyer, the court or HUG.',
  'export.json': 'Download JSON',
  'export.markdown': 'Download Markdown',
  'export.copy': 'Copy summary',
  'export.copied': 'Copied to clipboard',
  'export.done': 'Downloaded {name}',
  'export.reportTitle': 'Jeonse Guard — Jeonse safety report',
  'export.generated': 'Generated {when}',
  'export.disclaimer': 'Jeonse Guard provides general information, not legal advice. Verify with HUG, the registry, or a lawyer.',
  'report.col.status': 'Status',
  'report.col.finding': 'Finding',
  'report.col.evidence': 'Evidence',

  // ── Assistant (Open Agentic Web) ──────────────────────────────────────────
  'assistant.kicker': 'Open Agentic Web',
  'assistant.title': 'Ask Jeonse Guard',
  'assistant.lead':
    'This chat is the site’s published agent network running in your browser. It can read this checklist, run the risk assessment, build the action plan and load a sample scenario — through the same functions the page uses (website_* tools).',
  'assistant.note':
    'Your messages and this page’s checklist data go to the LLM provider you choose in AI model settings. The site has no server and pays for no model: bring your own key (Otari, OpenRouter or another provider). Nothing irreversible can run — all actions only read or change this browser’s checklist.',
  'assistant.statusConnecting': 'Connecting the assistant… If this message stays, the assistant could not load. You can still use the page directly.',
  'assistant.statusNeedKey': 'The assistant needs your own AI provider key. Add it in AI model settings below.',
  'assistant.statusReady': 'Assistant connected. Ask in English or Korean.',
  'assistant.statusFailed': 'The assistant could not load. You can still use the page directly.',
  'assistant.ways': 'How other agents can use it',
  'assistant.manifest': 'Agent manifest',
  'assistant.network': 'Network definition',
  'assistant.discovery': 'Agent card / MCP metadata',
  'assistant.copyCmd': 'Copy check command',
  'assistant.demoPrompt1': 'Is my current checklist risky? What should I do first?',
  'assistant.demoPrompt2': 'Load the exemption crisis scenario and explain the D+240 recovery path.',
  'assistant.demoPrompt3': 'I just re-registered my residence. Update the checklist and re-assess.',

  // ── LLM adapter ───────────────────────────────────────────────────────────
  'llm.title': 'Plain-language explanation',
  'llm.subtitle': 'Deterministic summary first — it works offline with no key.',
  'llm.localLabel': 'Local summary',
  'llm.byokSummary': 'Bring your own LLM (optional)',
  'llm.provider': 'Provider',
  'llm.provider.otari': 'Otari (OpenAI-compatible)',
  'llm.provider.openrouter': 'OpenRouter',
  'llm.provider.custom': 'Custom OpenAI-compatible endpoint',
  'llm.baseUrl': 'Base URL',
  'llm.model': 'Model',
  'llm.key': 'API key',
  'llm.keyHint': 'Kept in this tab only (sessionStorage). Sent only to the provider you chose.',
  'llm.generate': 'Generate explanation',
  'llm.generating': 'Asking the model…',
  'llm.resultTitle': 'Model explanation',
  'llm.fallbackNote': 'The model call failed ({error}). Showing the local summary instead.',
  'llm.needKey': 'Enter an API key to generate a model explanation.',
  'llm.errorHttp': 'HTTP {status}',
  'llm.errorNetwork': 'network error',
  'llm.errorEmpty': 'empty response',
  'llm.narrative.title': 'What this means for you',
  'llm.narrative.grade': 'Risk level: {grade} ({score}/100).',
  'llm.narrative.top': 'Do first:',
  'llm.narrative.step': '{n}. {step}',
  'llm.narrative.safe': 'No high-risk finding is open. Keep the protections in place and re-check the registry before expiry.',
  'llm.narrative.disclaimer': 'This summary is general information, not legal advice.',

  // ── Footer ────────────────────────────────────────────────────────────────
  'footer.built': 'Jeonse Guard · an open agentic website for the Open Agentic Web Challenge',
  'footer.builtNote': 'No backend. Browser-only runtime, BYOK inference, agent-callable site actions.',
  'footer.sources': 'Official starting points',
  'footer.source.hug': 'HUG (khug.or.kr)',
  'footer.source.iros': '인터넷등기소 (iros.go.kr)',
  'footer.source.gov24': '정부24 (gov.kr)',
  'footer.source.klac': '대한법률구조공단 (klac.or.kr)',
  'footer.source.scourt': '대법원 전자민원센터 (scourt.go.kr)',
  'footer.source.hometax': '홈택스 (hometax.go.kr)',
  'footer.privacy': 'Privacy: this page stores the checklist in localStorage on your device. No analytics, no cookies, no server.',
  'footer.disclaimer':
    'Jeonse Guard is general information, not legal advice or a guarantee of any outcome. Rules, caps and guarantee terms change; confirm current terms with HUG, HF, the registry, or a lawyer.',
};

const ko: Dict = {
  'common.yes': '예',
  'common.no': '아니요',
  'common.unknown': '모르겠음',
  'common.next': '다음',
  'common.back': '이전',
  'common.close': '닫기',
  'common.optional': '선택',
  'common.days': '일',
  'common.day': '일차',
  'common.dayShort': 'D+{n}',

  'app.title': 'Jeonse Guard',
  'app.tagline': '전세 안전 점검 에이전트',
  'app.heroTitle': '계약 전에 전세를 점검하고, 보증이 막혔다면 지금 무엇을 해야 할지 순서대로 안내합니다.',
  'app.heroLead':
    '등기·임대인·보증·임차인 보호장치를 2분 만에 점검해 위험 점수, 항목별 법적 이유, 급한 순서의 액션 플랜과 준비 서류를 보여 줍니다. 모든 계산은 브라우저에서 실행되며 로그인도 개인정보 입력도 없습니다.',
  'app.badgePrivate': '로컬 실행 · 로그인 없음',
  'app.badgeAgentic': 'Open Agentic Web · 에이전트 호출 가능',
  'app.disclaimerShort':
    '일반 안내이며 법률 자문이 아닙니다. 제도와 보증 약관은 바뀌므로 HUG·등기소·변호사에게 최신 조건을 확인하세요.',
  'nav.checklist': '점검표',
  'nav.results': '결과·액션 플랜',
  'nav.plan': '액션 플랜',
  'nav.assistant': '에이전트에게 묻기',
  'lang.label': '언어',
  'lang.en': 'English',
  'lang.ko': '한국어',

  'scenario.label': '샘플 시나리오 불러오기',
  'scenario.safe.name': '안전한 전세',
  'scenario.safe.desc': '입주·전입신고·확정일자 완료, 등기 깨끗, HUG 보증 유효.',
  'scenario.corporation_change.name': '임대인 법인 변경 주의',
  'scenario.corporation_change.desc': '입주 후 소유권이 법인으로 넘어갔습니다. 보증 승계와 계약서를 챙겨야 합니다.',
  'scenario.exemption_crisis.name': '면책 위기 — D+240 회복 경로',
  'scenario.exemption_crisis.desc': '이사한 뒤 면책 통보를 받은 상태. 실제 임차인이 240일 만에 전액 승인받은 회복 절차를 보여 줍니다.',
  'scenario.loaded': '시나리오 불러옴: {name}',
  'scenario.reset': '처음부터',
  'scenario.resetConfirm': '입력한 내용을 지우고 처음부터 시작할까요?',

  'stage.label': '지금 어느 단계인가요?',
  'stage.before_signing': '계약하기 전',
  'stage.signed_before_movein': '계약 완료 · 입주 전',
  'stage.moved_in': '입주 완료',
  'stage.deposit_due': '계약 만료 · 보증금 반환 시기',
  'stage.exemption_notice': '보증 면책 통보 받음',

  'landlordType.individual': '개인',
  'landlordType.corporation': '법인',
  'landlordType.trust': '신탁회사',
  'landlordType.public': '공공·기관',
  'landlordType.unknown': '모르겠음',

  'landlordChange.no': '변경 없음',
  'landlordChange.corporation': '법인으로 변경',
  'landlordChange.trust': '신탁으로 변경',
  'landlordChange.other': '다른 소유주로 변경',
  'landlordChange.unknown': '모르겠음',
  'changeShort.corporation': '법인',
  'changeShort.trust': '신탁',
  'changeShort.other': '다른 소유주',

  'guaranteeType.hug_return': 'HUG 전세보증금반환보증',
  'guaranteeType.hug_loan': 'HUG 전세자금대출 보증',
  'guaranteeType.hf': 'HF (주택금융공사)',
  'guaranteeType.sgi': 'SGI 등 보험사',
  'guaranteeType.other': '기타 보증',
  'guaranteeType.none': '보증 없음',
  'guaranteeType.unknown': '모르겠음',

  'housing.apartment': '아파트',
  'housing.villa': '빌라·다세대',
  'housing.officetel': '주거용 오피스텔',
  'housing.detached': '단독·다가구',
  'housing.other': '기타',
  'housing.unknown': '모르겠음',

  'resp.yes': '연락·응대 잘 됨',
  'resp.evasive': '계속 다른 담당자만 소개·회피',
  'resp.no': '아예 연락 안 됨',
  'resp.unknown': '모르겠음',

  'form.title': '계약 점검표',
  'form.subtitle': '아는 것만 답하세요. "모르겠음"도 괜찮은 답입니다 — 확인해야 할 항목으로 바뀝니다.',
  'form.section.context': '계약 기본 정보',
  'form.section.registry': '등기·건축물·임대인',
  'form.section.protection': '임차인 보호장치',
  'form.section.guarantee': '보증과 통보',
  'form.section.timeline': '계약 일정과 임대인 응대',
  'form.section.contract': '계약 전 안전장치',
  'form.section.recovery': '회복 진행 상황 (면책 통보 이후)',
  'form.section.recoveryHint': '완료한 단계를 체크하세요. 점수와 플랜이 바로 바뀝니다.',
  'form.amountHint': '금액은 원 단위입니다. 개인정보 보호: 이름·주소·전화번호·계좌번호는 묻지 않으며 모든 내용은 이 브라우저에만 저장됩니다.',
  'form.privacyNote': '이 점검표는 이름·주소·전화번호·계좌번호를 묻지 않습니다.',

  'field.stage.help': '단계에 따라 점검 항목과 액션 플랜이 달라집니다.',
  'field.capitalArea.label': '수도권(서울·경기·인천) 물건인가요?',
  'field.capitalArea.help': 'HUG 보증금 한도가 수도권에서 더 높습니다(참고: 수도권 7억 / 지방 5억).',
  'field.deposit.label': '보증금 (전세보증금)',
  'field.deposit.help': '지급했거나 지급할 전세보증금.',
  'field.marketValue.label': '시세 추정액',
  'field.marketValue.help': '확인하지 않았으면 0으로 두세요. 입력하면 전세가율을 정확히 계산합니다.',
  'field.seniorDebt.label': '선순위 채권 (근저당·가압류)',
  'field.seniorDebt.help': '등기부 을구의 근저당 채권최고액과 갑구의 가압류 등 선순위 채권 합계.',
  'field.housingType.label': '주택 유형',
  'field.housingType.help': '보증 상품은 주택과 주거 용도만 취급합니다.',
  'field.landlordType.label': '계약 상대 임대인은 누구인가요?',
  'field.landlordType.help': '법인이면 법인등기부와 계약 권한(대표자·인감)을 확인하세요.',
  'field.landlordChanged.label': '입주 이후 소유주가 바뀌었나요?',
  'field.landlordChanged.help': '등기부 갑구에서 소유권 이전을 확인하세요.',
  'field.registryFresh.label': '최근 7일 내 등기부등본을 뗐나요?',
  'field.registryFresh.help': '일주일 지난 등기부등본은 오늘을 증명하지 못합니다. 인터넷등기소에서 새로 떼세요.',
  'field.ownerMatchesContract.label': '등기된 소유주와 계약한 임대인이 같은가요?',
  'field.ownerMatchesContract.help': '갑구의 이름과 계약서·신분증·법인등기부를 대조하세요.',
  'field.trustRegistered.label': '신탁 등기가 되어 있나요?',
  'field.trustRegistered.help': '신탁 물건은 수탁자(신탁회사)가 소유자입니다. 수탁자 동의 없는 계약은 위험합니다.',
  'field.seizureOrAuction.label': '등기에 가압류·경매개시결정이 있나요?',
  'field.seizureOrAuction.help': '갑구에서 가압류, 압류, 경매개시결정을 확인하세요.',
  'field.buildingViolation.label': '건축물대장에 위반건축물 표시나 주택 외 용도가 있나요?',
  'field.buildingViolation.help': '정부24에서 건축물대장을 확인하세요: 위반건축물 표시, 용도가 주택인지.',
  'field.taxDelinquent.label': '임대인에게 세금 체납이 있나요?',
  'field.taxDelinquent.help': '납세증명서(홈택스·위택스)를 받아 보고 안심전세 앱에서도 확인하세요.',
  'field.moveInReported.label': '전입신고를 했나요?',
  'field.moveInReported.help': '전입신고와 실제 거주가 있어야 뒤에 오는 매수인에게 대항력이 생깁니다.',
  'field.fixedDate.label': '확정일자를 받았나요?',
  'field.fixedDate.help': '확정일자는 다른 채권자보다 먼저 변제받을 순위를 정해 줍니다.',
  'field.residentAtProperty.label': '주민등록이 아직 그 집에 있나요?',
  'field.residentAtProperty.help': '보증금을 못 받은 상태에서 주민등록을 옮기면 대항력이 사라질 수 있습니다.',
  'field.depositReturned.label': '보증금을 전액 돌려받았나요?',
  'field.depositReturned.help': '입금을 확인한 뒤에만 "예"를 선택하세요.',
  'field.guaranteeType.label': '어떤 보증이 있나요?',
  'field.guaranteeType.help': 'HUG 전세보증금반환보증, HUG 전세자금대출 보증, HF, SGI, 또는 없음.',
  'field.guaranteeValid.label': '지금 보증이 유효한가요?',
  'field.guaranteeValid.help': '소유권 변경, 기간 만료, 면책 통보 뒤에는 보증이 끊길 수 있습니다.',
  'field.exemptionNotice.label': '보증이행 면책 통보를 받았나요?',
  'field.exemptionNotice.help': 'HUG(또는 보증기관)가 "보증이행 의무가 없다"고 알려 온 상태입니다.',
  'field.noticeDate.label': '통보를 받은 날짜',
  'field.noticeDate.help': 'D+ 일수를 세어 D+240 기준 일정과 비교합니다.',
  'field.leaseEndDate.label': '계약 만료일',
  'field.leaseEndDate.help': '계약서상 만료일. 지났는데 보증금을 못 받았으면 반환 시기입니다.',
  'field.landlordResponsive.label': '보증금 반환에 대한 임대인 응대는?',
  'field.landlordResponsive.help': '매번 다른 담당자를 소개하거나 연락이 끊기는 것은 경고 신호입니다.',
  'field.clauseMortgageClearance.label': '특약: 잔금 전 근저당 말소',
  'field.clauseMortgageClearance.help': '"잔금 전 근저당 말소" — 없으면 잔금 직전에 근저당이 생길 수 있습니다.',
  'field.clauseGuaranteeRefund.label': '특약: 보증보험·대출 불가 시 계약 해제 및 계약금 반환',
  'field.clauseGuaranteeRefund.help': '"보증보험·대출 불가 시 계약 해제 및 계약금 반환".',
  'field.clauseLandlordChangeNotice.label': '특약: 임대인 변경 시 보증 승계·통지',
  'field.clauseLandlordChangeNotice.help': '"임대인 변경 시 보증 승계·통지" — 임대인이 바뀌어도 보증이 끊기지 않게 합니다.',
  'field.loanPrecheck.label': '계약 전에 대출 가능 여부를 가심사 받았나요?',
  'field.loanPrecheck.help': '은행·HUG 가심사로 한도와 보증 가능 여부를 먼저 확인하세요.',
  'field.reRegistered.label': '그 집으로 재전입했습니다',
  'field.reRegistered.help': '보증금을 못 받았고 예전 비밀번호가 아직 열린다면 새 계약서 없이도 재전입이 가능합니다. 실행 전 변호사에게 확인하세요.',
  'field.leaseholdOrder.label': '임차권등기명령을 신청·완료했습니다',
  'field.leaseholdOrder.help': '법원 결정으로 등기하면 이사 후에도 대항력·우선변제권이 유지됩니다. 약 3주, 임대인이 통지를 받지 않으면 1주 더 걸립니다.',
  'field.guaranteeReapplied.label': 'HUG 보증이행을 청구했습니다',
  'field.guaranteeReapplied.help': '계약 종료 후 1개월이 지난 뒤, 보증사고일부터 3개월 안에 신청하세요. 서류는 2~3부로 준비하세요.',
  'field.guaranteeApproved.label': 'HUG 전액 승인을 받았습니다',
  'field.guaranteeApproved.help': '실제 사례는 D+240에 전액 승인되어 대출 은행으로 보증금이 지급됐습니다.',

  'grade.safe': '낮은 위험',
  'grade.caution': '주의',
  'grade.high': '위험',
  'grade.critical': '긴급',
  'grade.recovered': '회복 완료',
  'grade.safe.short': '안전',
  'grade.caution.short': '주의',
  'grade.high.short': '위험',
  'grade.critical.short': '긴급',
  'grade.recovered.short': '회복',
  'headline.safe': '보호장치가 갖춰져 있습니다. 만료 전에 등기를 다시 확인하세요.',
  'headline.caution': '몇 가지 빈틈이 있습니다. 계약 만료 전에 막으세요.',
  'headline.high': '실질적인 위험이 있습니다. 아래 항목을 지금 처리하세요.',
  'headline.critical': '긴급합니다. 보증금이 위태롭습니다 — 액션 플랜을 순서대로 따르세요.',
  'headline.recovered': '회복했습니다. 서류를 보관하고 대출 은행으로 입금됐는지 확인하세요.',

  'results.title': '점검 결과',
  'results.empty': '샘플 시나리오를 불러오거나 점검표를 채우면 위험 점수와 액션 플랜이 나옵니다.',
  'results.score': '위험 점수',
  'results.scoreOutOf': '/ 100',
  'results.metric.jeonseRatio': '전세가율',
  'results.metric.jeonseRatioNa': '시세 미확인',
  'results.metric.cap': 'HUG 보증금 한도',
  'results.metric.withinCap': '한도 이내',
  'results.metric.overCap': '한도 초과',
  'results.metric.opposability': '대항력',
  'results.metric.priority': '우선변제권(확정일자)',
  'results.metric.yes': '유지',
  'results.metric.no': '상실 위험',
  'results.metric.daysToLeaseEnd': '만료까지',
  'results.metric.pastDue': '만료 후 {n}일 지남',
  'results.metric.daysSinceNotice': '통보 후',
  'results.topActions': '먼저 할 일',
  'results.breakdown': '점수 구성',
  'results.findings': '발견 항목 ({n})',
  'results.finding.pass': '통과',
  'results.finding.unknown': '미확인',
  'results.evidence': '확인한 내용',
  'results.why': '왜 중요한가',
  'results.showPassed': '통과한 점검 {n}개 보기',
  'results.hidePassed': '통과 항목 숨기기',
  'results.recoveredBanner':
    'D+{day} 회복 완료. 실제 기준 사례는 대출 이자 3,340,800원을 내며 D+240에 전액 승인됐습니다. 모든 서류를 보관하세요.',
  'results.recoveredBannerNoDay': '회복 완료. 모든 서류를 보관하고 대출 은행으로 입금됐는지 확인하세요.',
  'results.updatedAt': '로컬 저장됨 · {when} 갱신',
  'results.localSaved': '이 브라우저에 저장됨',
  'results.disclaimerTitle': '법률 자문이 아닙니다',

  'cat.legal': '대항력·거주',
  'cat.guarantee': '보증',
  'cat.registry': '등기·물건',
  'cat.contract': '계약',
  'cat.timeline': '일정·임대인',

  'rule.exemption_notice.title': '보증 면책 통보를 받음',
  'rule.exemption_notice.why':
    '보증기관이 보증이행을 하지 않겠다(면책)고 하면 보증은 더 이상 안전망이 아닙니다. 지금부터는 대항력·우선변제권을 되살리고, 필요하면 임차권등기명령을 걸고, 법정 기한 안에 보증이행을 청구하는 일이 핵심입니다.',
  'rule.exemption_notice.ev': '{noticeDate} 통보 기록 · 통보 후 D+{day}',
  'rule.exemption_notice.evNoDate': '면책 통보 기록됨',

  'rule.landlord_changed.title': '임대인이 바뀜: {change}',
  'rule.landlord_changed.unknownTitle': '소유권 변동 여부 아직 미확인',
  'rule.landlord_changed.why':
    '소유권이 바뀌어도 기존 임대차와 대항력이 자동으로 사라지지는 않지만, 새 소유주가 임대인이 됩니다. 보증과 대출은 저절로 승계되지 않으니 HUG와 은행에 승계 절차를 직접 밟아야 합니다. "따로 하실 건 없다"는 말을 믿지 마세요.',
  'rule.landlord_changed.ev': '등기상 소유권 이전: {change}',
  'rule.landlord_changed.evUnknown': '입주 후 소유권 변동 여부: 모르겠음',

  'rule.corporate_landlord.title': '임대인이 법인',
  'rule.corporate_landlord.why':
    '법인 임대인은 법인등기부, 대표자의 계약 권한, 법인인감을 확인하세요. 계약서는 법인 명의로 받아 두세요.',
  'rule.corporate_landlord.ev': '임대인 유형: 법인',

  'rule.resident_moved_out.title': '보증금을 못 받은 채 주민등록이 그 집에 없음',
  'rule.resident_moved_out.why':
    '대항력은 이사하고 주민등록을 옮기면 보통 끝납니다. 보증금을 못 받았으면 주민등록을 옮기지 말고 열쇠도 넘기지 마세요. 이미 나왔다면 재전입이나 임차권등기명령으로 보호를 되살릴 수 있으니, 문 비밀번호가 아직 열리는지 확인하고 서둘러야 합니다.',
  'rule.resident_moved_out.ev': '주민등록이 그 집에 없음 · 보증금 미반환',

  'rule.no_move_in_report.title': '전입신고 이력 없음',
  'rule.no_move_in_report.unknownTitle': '전입신고 여부 아직 미확인',
  'rule.no_move_in_report.why':
    '전입신고와 실제 거주가 있어야 임대차가 뒤에 오는 매수인에게 효력이 생깁니다. 잔금일에 바로 하세요.',
  'rule.no_move_in_report.ev': '전입신고: 안 함',
  'rule.no_move_in_report.evUnknown': '전입신고: 모르겠음',

  'rule.no_fixed_date.title': '확정일자 없음',
  'rule.no_fixed_date.unknownTitle': '확정일자 여부 아직 미확인',
  'rule.no_fixed_date.why':
    '확정일자는 등기 순위상 다른 채권자보다 먼저 변제받을 권리를 줍니다. 전입신고와 같은 날 주민센터에서 받으세요(임차권등기명령을 걸면 덜 중요해집니다).',
  'rule.no_fixed_date.ev': '확정일자: 없음 · 보증금 미반환',
  'rule.no_fixed_date.evUnknown': '확정일자: 모르겠음 · 보증금 미반환',

  'rule.owner_mismatch.title': '등기된 소유주와 계약 상대가 다름',
  'rule.owner_mismatch.unknownTitle': '등기 소유주와 계약 상대 아직 미대조',
  'rule.owner_mismatch.why':
    '등기된 소유주가 아닌 사람과 계약하면 소유주에게 효력이 없을 수 있습니다. 지급을 멈추고 위임장·법인등기부로 권한을 확인한 뒤 등기소나 변호사와 상의하세요.',
  'rule.owner_mismatch.ev': '등기 소유주 ≠ 계약 임대인',
  'rule.owner_mismatch.evUnknown': '등기 소유주와 계약 임대인 미대조',

  'rule.registry_stale.title': '등기부등본이 최신이 아님',
  'rule.registry_stale.why':
    '근저당·가압류·소유권 변경은 예고 없이 등기에 올라옵니다. 지급 전 7일 안에, 잔금일에도 다시 인터넷등기소에서 떼어 보세요.',
  'rule.registry_stale.ev': '등기부등본 확인 후 7일 이상 지남',

  'rule.registry_unknown.title': '최근 등기 확인 안 됨',
  'rule.registry_unknown.why': '최근 7일 안에 등기를 보지 않았다면 지금 무엇이 등기돼 있는지 모릅니다. 오늘 새로 떼어 보세요.',
  'rule.registry_unknown.ev': '등기 확인 시점: 모르겠음',

  'rule.seizure_or_auction.title': '등기에 가압류·경매개시결정 있음',
  'rule.seizure_or_auction.why':
    '가압류나 경매개시결정이 있으면 다른 채권자가 이미 움직인 것입니다. 보증금은 변제 순위에서 맨 뒤로 밀릴 수 있습니다. 법률 상담을 받고 매일 등기를 확인하세요.',
  'rule.seizure_or_auction.ev': '등기에 가압류·경매개시결정 기록',

  'rule.trust_registered.title': '신탁 등기가 있는 물건',
  'rule.trust_registered.why':
    '신탁 물건은 신탁회사(수탁자)가 소유자이므로 신탁회사의 동의가 필요합니다. 위탁자(수익자)와만 계약하면 효력을 다투게 됩니다. 신탁원부를 확인하고 수탁자의 서면 동의를 받으세요.',
  'rule.trust_registered.ev': '신탁 등기 있음',

  'rule.building_violation.title': '건축물대장에 위반건축물·주택 외 용도',
  'rule.building_violation.why':
    '위반건축물이나 주택 외 용도는 보증 가입이 거절될 수 있고 퇴거 과정도 복잡해집니다. 정부24에서 건축물대장을 확인하세요.',
  'rule.building_violation.ev': '건축물대장: 위반건축물 또는 주택 외 용도',

  'rule.tax_delinquent.title': '임대인 세금 체납',
  'rule.tax_delinquent.unknownTitle': '세금 체납 여부 아직 미확인',
  'rule.tax_delinquent.why':
    '체납 국세·지방세는 보증금보다 우선하는 채권이 될 수 있습니다. 계약 전에 납세증명서를 받고 안심전세 앱에서 확인하세요.',
  'rule.tax_delinquent.evYes': '임대인 세금 체납 있음',
  'rule.tax_delinquent.evUnknown': '세금 체납 미확인',

  'rule.jeonse_ratio.title': '전세가율 {ratio}%',
  'rule.jeonse_ratio.whyCritical':
    '보증금과 선순위 채권을 합치면 시세를 넘습니다 — 이른바 깡통전세. 가격이나 채무가 바뀌지 않으면 계약을 그만두세요.',
  'rule.jeonse_ratio.whyHigh':
    '이 비율이면 집값이 조금만 내려가거나 근저당이 하나 더 생겨도 보증금이 뒤로 밀립니다. 재협상하거나 다시 생각하세요.',
  'rule.jeonse_ratio.whyMedium': '여유가 얇습니다. 80% 아래로 낮추고 잔금일 전에 다시 확인하세요.',
  'rule.jeonse_ratio.ev': '보증금 {depositKrw} + 선순위 {seniorDebtKrw} = {totalKrw} / 시세 {marketValueKrw} ({ratio}%)',

  'rule.senior_debt.title': '보증금에 비해 선순위 채권이 큼',
  'rule.senior_debt.why':
    '근저당과 가압류는 임차인보다 먼저 변제됩니다. 시세를 모르는 상태라 보증금과 비교합니다: 선순위가 보증금에 가깝거나 넘으면 집이 둘을 다 감당하기 어렵습니다.',
  'rule.senior_debt.evHigh': '선순위 {seniorDebtKrw} ≥ 보증금 {depositKrw}',
  'rule.senior_debt.evMedium': '선순위 {seniorDebtKrw} ≥ 보증금 {depositKrw}의 절반',

  'rule.no_guarantee.title': '보증금 반환보증 없음',
  'rule.no_guarantee.why':
    '전세보증금반환보증은 임대인이 돈을 안 줄 때의 안전망입니다. 전입신고·확정일자를 갖춘 뒤 HUG나 HF에 신청하세요. 거절된다면 계약을 다시 생각하라는 신호입니다.',
  'rule.no_guarantee.ev': '보증: 없음 또는 모르겠음',

  'rule.guarantee_cap.title': '보증금이 HUG 한도를 넘음',
  'rule.guarantee_cap.why':
    'HUG 전세보증금반환보증은 보증금 상한(참고: 수도권 7억, 지방 5억)과 전세가율 기준이 있습니다. 넘으면 HUG가 보증하지 못하니 HF 등 다른 상품을 확인하세요.',
  'rule.guarantee_cap.ev': '보증금 {depositKrw} / 한도 {capKrw}',

  'rule.guarantee_invalid.title': '보증이 지금 유효하지 않음',
  'rule.guarantee_invalid.why':
    '기간 만료, 소유권 변경, 면책 통보로 보증이 끊기면 더 이상 보증금을 보호하지 못합니다. 보증기관에 승계·회복·이행 청구 가능 여부를 확인하세요.',
  'rule.guarantee_invalid.ev': '보증 유효성: 아니요',

  'rule.lease_ending.title': '보증금을 못 받은 채 계약이 끝남',
  'rule.lease_ending.why':
    '계약이 끝나도 보증금이 입금되기 전에는 이사도, 주민등록 이동도 하지 마세요. 만료 3개월 전부터 HUG와 은행에 서면으로 절차를 확인하고 임차권등기명령·보증이행 청구를 먼저 준비하세요.',
  'rule.lease_ending.evSoon': '만료까지 {days}일 · 보증금 미반환',
  'rule.lease_ending.evPast': '만료 후 {daysPast}일 지남 · 보증금 미반환',

  'rule.landlord_unresponsive.title': '임대인이 보증금 반환에 응하지 않음',
  'rule.landlord_unresponsive.why':
    '만료가 가까운데 응대가 회피적이거나 담당자만 바뀌고 연락이 끊기면 경고 신호입니다. 모든 요청을 내용증명으로 남기고 영수증을 보관하세요.',
  'rule.landlord_unresponsive.ev': '임대인 응대: {resp}',

  'rule.special_clauses.title': '보호 특약 {missing}/3 누락',
  'rule.special_clauses.why':
    '계약 전에 넣으세요: ① 잔금 전 근저당 말소 ② 보증보험·대출 불가 시 계약 해제 및 계약금 반환 ③ 임대인 변경 시 보증 승계·통지. 잔금일에도 등기부등본을 다시 확인하세요.',
  'rule.special_clauses.ev': '누락: {clauses}',
  'special_clauses.mortgage': '잔금 전 근저당 말소',
  'special_clauses.refund': '보증보험·대출 불가 시 계약 해제·계약금 반환',
  'special_clauses.notice': '임대인 변경 시 보증 승계·통지',

  'rule.loan_precheck.title': '대출 가능 여부 가심사 안 함',
  'rule.loan_precheck.why':
    '계약 전에 은행·HUG 가심사로 한도를 확인하세요. 실제 사례에서도 집이 아니라 대출 한도가 선택지를 정했습니다.',
  'rule.loan_precheck.ev': '대출 가심사: 안 함',

  'rule.protections_ok.title': '대항력과 확정일자가 갖춰짐',
  'rule.protections_ok.why':
    '전입신고+실제 거주(대항력)와 확정일자는 전세 임차인의 핵심 보호장치입니다. 보증금을 돌려받을 때까지 주민등록을 그 집에 두세요.',
  'rule.protections_ok.ev': '전입신고 · 확정일자 · 주민등록 유지',

  'rule.registry_clean.title': '등기 점검 통과',
  'rule.registry_clean.why': '최신 등기, 소유주 일치, 신탁·가압류·경매 없음.',
  'rule.registry_clean.ev': '최근 등기 확인 · 소유주 일치 · 신탁·가압류·경매 없음',

  'rule.guarantee_ok.title': '보증 유효',
  'rule.guarantee_ok.why':
    '지금은 보증이 살아 있습니다. 다만 대항력(또는 임차권등기)이 유지될 때만 작동하니 보증금을 받기 전에 절대 먼저 나가지 마세요.',
  'rule.guarantee_ok.ev': '보증 유형: {type} · 유효',

  'rule.ratio_ok.title': '전세가율 양호 ({ratio}%)',
  'rule.ratio_ok.why': '보증금과 선순위 채권이 시세보다 충분히 낮습니다.',
  'rule.ratio_ok.ev': '보증금 {depositKrw} + 선순위 {seniorDebtKrw} / 시세 {marketValueKrw} ({ratio}%)',

  'rule.deposit_returned.title': '보증금 전액 반환 완료',
  'rule.deposit_returned.why': '보증금이 계좌로 돌아왔습니다. 임차권등기는 말소하고 기록을 보관하세요.',
  'rule.deposit_returned.ev': '보증금 반환: 예',

  'rule.leasehold_order.title': '임차권등기명령 완료',
  'rule.leasehold_order.why': '이사 후에도 대항력·우선변제권을 유지해 줍니다. 결정문을 보관하세요.',
  'rule.leasehold_order.ev': '임차권등기명령: 완료',
  'rule.re_registered.title': '재전입 완료',
  'rule.re_registered.why': '재전입으로 대항력의 기초가 회복됐습니다. 신고일과 실제 거주 사실을 남겨 두세요.',
  'rule.re_registered.ev': '재전입: 완료',
  'rule.guarantee_reapplied.title': '보증이행 청구 접수',
  'rule.guarantee_reapplied.why': '청구가 접수됐습니다. 이메일로 진행 상황을 남기고 제출 서류 사본을 보관하세요.',
  'rule.guarantee_reapplied.ev': '보증이행 청구: 접수',

  'action.keep_residence.title': '아직 이사하지 말고 주민등록도 옮기지 마세요',
  'action.keep_residence.detail':
    '보증금이 입금되기 전까지 주민등록을 그 집에 두고 열쇠·비밀번호를 넘기지 마세요. 먼저 짐을 빼는 것이 보증을 잃는 가장 흔한 길입니다.',
  'action.re_register.title': '그 집으로 재전입하세요 (재전입)',
  'action.re_register.detail':
    '이미 나왔고 보증금을 못 받았다면 예전 문 비밀번호가 아직 열리는지 확인하세요. 열린다면 매트리스·밥솥이라도 다시 들이고 주민센터에서 재전입하세요. 실제 사례의 변호사도 "보증금을 못 받은 상태에서는 새 계약서 없이 재전입이 가능하다"고 조언했습니다. 실행 전 변호사나 대한법률구조공단에 꼭 확인하세요.',
  'action.leasehold_order.title': '임차권등기명령을 신청하세요',
  'action.leasehold_order.detail':
    '법원 결정으로 등기하면 이사 후에도 대항력과 우선변제권이 유지됩니다. 실제 사례에서는 약 3주, 임대인이 통지를 받지 않아 1주 더 걸렸습니다. 임대인이 바뀌었으면 옛 계약서와 새 계약서를 둘 다 챙기세요.',
  'action.guarantee_claim.title': 'HUG 보증이행을 청구하세요 (보증이행 청구)',
  'action.guarantee_claim.detail':
    '계약 종료 후 1개월 뒤, 보증사고일부터 3개월 안에 신청하세요. 서류는 2~3부로 내고 모든 페이지를 사진으로 남기며 접수증을 보관하세요. 실제 사례는 D+240에 전액 승인되어 대출 은행으로 보증금이 지급됐습니다.',
  'action.certified_mail.title': '내용증명을 보내 보증금 반환을 요구하세요',
  'action.certified_mail.detail':
    '내용증명은 3부(발송인·우체국·보관용)가 필요합니다. 날짜가 남는 기록이 되고 임대인이 협상에 나오게 만듭니다. 영수증을 보관하세요.',
  'action.legal_aid.title': '무료 법률 상담을 받으세요 (대한법률구조공단 132)',
  'action.legal_aid.detail':
    '자격이 되면 무료 상담이 가능합니다. 첫 지부 예약이 몇 주 뒤라면 인근 다른 지부에 문의하세요. 실제 사례에서도 다른 지부에서 다음 날 상담을 받았습니다.',
  'action.guarantee_transfer.title': '새 임대인으로 보증과 대출을 승계하세요',
  'action.guarantee_transfer.detail':
    '새 임대인 명의 계약서와 법인등기부를 들고 HUG와 은행에 가서 보증 승계·채권양도를 끝내세요. "따로 할 일 없다"는 말을 믿지 마세요.',
  'action.get_new_contract.title': '새 임대인 명의 계약서를 받으세요',
  'action.get_new_contract.detail': '옛 계약서와 새 계약서를 둘 다 보관하세요. 임대인이 바뀌면 법원과 HUG가 둘 다 요구합니다.',
  'action.registry_recheck.title': '등기부등본과 건축물대장을 새로 떼어 보세요',
  'action.registry_recheck.detail':
    '갑구(소유권·가압류·경매), 을구(근저당), 건축물대장(위반건축물·주거 용도)을 확인하세요. 오늘, 그리고 지급 전에 또 확인하세요.',
  'action.tax_check.title': '임대인 세금 체납을 확인하세요',
  'action.tax_check.detail': '납세증명서를 요청하고 홈택스·위택스와 안심전세 앱에서 확인하세요. 체납 세금은 보증금보다 앞설 수 있습니다.',
  'action.register_and_fixed_date.title': '잔금일에 전입신고와 확정일자를 함께 받으세요',
  'action.register_and_fixed_date.detail':
    '잔금을 치른 날 주민센터에 가서 전입신고와 확정일자를 함께 받으세요. 확정일자부와 주민등록등본을 보관하세요.',
  'action.apply_guarantee.title': '전세보증금반환보증에 가입하세요 (HUG·HF)',
  'action.apply_guarantee.detail':
    '전입신고와 확정일자를 받은 뒤 바로 신청하세요. 거절된다면 그 계약이 너무 위험하다는 신호로 받아들이세요.',
  'action.special_clauses.title': '보호 특약 3가지를 넣으세요',
  'action.special_clauses.detail':
    '계약 전에 ① "잔금 전 근저당 말소" ② "보증보험·대출 불가 시 계약 해제 및 계약금 반환" ③ "임대인 변경 시 보증 승계·통지"를 넣으세요. 잔금일에도 등기부등본을 다시 보세요.',
  'action.loan_precheck.title': '대출 가능 여부를 가심사 받으세요',
  'action.loan_precheck.detail':
    '계약 전에 은행과 HUG에서 가심사를 받으세요. 보통은 보증금보다 대출 한도가 가장 빡빡한 제약입니다.',
  'action.written_confirm_expiry.title': '만료 3개월 전에는 서면으로 절차를 확인하세요',
  'action.written_confirm_expiry.detail':
    '만료 때 갱신·자동 해지·보증이행 중 무엇인지 HUG와 은행에 서면으로 물어보세요. 전화 답변만 믿지 마세요.',
  'action.photo_evidence.title': '제출 서류는 전부 사진으로 남기고 2~3부 복사하세요',
  'action.photo_evidence.detail':
    '실제 사례에서는 HUG가 이미 낸 서류를 없다며 여러 번 다시 요구했습니다. 모든 서류를 2~3부 만들고 제출 날짜를 메모하세요.',
  'action.keep_interest_records.title': '대출 이자를 계속 갚거나 기록해 두세요',
  'action.keep_interest_records.detail':
    '청구가 진행되는 동안 대출은 그대로 남고 이자는 불어납니다(실제 사례 하루 13,920원, 240일간 3,340,800원). 은행에 이자 유예가 가능한지 문의하고 내역을 보관하세요.',
  'action.daily_registry_watch.title': '분쟁 중에는 매일 등기부등본을 확인하세요',
  'action.daily_registry_watch.detail': '임대인이 집에 새 권리를 설정하지 않는지 하루 1분이면 확인할 수 있습니다.',
  'action.finalize_after_approval.title': '승인 후 마무리하세요',
  'action.finalize_after_approval.detail':
    '보증금이 대출 은행으로 입금됐는지 확인하고, 승인·결정문을 보관하고, 임차권등기가 말소됐는지 확인하세요.',
  'action.maintain_protections.title': '보증금을 돌려받을 때까지 보호장치를 유지하세요',
  'action.maintain_protections.detail':
    '전입신고·확정일자·주민등록이 함께 작동하고 있습니다. 보증금이 입금되기 전에 주민등록을 옮기거나 열쇠를 넘기지 마세요.',
  'action.recheck_before_expiry.title': '만료 전 등기를 다시 보고 절차를 확인하세요',
  'action.recheck_before_expiry.detail':
    '계약 만료 3개월 전에는 등기부등본을 새로 떼고 HUG·은행에 만료 때 어떻게 되는지 서면으로 확인하세요.',
  'action.watch_registry.title': '몇 달에 한 번씩 등기를 다시 확인하세요',
  'action.watch_registry.detail': '알림을 걸어 두고 등기부등본에서 새 근저당·가압류·소유권 변경이 없는지 확인하세요.',

  'doc.registry.label': '등기부등본',
  'doc.registry.why': '갑구(소유권), 을구(근저당), 가압류·경매개시결정을 확인합니다.',
  'doc.registry.where': '인터넷등기소 (iros.go.kr)',
  'doc.building_register.label': '건축물대장',
  'doc.building_register.why': '위반건축물 표시와 주거 용도 여부를 확인합니다.',
  'doc.building_register.where': '정부24 (gov.kr)',
  'doc.lease_contract.label': '임대차계약서 (원본)',
  'doc.lease_contract.why': '법원과 HUG가 요구합니다. 원본과 사본을 보관하세요.',
  'doc.lease_contract.where': '본인 보관 · 임대인',
  'doc.new_contract.label': '새 임대인 명의 계약서',
  'doc.new_contract.why': '임대인이 바뀌면 새 임대인 명의 계약서가 필요합니다. 두 계약서를 모두 보관하세요.',
  'doc.new_contract.where': '새 임대인 · 법인 담당자',
  'doc.corporate_register.label': '법인등기부등본·위임장',
  'doc.corporate_register.why': '법인 임대인의 대표 권한과 인감을 확인합니다.',
  'doc.corporate_register.where': '인터넷등기소 · 임대인',
  'doc.resident_registration.label': '주민등록등본',
  'doc.resident_registration.why': '거주지와 전입신고 효력 발생일을 증명합니다.',
  'doc.resident_registration.where': '주민센터 · 정부24',
  'doc.fixed_date_stamp.label': '확정일자부',
  'doc.fixed_date_stamp.why': '다른 채권자보다 우선하는 날짜를 증명합니다.',
  'doc.fixed_date_stamp.where': '주민센터',
  'doc.payment_proof.label': '보증금 지급 증빙·대출 내역',
  'doc.payment_proof.why': '계좌이체 내역, 영수증, 대출 계좌·이자 납부 내역.',
  'doc.payment_proof.where': '거래 은행',
  'doc.guarantee_policy.label': '보증서·보증약관',
  'doc.guarantee_policy.why': '보증 유형, 기간, 면책 사유를 확인합니다.',
  'doc.guarantee_policy.where': 'HUG · HF · 보험사',
  'doc.exemption_notice.label': '보증이행 면책 통보서',
  'doc.exemption_notice.why': '보증기관이 이행하지 않겠다고 알린 문서. 기한의 시작점입니다.',
  'doc.exemption_notice.where': 'HUG · 보험사',
  'doc.certified_mail.label': '내용증명 3부',
  'doc.certified_mail.why': '발송인·우체국·보관용. 요구한 날짜를 남겨 줍니다.',
  'doc.certified_mail.where': '우체국',
  'doc.leasehold_order.label': '임차권등기명령 신청서·결정문',
  'doc.leasehold_order.why': '이사 후에도 대항력을 유지하는 법원 결정을 증명합니다.',
  'doc.leasehold_order.where': '관할 법원 · 등기소',
  'doc.claim_receipts.label': 'HUG 제출 서류 사본 2~3부',
  'doc.claim_receipts.why': '이미 낸 서류를 다시 요구할 때 대비합니다. 사본과 날짜를 남기세요.',
  'doc.claim_receipts.where': '본인 보관',
  'doc.tax_certificate.label': '납세증명서',
  'doc.tax_certificate.why': '보증금보다 앞설 수 있는 체납 국세·지방세를 확인합니다.',
  'doc.tax_certificate.where': '홈택스 · 위택스 · 임대인',
  'doc.id_card.label': '신분증',
  'doc.id_card.why': '주민센터·법원·HUG 창구에서 필요합니다.',
  'doc.id_card.where': '본인 소지',
  'doc.photo_evidence.label': '제출 서류 사진',
  'doc.photo_evidence.why': '제출한 모든 페이지를 사진으로 남기고 날짜·창구를 메모하세요.',
  'doc.photo_evidence.where': '휴대폰',
  'doc.bank_statement.label': '대출 계좌 내역',
  'doc.bank_statement.why': '연체 이자와 대출 은행으로의 최종 입금을 확인합니다.',
  'doc.bank_statement.where': '거래 은행',

  'urgency.now': '지금 바로',
  'urgency.soon': '다음',
  'urgency.before_expiry': '만료 전',
  'urgency.maintain': '유지',
  'plan.title': '액션 플랜',
  'plan.subtitle': '급한 순서대로 정렬했습니다. 처리한 항목을 체크하면 이 브라우저에 저장됩니다.',
  'plan.documents': '준비 서류 체크리스트',
  'plan.documentsSubtitle': '무엇을 어디서 받는지 정리했습니다.',
  'plan.stepDone': '완료',
  'plan.link': '열기',
  'plan.checkedOf': '{total}개 중 {done}개 완료',

  'recovery.title': '회복 타임라인 — D+240 경로',
  'recovery.subtitle':
    '실제 임차인 사례: 면책 통보 → 재전입 → 임차권등기명령 → 240일의 기록 → D+240 전액 승인. 완료한 단계를 오른쪽에서 체크하세요.',
  'recovery.day': 'D+{day}',
  'recovery.dayUnknown': '통보 날짜 미입력',
  'recovery.noticeDate': '통보일',
  'recovery.reference': '기준 사례: 240일 · 이자 3,340,800원 · 보증금 전액을 대출 은행으로 지급',
  'recovery.milestone.notice.label': '면책 통보 받음',
  'recovery.milestone.notice.hint': 'D+0 — 기한이 시작됩니다. 증빙을 모으세요.',
  'recovery.milestone.re_registered.label': '재전입 완료',
  'recovery.milestone.re_registered.hint': '예전 비밀번호가 열려 있으면 새 계약서 없이도 재전입할 수 있습니다.',
  'recovery.milestone.leasehold_order.label': '임차권등기명령 완료',
  'recovery.milestone.leasehold_order.hint': '법원 약 3주, 임대인이 통지를 받지 않으면 1주 더.',
  'recovery.milestone.guarantee_reapplied.label': '보증이행 청구 접수',
  'recovery.milestone.guarantee_reapplied.hint': '계약 종료 후 1개월 뒤, 보증사고일부터 3개월 안.',
  'recovery.milestone.guarantee_approved.label': '전액 승인',
  'recovery.milestone.guarantee_approved.hint': '보증금이 대출 은행으로 지급됩니다. 모든 서류를 보관하세요.',
  'recovery.daysShort': 'D+{n}',

  'export.title': '리포트 내보내기',
  'export.subtitle': '입력 내용은 이 기기에만 있습니다. 변호사·법원·HUG에 보여 줄 사본을 내려받으세요.',
  'export.json': 'JSON 다운로드',
  'export.markdown': 'Markdown 다운로드',
  'export.copy': '요약 복사',
  'export.copied': '클립보드에 복사됨',
  'export.done': '{name} 다운로드 완료',
  'export.reportTitle': 'Jeonse Guard — 전세 안전 점검 리포트',
  'export.generated': '{when} 생성',
  'export.disclaimer': 'Jeonse Guard는 일반 정보를 제공하며 법률 자문이 아닙니다. HUG·등기소·변호사에게 확인하세요.',
  'report.col.status': '상태',
  'report.col.finding': '항목',
  'report.col.evidence': '확인 내용',

  'assistant.kicker': 'Open Agentic Web',
  'assistant.title': 'Jeonse Guard 에이전트에게 묻기',
  'assistant.lead':
    '이 채팅은 사이트에 공개된 에이전트 네트워크를 브라우저에서 실행합니다. 페이지가 쓰는 것과 같은 함수(website_* 도구)로 점검표를 읽고, 위험을 평가하고, 액션 플랜을 만들고, 샘플 시나리오를 불러옵니다.',
  'assistant.note':
    '메시지와 이 페이지의 점검표 데이터는 아래 AI 모델 설정에서 고른 LLM 제공자에게 전송됩니다. 사이트에는 서버가 없고 모델 비용을 내지 않습니다 — Otari, OpenRouter 등 본인 키(BYOK)를 넣어 주세요. 되돌릴 수 없는 동작은 없으며, 모든 도구는 이 브라우저의 점검표만 읽거나 바꿉니다.',
  'assistant.statusConnecting': '에이전트 연결 중… 이 메시지가 계속 보이면 에이전트를 불러오지 못한 것입니다. 페이지는 그대로 쓸 수 있습니다.',
  'assistant.statusNeedKey': '에이전트를 쓰려면 본인 AI 제공자 키가 필요합니다. 아래 "AI model settings"에 입력하세요.',
  'assistant.statusReady': '에이전트 연결됨. 영어나 한국어로 물어보세요.',
  'assistant.statusFailed': '에이전트를 불러오지 못했습니다. 페이지는 그대로 쓸 수 있습니다.',
  'assistant.ways': '다른 에이전트가 이 사이트를 쓰는 방법',
  'assistant.manifest': '에이전트 매니페스트',
  'assistant.network': '네트워크 정의',
  'assistant.discovery': '에이전트 카드 / MCP 메타데이터',
  'assistant.copyCmd': '검사 명령 복사',
  'assistant.demoPrompt1': '지금 점검표 상태는 위험한가요? 먼저 무엇을 해야 하나요?',
  'assistant.demoPrompt2': '면책 위기 시나리오를 불러오고 D+240 회복 경로를 설명해 줘.',
  'assistant.demoPrompt3': '방금 재전입했어. 점검표를 업데이트하고 다시 평가해 줘.',

  'llm.title': '쉬운 말 설명',
  'llm.subtitle': '키 없이도 동작하는 결정론적 요약이 기본입니다.',
  'llm.localLabel': '로컬 요약',
  'llm.byokSummary': '내 LLM 연결 (선택)',
  'llm.provider': '제공자',
  'llm.provider.otari': 'Otari (OpenAI 호환)',
  'llm.provider.openrouter': 'OpenRouter',
  'llm.provider.custom': '직접 입력한 OpenAI 호환 엔드포인트',
  'llm.baseUrl': 'Base URL',
  'llm.model': '모델',
  'llm.key': 'API 키',
  'llm.keyHint': '이 탭에만 보관(sessionStorage)되며 고른 제공자에게만 전송됩니다.',
  'llm.generate': '설명 생성',
  'llm.generating': '모델에 묻는 중…',
  'llm.resultTitle': '모델 설명',
  'llm.fallbackNote': '모델 호출에 실패했습니다({error}). 대신 로컬 요약을 보여 줍니다.',
  'llm.needKey': '모델 설명을 쓰려면 API 키를 입력하세요.',
  'llm.errorHttp': 'HTTP {status}',
  'llm.errorNetwork': '네트워크 오류',
  'llm.errorEmpty': '빈 응답',
  'llm.narrative.title': '지금 상황이 뜻하는 것',
  'llm.narrative.grade': '위험 수준: {grade} ({score}/100).',
  'llm.narrative.top': '먼저 할 일:',
  'llm.narrative.step': '{n}. {step}',
  'llm.narrative.safe': '열려 있는 고위험 항목이 없습니다. 보호장치를 유지하고 만료 전에 등기를 다시 확인하세요.',
  'llm.narrative.disclaimer': '이 요약은 일반 정보이며 법률 자문이 아닙니다.',

  'footer.built': 'Jeonse Guard · Open Agentic Web Challenge 출품작',
  'footer.builtNote': '백엔드 없음. 브라우저 런타임, BYOK 추론, 에이전트가 호출하는 사이트 액션.',
  'footer.sources': '공식 출발점',
  'footer.source.hug': 'HUG (khug.or.kr)',
  'footer.source.iros': '인터넷등기소 (iros.go.kr)',
  'footer.source.gov24': '정부24 (gov.kr)',
  'footer.source.klac': '대한법률구조공단 (klac.or.kr)',
  'footer.source.scourt': '대법원 전자민원센터 (scourt.go.kr)',
  'footer.source.hometax': '홈택스 (hometax.go.kr)',
  'footer.privacy': '개인정보: 이 페이지는 점검표를 기기의 localStorage에만 저장합니다. 분석 도구·쿠키·서버 없음.',
  'footer.disclaimer':
    'Jeonse Guard는 일반 정보이며 법률 자문이나 결과 보장이 아닙니다. 제도·한도·보증 약관은 바뀌므로 HUG·HF·등기소·변호사에게 최신 조건을 확인하세요.',
};

const DICTS: Record<Lang, Dict> = { en, ko };

/** Format a KRW amount compactly for the language. */
export function formatKrw(lang: Lang, n: number): string {
  if (!Number.isFinite(n)) return '₩0';
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(Math.round(n));
  if (lang === 'ko') {
    const eok = Math.floor(abs / 100_000_000);
    const man = Math.round((abs % 100_000_000) / 10_000);
    if (eok > 0 && man > 0) return `${sign}${eok}억 ${man.toLocaleString('ko-KR')}만 원`;
    if (eok > 0) return `${sign}${eok}억 원`;
    if (man > 0) return `${sign}${man.toLocaleString('ko-KR')}만 원`;
    return `${sign}${abs.toLocaleString('ko-KR')}원`;
  }
  return `${sign}₩${abs.toLocaleString('en-US')}`;
}

function formatVar(lang: Lang, name: string, value: VarValue): string {
  if (typeof value === 'object') {
    if ('i18nList' in value) return value.i18nList.map((k) => t(lang, k)).join(', ');
    return t(lang, value.i18n);
  }
  if (typeof value === 'number') {
    if (name.endsWith('Krw')) return formatKrw(lang, value);
    if (name.endsWith('Pct')) return `${value}%`;
    if (name.endsWith('Days')) return `${value}`;
    if (Number.isInteger(value)) return value.toLocaleString(lang === 'ko' ? 'ko-KR' : 'en-US');
  }
  return String(value);
}

/** Translate a key with `{var}` substitution. Unknown keys return the key itself. */
export function t(lang: Lang, key: string, vars?: Record<string, VarValue>): string {
  const dict = DICTS[lang] ?? en;
  const template = dict[key] ?? en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    if (Object.prototype.hasOwnProperty.call(vars, name)) {
      return formatVar(lang, name, vars[name]);
    }
    return match;
  });
}

export function hasKey(lang: Lang, key: string): boolean {
  return key in (DICTS[lang] ?? en) || key in en;
}
