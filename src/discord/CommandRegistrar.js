import { REST, Routes } from 'discord.js';

export class CommandRegistrar {
    constructor({ token, clientId, guildId, logger = console }) {
        this.rest = new REST({ version: '10' }).setToken(token);
        this.clientId = clientId;
        this.guildId = guildId;
        this.logger = logger;
    }

    async register(definitions) {
        await this.rest.put(Routes.applicationGuildCommands(this.clientId, this.guildId), { body: definitions });
        this.logger.log(`명령어 등록 완료: ${definitions.map(d => `/${d.name}`).join(', ')}`);
    }
}
