import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HighlightService } from '../src/highlights/HighlightService.js';
import { ScorebatClient } from '../src/highlights/ScorebatClient.js';
import { Highlight } from '../src/highlights/Highlight.js';
import { loadConfig, MissingConfigError } from '../src/config/loadConfig.js';

const source = matches => ({ fetchAll: async () => matches });

test('finds the first match containing the team keyword', async () => {
    const service = new HighlightService({
        source: source([{ title: 'Arsenal - Spurs' }, { title: 'Chelsea - Fulham', matchviewUrl: 'https://a' }]),
        teamKeyword: 'Chelsea'
    });
    const highlight = await service.findLatest();
    assert.equal(highlight.title, 'Chelsea - Fulham');
    assert.equal(highlight.url, 'https://a');
});

test('returns null when no match is found', async () => {
    const service = new HighlightService({ source: source([{ title: 'Arsenal - Spurs' }, {}]), teamKeyword: 'chelsea' });
    assert.equal(await service.findLatest(), null);
});

test('fills fallbacks for missing scorebat fields', () => {
    const highlight = Highlight.fromScorebat({});
    assert.equal(highlight.title, '경기 하이라이트');
    assert.equal(highlight.competition, '알 수 없는 리그');
    assert.equal(highlight.url, 'https://www.scorebat.com');
    assert.equal(highlight.date, null);
});

test('scorebat client returns an empty list on request failure', async () => {
    const client = new ScorebatClient({
        http: { get: async () => { throw new Error('down'); } },
        logger: { error() {} }
    });
    assert.deepEqual(await client.fetchAll(), []);
});

test('config reports every missing key', () => {
    assert.throws(() => loadConfig({ DISCORD_TOKEN: 'x' }), err =>
        err instanceof MissingConfigError && err.keys.join() === 'CLIENT_ID,GUILD_ID');
    assert.deepEqual(loadConfig({ DISCORD_TOKEN: 't', CLIENT_ID: 'c', GUILD_ID: 'g' }), { token: 't', clientId: 'c', guildId: 'g' });
});
