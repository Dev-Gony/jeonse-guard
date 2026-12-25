/**
 * The checklist: contract facts, registry, protections, guarantee, timeline and the
 * recovery milestones. Every field writes straight to the saved state.
 */
import type { AssessmentInput, Lang } from '../core/types';
import { t } from '../core/i18n';
import {
  DateField,
  NumberField,
  SelectField,
  ToggleYesNoField,
  YesNoUnknownField,
} from './fields';

interface Props {
  input: AssessmentInput;
  lang: Lang;
  onChange: (patch: Partial<AssessmentInput>) => void;
}

export function ChecklistForm({ input, lang, onChange }: Props) {
  const tr = (key: string) => t(lang, key);
  const afterMoveIn =
    input.stage === 'moved_in' || input.stage === 'deposit_due' || input.stage === 'exemption_notice';
  const beforeSigning = input.stage === 'before_signing';
  const showRecovery = input.exemptionNotice === 'yes' || input.stage === 'exemption_notice';
  const hasNamedGuarantee = input.guaranteeType !== 'none' && input.guaranteeType !== 'unknown';

  const selectOptions = (prefix: string, values: string[]) =>
    values.map((value) => ({ value, label: tr(`${prefix}.${value}`) }));

  let sectionNo = 0;
  const number = () => String(++sectionNo).padStart(2, '0');

  return (
    <div className="checklist" id="checklist">
      <div className="section-heading">
        <h2>{tr('form.title')}</h2>
        <p>{tr('form.subtitle')}</p>
      </div>

      {/* ── Contract basics ─────────────────────────────────────────────── */}
      <section className="card form-section" aria-labelledby="sec-context">
        <header className="form-section-head">
          <span className="step-no">{number()}</span>
          <h3 id="sec-context">{tr('form.section.context')}</h3>
        </header>

        <SelectField
          id="field-stage"
          label={tr('stage.label')}
          help={tr('field.stage.help')}
          value={input.stage}
          options={selectOptions('stage', [
            'before_signing',
            'signed_before_movein',
            'moved_in',
            'deposit_due',
            'exemption_notice',
          ])}
          onChange={(v) => onChange({ stage: v as AssessmentInput['stage'] })}
        />

        <ToggleYesNoField
          id="field-capitalArea"
          lang={lang}
          label={tr('field.capitalArea.label')}
          help={tr('field.capitalArea.help')}
          value={input.capitalArea}
          onChange={(v) => onChange({ capitalArea: v })}
        />

        <NumberField
          id="field-deposit"
          lang={lang}
          label={tr('field.deposit.label')}
          help={tr('field.deposit.help')}
          value={input.deposit}
          onChange={(v) => onChange({ deposit: v })}
        />
        <NumberField
          id="field-marketValue"
          lang={lang}
          label={tr('field.marketValue.label')}
          help={tr('field.marketValue.help')}
          value={input.marketValue}
          onChange={(v) => onChange({ marketValue: v })}
        />
        <NumberField
          id="field-seniorDebt"
          lang={lang}
          label={tr('field.seniorDebt.label')}
          help={tr('field.seniorDebt.help')}
          value={input.seniorDebt}
          onChange={(v) => onChange({ seniorDebt: v })}
        />

        <SelectField
          id="field-housingType"
          label={tr('field.housingType.label')}
          help={tr('field.housingType.help')}
          value={input.housingType}
          options={selectOptions('housing', ['apartment', 'villa', 'officetel', 'detached', 'other', 'unknown'])}
          onChange={(v) => onChange({ housingType: v as AssessmentInput['housingType'] })}
        />

        <p className="form-note">{tr('form.amountHint')}</p>
      </section>

      {/* ── Registry, building & landlord ───────────────────────────────── */}
      <section className="card form-section" aria-labelledby="sec-registry">
        <header className="form-section-head">
          <span className="step-no">{number()}</span>
          <h3 id="sec-registry">{tr('form.section.registry')}</h3>
        </header>

        <SelectField
          id="field-landlordType"
          label={tr('field.landlordType.label')}
          help={tr('field.landlordType.help')}
          value={input.landlordType}
          options={selectOptions('landlordType', ['individual', 'corporation', 'trust', 'public', 'unknown'])}
          onChange={(v) => onChange({ landlordType: v as AssessmentInput['landlordType'] })}
        />

        {!beforeSigning ? (
          <SelectField
            id="field-landlordChanged"
            label={tr('field.landlordChanged.label')}
            help={tr('field.landlordChanged.help')}
            value={input.landlordChanged}
            options={selectOptions('landlordChange', ['no', 'corporation', 'trust', 'other', 'unknown'])}
            onChange={(v) => onChange({ landlordChanged: v as AssessmentInput['landlordChanged'] })}
          />
        ) : null}

        <YesNoUnknownField
          id="field-registryFresh"
          lang={lang}
          label={tr('field.registryFresh.label')}
          help={tr('field.registryFresh.help')}
          value={input.registryFresh}
          onChange={(v) => onChange({ registryFresh: v })}
        />
        <YesNoUnknownField
          id="field-ownerMatchesContract"
          lang={lang}
          label={tr('field.ownerMatchesContract.label')}
          help={tr('field.ownerMatchesContract.help')}
          value={input.ownerMatchesContract}
          onChange={(v) => onChange({ ownerMatchesContract: v })}
        />
        <YesNoUnknownField
          id="field-trustRegistered"
          lang={lang}
          label={tr('field.trustRegistered.label')}
          help={tr('field.trustRegistered.help')}
          value={input.trustRegistered}
          onChange={(v) => onChange({ trustRegistered: v })}
        />
        <YesNoUnknownField
          id="field-seizureOrAuction"
          lang={lang}
          label={tr('field.seizureOrAuction.label')}
          help={tr('field.seizureOrAuction.help')}
          value={input.seizureOrAuction}
          onChange={(v) => onChange({ seizureOrAuction: v })}
        />
        <YesNoUnknownField
          id="field-buildingViolation"
          lang={lang}
          label={tr('field.buildingViolation.label')}
          help={tr('field.buildingViolation.help')}
          value={input.buildingViolation}
          onChange={(v) => onChange({ buildingViolation: v })}
        />
        <YesNoUnknownField
          id="field-taxDelinquent"
          lang={lang}
          label={tr('field.taxDelinquent.label')}
          help={tr('field.taxDelinquent.help')}
          value={input.taxDelinquent}
          onChange={(v) => onChange({ taxDelinquent: v })}
        />
      </section>

      {/* ── Tenant protections ──────────────────────────────────────────── */}
      {afterMoveIn ? (
        <section className="card form-section" aria-labelledby="sec-protection">
          <header className="form-section-head">
            <span className="step-no">{number()}</span>
            <h3 id="sec-protection">{tr('form.section.protection')}</h3>
          </header>

          <YesNoUnknownField
            id="field-moveInReported"
            lang={lang}
            label={tr('field.moveInReported.label')}
            help={tr('field.moveInReported.help')}
            value={input.moveInReported}
            onChange={(v) => onChange({ moveInReported: v })}
          />
          <YesNoUnknownField
            id="field-fixedDate"
            lang={lang}
            label={tr('field.fixedDate.label')}
            help={tr('field.fixedDate.help')}
            value={input.fixedDate}
            onChange={(v) => onChange({ fixedDate: v })}
          />
          <YesNoUnknownField
            id="field-residentAtProperty"
            lang={lang}
            label={tr('field.residentAtProperty.label')}
            help={tr('field.residentAtProperty.help')}
            value={input.residentAtProperty}
            onChange={(v) => onChange({ residentAtProperty: v })}
          />
          <YesNoUnknownField
            id="field-depositReturned"
            lang={lang}
            label={tr('field.depositReturned.label')}
            help={tr('field.depositReturned.help')}
            value={input.depositReturned}
            onChange={(v) => onChange({ depositReturned: v })}
          />
        </section>
      ) : null}

      {/* ── Guarantee ───────────────────────────────────────────────────── */}
      <section className="card form-section" aria-labelledby="sec-guarantee">
        <header className="form-section-head">
          <span className="step-no">{number()}</span>
          <h3 id="sec-guarantee">{tr('form.section.guarantee')}</h3>
        </header>

        <SelectField
          id="field-guaranteeType"
          label={tr('field.guaranteeType.label')}
          help={tr('field.guaranteeType.help')}
          value={input.guaranteeType}
          options={selectOptions('guaranteeType', [
            'hug_return',
            'hug_loan',
            'hf',
            'sgi',
            'other',
            'none',
            'unknown',
          ])}
          onChange={(v) => onChange({ guaranteeType: v as AssessmentInput['guaranteeType'] })}
        />

        {hasNamedGuarantee ? (
          <YesNoUnknownField
            id="field-guaranteeValid"
            lang={lang}
            label={tr('field.guaranteeValid.label')}
            help={tr('field.guaranteeValid.help')}
            value={input.guaranteeValid}
            onChange={(v) => onChange({ guaranteeValid: v })}
          />
        ) : null}

        <YesNoUnknownField
          id="field-exemptionNotice"
          lang={lang}
          label={tr('field.exemptionNotice.label')}
          help={tr('field.exemptionNotice.help')}
          value={input.exemptionNotice}
          onChange={(v) => onChange({ exemptionNotice: v })}
        />

        {showRecovery ? (
          <DateField
            id="field-noticeDate"
            label={tr('field.noticeDate.label')}
            help={tr('field.noticeDate.help')}
            value={input.noticeDate}
            onChange={(v) => onChange({ noticeDate: v })}
          />
        ) : null}
      </section>

      {/* ── Recovery milestones ─────────────────────────────────────────── */}
      {showRecovery ? (
        <section className="card form-section form-section-recovery" aria-labelledby="sec-recovery">
          <header className="form-section-head">
            <span className="step-no">{number()}</span>
            <h3 id="sec-recovery">{tr('form.section.recovery')}</h3>
          </header>
          <p className="form-note">{tr('form.section.recoveryHint')}</p>

          <YesNoUnknownField
            id="field-reRegistered"
            lang={lang}
            label={tr('field.reRegistered.label')}
            help={tr('field.reRegistered.help')}
            value={input.reRegistered}
            onChange={(v) => onChange({ reRegistered: v })}
          />
          <YesNoUnknownField
            id="field-leaseholdOrder"
            lang={lang}
            label={tr('field.leaseholdOrder.label')}
            help={tr('field.leaseholdOrder.help')}
            value={input.leaseholdOrder}
            onChange={(v) => onChange({ leaseholdOrder: v })}
          />
          <YesNoUnknownField
            id="field-guaranteeReapplied"
            lang={lang}
            label={tr('field.guaranteeReapplied.label')}
            help={tr('field.guaranteeReapplied.help')}
            value={input.guaranteeReapplied}
            onChange={(v) => onChange({ guaranteeReapplied: v })}
          />
          <YesNoUnknownField
            id="field-guaranteeApproved"
            lang={lang}
            label={tr('field.guaranteeApproved.label')}
            help={tr('field.guaranteeApproved.help')}
            value={input.guaranteeApproved}
            onChange={(v) => onChange({ guaranteeApproved: v })}
          />
        </section>
      ) : null}

      {/* ── Timeline & landlord ─────────────────────────────────────────── */}
      <section className="card form-section" aria-labelledby="sec-timeline">
        <header className="form-section-head">
          <span className="step-no">{number()}</span>
          <h3 id="sec-timeline">{tr('form.section.timeline')}</h3>
        </header>

        <DateField
          id="field-leaseEndDate"
          label={tr('field.leaseEndDate.label')}
          help={tr('field.leaseEndDate.help')}
          value={input.leaseEndDate}
          onChange={(v) => onChange({ leaseEndDate: v })}
        />
        <SelectField
          id="field-landlordResponsive"
          label={tr('field.landlordResponsive.label')}
          help={tr('field.landlordResponsive.help')}
          value={input.landlordResponsive}
          options={selectOptions('resp', ['yes', 'evasive', 'no', 'unknown'])}
          onChange={(v) => onChange({ landlordResponsive: v as AssessmentInput['landlordResponsive'] })}
        />
      </section>

      {/* ── Before-signing safeguards ───────────────────────────────────── */}
      {beforeSigning ? (
        <section className="card form-section" aria-labelledby="sec-contract">
          <header className="form-section-head">
            <span className="step-no">{number()}</span>
            <h3 id="sec-contract">{tr('form.section.contract')}</h3>
          </header>

          <YesNoUnknownField
            id="field-clauseMortgageClearance"
            lang={lang}
            label={tr('field.clauseMortgageClearance.label')}
            help={tr('field.clauseMortgageClearance.help')}
            value={input.clauseMortgageClearance}
            onChange={(v) => onChange({ clauseMortgageClearance: v })}
          />
          <YesNoUnknownField
            id="field-clauseGuaranteeRefund"
            lang={lang}
            label={tr('field.clauseGuaranteeRefund.label')}
            help={tr('field.clauseGuaranteeRefund.help')}
            value={input.clauseGuaranteeRefund}
            onChange={(v) => onChange({ clauseGuaranteeRefund: v })}
          />
          <YesNoUnknownField
            id="field-clauseLandlordChangeNotice"
            lang={lang}
            label={tr('field.clauseLandlordChangeNotice.label')}
            help={tr('field.clauseLandlordChangeNotice.help')}
            value={input.clauseLandlordChangeNotice}
            onChange={(v) => onChange({ clauseLandlordChangeNotice: v })}
          />
          <YesNoUnknownField
            id="field-loanPrecheck"
            lang={lang}
            label={tr('field.loanPrecheck.label')}
            help={tr('field.loanPrecheck.help')}
            value={input.loanPrecheck}
            onChange={(v) => onChange({ loanPrecheck: v })}
          />
        </section>
      ) : null}

      <p className="privacy-line">{tr('form.privacyNote')}</p>
    </div>
  );
}
