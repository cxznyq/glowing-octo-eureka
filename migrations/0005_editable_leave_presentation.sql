-- Per-record wording and extra detail fields, editable from the admin form.
ALTER TABLE leave_share_records ADD COLUMN rule_text TEXT NOT NULL
    DEFAULT '离校请假需要销假，非离校请假无需销假';
ALTER TABLE leave_share_records ADD COLUMN rule_enabled_at TEXT NOT NULL
    DEFAULT '2026-01-01T00:00:00.000Z';
ALTER TABLE leave_share_records ADD COLUMN rule_operator TEXT NOT NULL
    DEFAULT '演示管理员';
ALTER TABLE leave_share_records ADD COLUMN notice_text TEXT NOT NULL
    DEFAULT '学校已充分强调各类安全注意事项，我保证严格遵守，确保自身安全，坚决不做违法违纪的事情。本次请假我已征得家长同意，并随时与家长保持联系报告去向与情况。我承诺请假期满按时返校，期间发生任何问题，责任自负。';
ALTER TABLE leave_share_records ADD COLUMN approval_steps INTEGER NOT NULL DEFAULT 1
    CHECK (approval_steps BETWEEN 1 AND 99);
ALTER TABLE leave_share_records ADD COLUMN emergency_contact TEXT NOT NULL DEFAULT '-';
ALTER TABLE leave_share_records ADD COLUMN cc_recipients TEXT NOT NULL DEFAULT '无';
ALTER TABLE leave_share_records ADD COLUMN destination_detail TEXT NOT NULL DEFAULT '-';
ALTER TABLE leave_share_records ADD COLUMN cancellation_status TEXT NOT NULL DEFAULT '';
ALTER TABLE leave_share_records ADD COLUMN cancellation_location TEXT NOT NULL DEFAULT '';
