const ERROR_MESSAGE = '처리 중 오류가 발생했습니다.';

export class CommandRouter {
    constructor({ commands, logger = console }) {
        this.commands = new Map(commands.map(command => [command.definition.name, command]));
        this.logger = logger;
    }

    get definitions() {
        return [...this.commands.values()].map(command => command.definition);
    }

    async handle(interaction) {
        if (!interaction.isChatInputCommand()) return;
        const command = this.commands.get(interaction.commandName);
        if (!command) return;

        try {
            await command.execute(interaction);
        } catch (err) {
            this.logger.error('인터랙션 오류:', err);
            await this.replyError(interaction);
        }
    }

    async replyError(interaction) {
        const reply = interaction.deferred || interaction.replied
            ? interaction.editReply(ERROR_MESSAGE)
            : interaction.reply({ content: ERROR_MESSAGE, ephemeral: true });
        await reply.catch(() => {});
    }
}
