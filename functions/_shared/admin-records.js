import { attachmentManifest, attachmentError as inputError } from './leave-attachments.js';
import {
    DEFAULT_APPROVAL_STEPS, DEFAULT_CC_RECIPIENTS, DEFAULT_DESTINATION_DETAIL,
    DEFAULT_EMERGENCY_CONTACT, DEFAULT_NOTICE_TEXT, DEFAULT_RULE_ENABLED_AT,
    DEFAULT_RULE_OPERATOR, DEFAULT_RULE_TEXT, MAX_APPROVAL_STEPS, PRESENTATION_LIMITS
} from './leave-presentation.js';

var STATUSES = new Set(['approved', 'pending', 'rejected']);
var REQUIRED = [
    'name', 'studentId', 'gender', 'grade', 'college', 'major', 'className',
    'leaveType', 'approver', 'reason', 'destination', 'startAt', 'endAt'
];

export function fromRow(row) {
    return {
        shareId: row.share_id,
        name: row.name,
        shortName: row.short_name,
        studentId: row.student_id,
        gender: row.gender,
        grade: row.grade,
        college: row.college,
        major: row.major,
        className: row.class_name,
        dorm: row.dorm,
        leaveType: row.leave_type,
        needLeaveSchool: Boolean(row.need_leave_school),
        approver: row.approver,
        reason: row.reason,
        destination: row.destination,
        destinationDetail: row.destination_detail ?? DEFAULT_DESTINATION_DETAIL,
        emergencyContact: row.emergency_contact ?? DEFAULT_EMERGENCY_CONTACT,
        approvalSteps: Number(row.approval_steps) || DEFAULT_APPROVAL_STEPS,
        ccRecipients: row.cc_recipients ?? DEFAULT_CC_RECIPIENTS,
        ruleText: row.rule_text ?? DEFAULT_RULE_TEXT,
        ruleEnabledAt: row.rule_enabled_at ?? DEFAULT_RULE_ENABLED_AT,
        ruleOperator: row.rule_operator ?? DEFAULT_RULE_OPERATOR,
        noticeText: row.notice_text ?? DEFAULT_NOTICE_TEXT,
        cancellationStatus: row.cancellation_status ?? '',
        cancellationLocation: row.cancellation_location ?? '',
        status: row.status,
        startAt: row.start_at,
        endAt: row.end_at,
        attachments: attachmentManifest(row, row.share_id, true),
        disabled: Boolean(row.revoked_at),
        createdAt: row.created_at,
        updatedAt: row.updated_at
    };
}

function optionalText(value, fallback, field, allowEmpty = false) {
    var text = value === undefined || value === null ? fallback : String(value).trim();
    if (!text && !allowEmpty) text = fallback;
    if (text.length > PRESENTATION_LIMITS[field]) throw inputError('INVALID_' + field.toUpperCase());
    return text;
}

function ruleEnabledAt(value) {
    var text = value === undefined || value === null || value === '' ? DEFAULT_RULE_ENABLED_AT : String(value).trim();
    if (!text) text = DEFAULT_RULE_ENABLED_AT;
    var date = new Date(text);
    if (Number.isNaN(date.getTime()) || text.length > 100) throw inputError('INVALID_RULEENABLEDAT');
    return date.toISOString();
}

function approvalSteps(value) {
    if (value === undefined || value === null || value === '') return DEFAULT_APPROVAL_STEPS;
    var steps = typeof value === 'number' ? value : Number(String(value).trim());
    if (!Number.isInteger(steps) || steps < 1 || steps > MAX_APPROVAL_STEPS) throw inputError('INVALID_APPROVALSTEPS');
    return steps;
}

export function normalizeRecord(input, existing, role) {
    var source = { ...(existing ? fromRow(existing) : {}), ...(input || {}) };
    if (role === 'member' && existing) {
        var allowed = ['leaveType', 'needLeaveSchool', 'reason', 'destination', 'destinationDetail',
            'emergencyContact', 'ccRecipients', 'startAt', 'endAt', 'cancellationStatus', 'cancellationLocation'];
        source = { ...fromRow(existing) };
        allowed.forEach(function (field) {
            if (Object.prototype.hasOwnProperty.call(input || {}, field)) source[field] = input[field];
        });
    }
    REQUIRED.forEach(function (field) {
        if (typeof source[field] !== 'string' || !source[field].trim()) {
            throw inputError('INVALID_' + field.toUpperCase());
        }
        source[field] = source[field].trim();
    });
    source.shortName = String(source.shortName || source.name.slice(-2)).trim();
    source.dorm = String(source.dorm || '-').trim();
    source.status = STATUSES.has(source.status) ? source.status : 'pending';
    source.needLeaveSchool = Boolean(source.needLeaveSchool);
    source.destinationDetail = optionalText(source.destinationDetail, DEFAULT_DESTINATION_DETAIL, 'destinationDetail');
    source.emergencyContact = optionalText(source.emergencyContact, DEFAULT_EMERGENCY_CONTACT, 'emergencyContact');
    source.ccRecipients = optionalText(source.ccRecipients, DEFAULT_CC_RECIPIENTS, 'ccRecipients');
    source.approvalSteps = approvalSteps(source.approvalSteps);
    source.ruleText = optionalText(source.ruleText, DEFAULT_RULE_TEXT, 'ruleText');
    source.ruleEnabledAt = ruleEnabledAt(source.ruleEnabledAt);
    source.ruleOperator = optionalText(source.ruleOperator, DEFAULT_RULE_OPERATOR, 'ruleOperator');
    source.noticeText = optionalText(source.noticeText, DEFAULT_NOTICE_TEXT, 'noticeText', true);
    source.cancellationStatus = optionalText(source.cancellationStatus, '', 'cancellationStatus', true);
    source.cancellationLocation = optionalText(source.cancellationLocation, '', 'cancellationLocation', true);
    var startDate = new Date(source.startAt), endDate = new Date(source.endAt);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate <= startDate) {
        throw inputError('INVALID_TIME_RANGE');
    }
    source.startAt = startDate.toISOString();
    source.endAt = endDate.toISOString();
    return source;
}

export function randomShareId() {
    var bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, function (byte) { return byte.toString(16).padStart(2, '0'); }).join('');
}

export async function hashShareId(value) {
    var digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
    return Array.from(new Uint8Array(digest), function (byte) {
        return byte.toString(16).padStart(2, '0');
    }).join('');
}

const RECORD_FIELDS = `share_id, name, short_name, student_id,
    gender, grade, college, major, class_name, dorm, leave_type,
    need_leave_school, approver, reason, destination, status, start_at, end_at,
    created_at, updated_at, revoked_at, attachments_json,
    rule_text, rule_enabled_at, rule_operator, notice_text, approval_steps,
    emergency_contact, cc_recipients, destination_detail,
    cancellation_status, cancellation_location`;

export const RECORD_SELECT = `SELECT token_hash, ${RECORD_FIELDS} FROM leave_share_records`;
export const RECORD_LIST_SELECT = `SELECT ${RECORD_FIELDS} FROM leave_share_records`;

export function fromStudentRow(row) {
    return {
        studentId: row.student_id, name: row.name, shortName: row.short_name,
        gender: row.gender, grade: row.grade, college: row.college,
        major: row.major, className: row.class_name, dorm: row.dorm,
        recordCount: Number(row.record_count || 0)
    };
}

export const STUDENT_SELECT = `SELECT students.student_id, students.name, students.short_name,
    students.gender, students.grade, students.college, students.major, students.class_name, students.dorm,
    (SELECT COUNT(*) FROM leave_share_records AS records
     WHERE records.student_id = students.student_id) AS record_count FROM students`;

export function canAccess(user, row) {
    return user.role === 'owner' || (row && row.student_id === user.studentId);
}

export function auditStatement(db, user, action, row) {
    return db.prepare(`INSERT INTO admin_audit_log
        (actor_email, action, token_hash, student_id, student_name)
        VALUES (?1, ?2, ?3, ?4, ?5)`)
        .bind(user.email, action, row?.token_hash || null, row?.student_id || null, row?.name || null);
}
