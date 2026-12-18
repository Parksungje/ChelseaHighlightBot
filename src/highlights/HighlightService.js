import { Highlight } from './Highlight.js';

export class HighlightService {
    constructor({ source, teamKeyword }) {
        this.source = source;
        this.teamKeyword = teamKeyword.toLowerCase();
    }

    async findLatest() {
        const matches = await this.source.fetchAll();
        const match = matches.find(m => m.title?.toLowerCase().includes(this.teamKeyword));
        return match ? Highlight.fromScorebat(match) : null;
    }
}
