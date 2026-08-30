import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

const app = fs.readFileSync(path.resolve(__dirname, '../app.html'), 'utf8');
const api = fs.readFileSync(path.resolve(__dirname, '../lib/classdesk-api.js'), 'utf8');
const whatsAppWebhook = fs.readFileSync(path.resolve(__dirname, '../WhatsApp_Webhook_Updated.gs'), 'utf8');

describe('PostgreSQL synchronization', () => {
  it('refreshes shared data before authenticating a login', () => {
    expect(app).toMatch(/loginForm\.addEventListener\('submit', async/);
    expect(app).toContain('await refreshAllDataFromGoogleSheets()');
  });

  it('allows login with local data when cloud refresh fails', () => {
    expect(app).toContain('Cloud database refresh failed. Logging in with local browser data.');
    expect(app).not.toContain("loginError.textContent = 'Could not load the latest Google Sheets data. Check your internet connection and try again.'");
  });

  it('uses expiring sessionStorage sessions for logged-in users', () => {
    expect(app).toContain("const SESSION_STORAGE_KEY = 'classdesk_active_session'");
    expect(app).toContain('const SESSION_TIMEOUT_MS = 30 * 60 * 1000');
    expect(app).toContain('function startSession(session)');
    expect(app).toContain('function requireActiveSession()');
    expect(app).toContain('sessionStorage.removeItem(SESSION_STORAGE_KEY)');
    expect(app).toContain('Session expired. Please login again.');
  });

  it('keeps WhatsApp access tokens out of localStorage', () => {
    expect(app).toContain("const WHATSAPP_ACCESS_TOKEN_KEY = 'classdesk_whatsapp_access_token'");
    expect(app).toContain('sessionStorage.setItem(WHATSAPP_ACCESS_TOKEN_KEY, accessToken)');
    expect(app).toMatch(/localStorage\.setItem\('classdesk_whatsapp_config', JSON\.stringify\(safeConfig\)\)/);
    expect(app).not.toContain("localStorage.setItem('classdesk_whatsapp_config', JSON.stringify(config))");
  });

  it('uses a CORS-simple content type for cloud API requests', () => {
    expect(app).toContain("'Content-Type': 'text/plain;charset=utf-8'");
  });

  it('uses record mutations and database row locking', () => {
    expect(app).toContain("action: 'mutate'");
    expect(api).toContain('FOR UPDATE');
    expect(api).toContain("request.action === 'mutate'");
  });

  it('requires the v3 backend', () => {
    expect(app).toContain('result.apiVersion !== 3');
    expect(api).toContain('const API_VERSION = 3');
  });

  it('syncs credentials required for cross-device login', () => {
    expect(api).toContain("'Admin'");
    expect(api).toContain("'Students'");
    expect(api).toContain("'Teachers'");
    expect(app).toContain('passwordHash');
    expect(app).toContain('passwordSalt');
  });

  it('does not seed a shared default admin password', () => {
    expect(app).not.toContain("password: 'Capital@123'");
    expect(app).toContain('function isInstituteSetupComplete()');
    expect(app).toContain('id="setupForm"');
    expect(api).not.toContain('function ensureDefaultAdmin()');
    expect(api).toContain('async function ensureCollections');
  });

  it('keeps database credentials on the server', () => {
    expect(app).not.toContain('DATABASE_URL');
    expect(app).not.toContain('clever-cloud.com');
    expect(api).toContain('process.env.DATABASE_URL');
    expect(app).toContain("apiUrl: '/api'");
  });

  it('refreshes after page visibility changes', () => {
    expect(app).toContain("document.addEventListener('visibilitychange'");
    expect(app).toContain('refreshAllDataFromGoogleSheets({ rerender: Boolean(currentSession) })');
  });

  it('does not request the manifest from a file URL', () => {
    expect(app).toContain("location.protocol === 'http:'");
    expect(app).not.toContain('<link rel="manifest" href="manifest.json">');
  });

  it('warns before webhook calls from file URLs', () => {
    expect(app).toContain('function hasWebOrigin()');
    expect(app).toContain('file:// pages cannot reliably call the cloud API or WhatsApp webhooks');
    expect(app).toContain('file:// blocks the PostgreSQL API and WhatsApp webhook calls');
  });

  it('renders alerts above the loading overlay with warning support', () => {
    expect(app).toContain('z-index: 11000');
    expect(app).toContain('.toast.warning');
    expect(app).toContain("container.id = 'toastContainer'");
    expect(app).toContain("toast.setAttribute('role', toastType === 'error' ? 'alert' : 'status')");
  });

  it('sends absence WhatsApp messages through a CORS-safe awaited batch', () => {
    expect(app).toContain('function normalizeWhatsAppPhone(phone)');
    expect(app).toContain('async function sendAbsenceNotifications(students, records, date)');
    expect(app).toContain('notificationResult = await sendAbsenceNotifications(students, records, date)');
    expect(app).toContain('Invalid or missing parent phone');
    expect(app).toContain("'Content-Type': 'text/plain;charset=utf-8'");
    expect(app).not.toContain('absentRecords.forEach(async');
    expect(app).toContain('response.ok && result.success');
  });

  it('explains WhatsApp template translation errors', () => {
    expect(app).toContain('function formatWhatsAppWebhookError(errorMessage)');
    expect(app).toContain('#132001');
    expect(app).toContain('WhatsApp template not found for this language');
  });

  it('shows new student WhatsApp fields in tables and exports', () => {
    expect(app).toContain('<th>Parent</th>');
    expect(app).toContain('<th>Parent WhatsApp</th>');
    expect(app).toContain('<th>WA Status</th>');
    expect(app).toContain('function renderWhatsAppStatus(student)');
    expect(app).toContain("'Parent Name', 'Parent WhatsApp', 'WhatsApp Opt Out'");
  });

  it('adds compliance WhatsApp notices for parents', () => {
    expect(app).toContain("case 'compliance': renderAdminCompliance(); break;");
    expect(app).toContain('function renderAdminCompliance()');
    expect(app).toContain('async function sendParentComplianceNotice(student, notice)');
    expect(app).toContain("noticeType: 'compliance'");
    expect(app).toContain('noticeDate: new Date(notice.date).toLocaleDateString');
    expect(app).toContain("result.data.noticeType !== 'compliance'");
    expect(app).toContain('Webhook did not confirm the template used');
    expect(app).toContain('Homework not completed and misbehavior');
    expect(app).toContain('function openComplianceNoticeWhatsApp()');
    expect(app).toContain('https://wa.me/${parentPhone}?text=${encodeURIComponent(message)}');
  });

  it('routes compliance notices to a separate webhook template contract', () => {
    expect(whatsAppWebhook).toContain('function normalizeNoticeType(noticeType)');
    expect(whatsAppWebhook).toContain("if (value === 'compliance' || value === 'compliance_notice') return 'compliance';");
    expect(whatsAppWebhook).toContain("const noticeType = normalizeNoticeType(data.noticeType)");
    expect(whatsAppWebhook).toContain("text: data.noticeDate || data.date || ''");
    expect(whatsAppWebhook).toContain("return sendToWhatsAppAPI(payload, config, 'compliance')");
    expect(whatsAppWebhook).toContain('templateName: payload.template && payload.template.name');
    expect(whatsAppWebhook).toContain('templateLanguage: payload.template && payload.template.language && payload.template.language.code');
    expect(whatsAppWebhook).toContain('data.noticeDate || data.date');
  });
});
