export class ChelseaCommand {
    constructor({ highlights, messages }) {
        this.highlights = highlights;
        this.messages = messages;
    }

    get definition() {
        return { name: 'chelsea', description: '최신 첼시 경기 하이라이트를 보여줍니다' };
    }

    async execute(interaction) {
        await interaction.deferReply();
        const highlight = await this.highlights.findLatest();
        if (!highlight) {
            await interaction.editReply('첼시 하이라이트를 찾을 수 없습니다.');
            return;
        }
        await interaction.editReply(this.messages.build(highlight));
    }
}
