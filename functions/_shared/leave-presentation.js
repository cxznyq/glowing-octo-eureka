// Editable wording and extra display fields for each leave share record.
// Every value has a backwards-compatible default for older snapshots.
export const DEFAULT_RULE_TEXT = '离校请假需要销假，非离校请假无需销假';
export const DEFAULT_RULE_ENABLED_AT = '2026-01-01T00:00:00.000Z';
export const DEFAULT_RULE_OPERATOR = '演示管理员';
export const DEFAULT_NOTICE_TEXT = '学校已充分强调各类安全注意事项，我保证严格遵守，确保自身安全，坚决不做违法违纪的事情。本次请假我已征得家长同意，并随时与家长保持联系报告去向与情况。我承诺请假期满按时返校，期间发生任何问题，责任自负。';
export const DEFAULT_APPROVAL_STEPS = 1;
export const MAX_APPROVAL_STEPS = 99;
export const DEFAULT_EMERGENCY_CONTACT = '-';
export const DEFAULT_CC_RECIPIENTS = '无';
export const DEFAULT_DESTINATION_DETAIL = '-';

export const PRESENTATION_LIMITS = Object.freeze({
    ruleText: 300,
    ruleOperator: 100,
    noticeText: 2000,
    emergencyContact: 100,
    ccRecipients: 200,
    destinationDetail: 1000,
    cancellationStatus: 100,
    cancellationLocation: 1000
});
