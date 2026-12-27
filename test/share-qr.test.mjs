import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import qrcode from '../public/admin/vendor/qrcode-generator.js';
import { recordShareUrl } from '../public/share-card/share.js';

test('share QR generator encodes the same forwardable URL used by the share dialog', () => {
    const id = '0123456789abcdef0123456789abcdef';
    globalThis.location = { origin: 'https://example.test' };
    let url;
    try { url = recordShareUrl(id); } finally { delete globalThis.location; }
    assert.equal(url, 'https://example.test/wec-counselor-leave-apps/leave/share/index.html?id=' + id + '&needApproval=&channel=&v=7');
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    const count = qr.getModuleCount();
    assert.ok(count >= 21 && count <= 177);
    for (const [row, col] of [[0, 0], [0, count - 7], [count - 7, 0]]) {
        for (let r = 0; r < 7; r++) {
            for (let c = 0; c < 7; c++) {
                const border = r === 0 || r === 6 || c === 0 || c === 6;
                const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
                assert.equal(qr.isDark(row + r, col + c), border || inner);
            }
        }
    }
});

test('admin share dialog exposes the QR code, download and automatic generation after save', async () => {
    const html = await readFile('public/admin/index.html', 'utf8');
    for (const id of ['shareQr', 'shareQrCaption', 'downloadQrButton', 'shareLink', 'shareDialog']) {
        assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
    }
    assert.match(html, /vendor\/qrcode-generator\.js/);
    const source = await readFile('public/admin/admin.js', 'utf8');
    assert.match(source, /import qrcode from '\.\/vendor\/qrcode-generator\.js'/);
    assert.match(source, /openLinkDialog\(response\.record\)/);
    assert.match(source, /function renderShareQr\(url, record\)/);
    assert.match(source, /function downloadShareQr\(\)/);
});
