/**
 * ClassDesk tenant configuration.
 * Duplicate this product for another institute by changing values here only.
 * Do not put WhatsApp tokens or Apps Script secrets in this file.
 */
window.CLASSDESK = {
    productName: 'ClassDesk',
    productTagline: 'Institute Control Panel',
    defaultInstituteName: 'Your Institute',
    trialDays: 14,
    supportEmail: 'hello@classdesk.app',
    plans: {
        starter: { label: 'Starter', price: '₹1,499/mo', seats: '1 institute, local backup' },
        pro: { label: 'Pro', price: '₹3,999/mo', seats: 'Cloud sync + WhatsApp + reports' },
        campus: { label: 'Campus', price: 'Custom', seats: 'Multi-branch + onboarding' }
    }
};
