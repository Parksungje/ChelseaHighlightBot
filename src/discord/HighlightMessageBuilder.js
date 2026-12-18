import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } from 'discord.js';

const CLUB_BADGE = 'https://upload.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/200px-Chelsea_FC.png';
const FALLBACK_THUMB = 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Football_pictogram.svg';
const DIVIDER = '━━━━━━━━━━━━━━━━━━━━━━━';

export class HighlightMessageBuilder {
    build(highlight) {
        return {
            embeds: [this.embed(highlight)],
            components: [this.buttons(highlight)]
        };
    }

    embed(highlight) {
        const date = highlight.date ? highlight.date.toLocaleDateString('ko-KR') : '알 수 없음';

        return new EmbedBuilder()
            .setColor('#0A3BFF')
            .setAuthor({ name: '첼시 하이라이트 알림', iconURL: CLUB_BADGE })
            .setTitle(`📺 ${highlight.title}`)
            .setURL(highlight.url)
            .setDescription([
                DIVIDER,
                '🏆 **대회**', highlight.competition, '',
                '📅 **경기 날짜**', date, '',
                '🎥 **하이라이트**', `[영상 보러 가기](${highlight.url})`,
                DIVIDER
            ].join('\n'))
            .setThumbnail(highlight.homeBadge || FALLBACK_THUMB)
            .setImage(highlight.thumbnail)
            .setFooter({ text: 'ChelseaBot • Scorebat 제공', iconURL: CLUB_BADGE });
    }

    buttons(highlight) {
        return new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setLabel('하이라이트 보기')
                .setStyle(ButtonStyle.Link)
                .setURL(highlight.url)
        );
    }
}
