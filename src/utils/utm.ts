export interface UtmAttribution {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  referrer: string;
}

const STORAGE_KEY = 'gi_digital_utm_session';

export function captureUtmAttribution(): UtmAttribution {
  try {
    const params = new URLSearchParams(window.location.search);
    const fresh: UtmAttribution = {
      utmSource: params.get('utm_source') ?? '',
      utmMedium: params.get('utm_medium') ?? '',
      utmCampaign: params.get('utm_campaign') ?? '',
      referrer: document.referrer && !document.referrer.includes(window.location.host)
        ? document.referrer.slice(0, 300)
        : '',
    };

    if (fresh.utmSource || fresh.utmMedium || fresh.utmCampaign || fresh.referrer) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }

    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as UtmAttribution;
    }
    return fresh;
  } catch {
    return { utmSource: '', utmMedium: '', utmCampaign: '', referrer: '' };
  }
}
