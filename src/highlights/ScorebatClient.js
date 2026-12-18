const DEFAULT_URL = 'https://www.scorebat.com/video-api/v3/';

export class ScorebatClient {
    constructor({ http, url = DEFAULT_URL, timeout = 7000, logger = console }) {
        this.http = http;
        this.url = url;
        this.timeout = timeout;
        this.logger = logger;
    }

    async fetchAll() {
        try {
            const res = await this.http.get(this.url, { timeout: this.timeout });
            return res.data?.response ?? [];
        } catch (e) {
            this.logger.error('하이라이트 API 요청 실패:', e.message);
            return [];
        }
    }
}
