import 'dotenv/config';
import axios from 'axios';
import { Client, Events, GatewayIntentBits } from 'discord.js';
import { loadConfig, MissingConfigError } from './src/config/loadConfig.js';
import { ScorebatClient } from './src/highlights/ScorebatClient.js';
import { HighlightService } from './src/highlights/HighlightService.js';
import { HighlightMessageBuilder } from './src/discord/HighlightMessageBuilder.js';
import { ChelseaCommand } from './src/commands/ChelseaCommand.js';
import { CommandRouter } from './src/discord/CommandRouter.js';
import { CommandRegistrar } from './src/discord/CommandRegistrar.js';

function readConfig() {
    try {
        return loadConfig(process.env);
    } catch (e) {
        if (!(e instanceof MissingConfigError)) throw e;
        console.error(e.message);
        process.exit(1);
    }
}

const config = readConfig();

const highlights = new HighlightService({
    source: new ScorebatClient({ http: axios }),
    teamKeyword: 'chelsea'
});
const router = new CommandRouter({
    commands: [new ChelseaCommand({ highlights, messages: new HighlightMessageBuilder() })]
});

try {
    await new CommandRegistrar(config).register(router.definitions);
} catch (e) {
    console.error('명령어 등록 실패:', e);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.once(Events.ClientReady, ready => console.log(`봇 로그인 완료: ${ready.user.tag}`));
client.on(Events.InteractionCreate, interaction => router.handle(interaction));
await client.login(config.token);
