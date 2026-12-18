const FALLBACK_URL = 'https://www.scorebat.com';

export class Highlight {
    constructor({ title, competition, date, url, homeBadge, thumbnail }) {
        this.title = title;
        this.competition = competition;
        this.date = date;
        this.url = url;
        this.homeBadge = homeBadge;
        this.thumbnail = thumbnail;
    }

    static fromScorebat(raw) {
        return new Highlight({
            title: raw.title || '경기 하이라이트',
            competition: raw.competition || '알 수 없는 리그',
            date: raw.date ? new Date(raw.date) : null,
            url: raw.matchviewUrl || raw.url || FALLBACK_URL,
            homeBadge: raw.side1?.url ?? null,
            thumbnail: raw.thumbnail ?? null
        });
    }
}
