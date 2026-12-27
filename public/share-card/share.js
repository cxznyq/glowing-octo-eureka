export const CARD_TITLE = '分享请假信息';
export const CARD_DESCRIPTION = '分享请假信息';
// 512 px JPEG made from the reference icon so WeChat reliably fetches the thumbnail.
export const CARD_IMAGE_PATH = '/share-card/assets/share-leave-card-official-512-c3f15fd769.jpg';
export const PUBLIC_SHARE_ORIGIN = '';
export const SHARE_PAGE_PATH = '/wec-counselor-leave-apps/leave/share/index.html';
// Bump when chat-card metadata changes so WeChat fetches fresh preview data.
export const CARD_VERSION = '7';

export function recordShareUrl(shareId, origin = PUBLIC_SHARE_ORIGIN) {
    if (!/^[0-9a-f]{32}$/i.test(shareId || '')) throw new Error('INVALID_SHARE_ID');
    const base = origin || globalThis.location?.origin || '';
    return `${base}${SHARE_PAGE_PATH}?id=${shareId}&needApproval=&channel=&v=${CARD_VERSION}`;
}

export function cardDetails(pageUrl) {
    return { title: CARD_TITLE, text: CARD_DESCRIPTION, url: pageUrl,
        imageUrl: new URL(CARD_IMAGE_PATH, pageUrl).href };
}
