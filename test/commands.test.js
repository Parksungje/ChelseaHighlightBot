import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChelseaCommand } from '../src/commands/ChelseaCommand.js';
import { CommandRouter } from '../src/discord/CommandRouter.js';
import { HighlightMessageBuilder } from '../src/discord/HighlightMessageBuilder.js';
import { Highlight } from '../src/highlights/Highlight.js';

function fakeInteraction(commandName) {
    const calls = [];
    return {
        calls,
        commandName,
        deferred: false,
        replied: false,
        isChatInputCommand: () => true,
        async deferReply() { this.deferred = true; calls.push(['defer']); },
        async editReply(payload) { calls.push(['edit', payload]); },
        async reply(payload) { calls.push(['reply', payload]); }
    };
}

test('chelsea command replies with an embed and a link button', async () => {
    const highlight = Highlight.fromScorebat({ title: 'Chelsea - Fulham', matchviewUrl: 'https://a', date: '2026-01-01' });
    const command = new ChelseaCommand({ highlights: { findLatest: async () => highlight }, messages: new HighlightMessageBuilder() });
    const interaction = fakeInteraction('chelsea');

    await command.execute(interaction);

    const [, payload] = interaction.calls.at(-1);
    assert.equal(payload.embeds[0].data.url, 'https://a');
    assert.equal(payload.components[0].components[0].data.url, 'https://a');
});

test('chelsea command reports when nothing is found', async () => {
    const command = new ChelseaCommand({ highlights: { findLatest: async () => null }, messages: new HighlightMessageBuilder() });
    const interaction = fakeInteraction('chelsea');
    await command.execute(interaction);
    assert.deepEqual(interaction.calls.at(-1), ['edit', '첼시 하이라이트를 찾을 수 없습니다.']);
});

test('router answers with an error message when a command throws', async () => {
    const failing = { definition: { name: 'boom' }, execute: async i => { await i.deferReply(); throw new Error('x'); } };
    const router = new CommandRouter({ commands: [failing], logger: { error() {} } });
    const interaction = fakeInteraction('boom');

    await router.handle(interaction);

    assert.deepEqual(interaction.calls.at(-1), ['edit', '처리 중 오류가 발생했습니다.']);
    assert.deepEqual(router.definitions, [{ name: 'boom' }]);
});

test('router ignores unknown commands', async () => {
    const router = new CommandRouter({ commands: [] });
    const interaction = fakeInteraction('nope');
    await router.handle(interaction);
    assert.equal(interaction.calls.length, 0);
});
