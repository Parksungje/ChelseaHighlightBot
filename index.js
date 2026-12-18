import 'dotenv/config';
import {
    Client,
    Events,
    GatewayIntentBits,
    EmbedBuilder,
    REST,
    Routes,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} from 'discord.js';
import axios from 'axios';

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

const SCOREBAT_URL = 'https://www.scorebat.com/video-api/v3/';
const FALLBACK_URL = 'https://www.scorebat.com';
const CLUB_BADGE = 'https://upload.wikimedia.org/wikipedia/en/thumb/c/cc/Chelsea_FC.svg/200px-Chelsea_FC.png';
const FALLBACK_THUMB = 'https://upload.wikimedia.org/wikipedia/commons/6/6f/Football_pictogram.svg';
const TEAM_KEYWORD = 'chelsea';
const DIVIDER = '━━━━━━━━━━━━━━━━━━━━━━━';

const commands = [
    {
        name: 'chelsea',
        description: '최신 첼시 경기 하이라이트를 보여줍니다'
    }
];

function requireEnv() {
    const missing = ['DISCORD_TOKEN', 'CLIENT_ID', 'GUILD_ID'].filter(key => !process.env[key]);
    if (missing.length > 0) {
        console.error(`환경 변수가 없습니다: ${missing.join(', ')} (.env.example 참고)`);
        process.exit(1);
    }
}

async function fetchAllHighlights() {
    try {
        const res = await axios.get(SCOREBAT_URL, { timeout: 7000 });
        return res.data.response || [];
    } catch (e) {
        console.error('하이라이트 API 요청 실패:', e.message);
        return [];
    }
}

async function findChelseaHighlight() {
    const list = await fetchAllHighlights();
    return list.find(match => match.title?.toLowerCase().includes(TEAM_KEYWORD));
}

function highlightUrl(data) {
    return data.matchviewUrl || data.url || FALLBACK_URL;
}

function buildHighlightEmbed(data) {
    const url = highlightUrl(data);
    const date = data.date ? new Date(data.date).toLocaleDateString('ko-KR') : '알 수 없음';
    const competition = data.competition || '알 수 없는 리그';

    return new EmbedBuilder()
        .setColor('#0A3BFF')
        .setAuthor({ name: '첼시 하이라이트 알림', iconURL: CLUB_BADGE })
        .setTitle(`📺 ${data.title || '경기 하이라이트'}`)
        .setURL(url)
        .setDescription([
            DIVIDER,
            '🏆 **대회**', competition, '',
            '📅 **경기 날짜**', date, '',
            '🎥 **하이라이트**', `[영상 보러 가기](${url})`,
            DIVIDER
        ].join('\n'))
        .setThumbnail(data.side1?.url || FALLBACK_THUMB)
        .setImage(data.thumbnail || null)
        .setFooter({ text: 'ChelseaBot • Scorebat 제공', iconURL: CLUB_BADGE });
}

function buildButtons(data) {
    return new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setLabel('하이라이트 보기')
            .setStyle(ButtonStyle.Link)
            .setURL(highlightUrl(data))
    );
}

async function registerCommands() {
    const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
    await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: commands });
    console.log('명령어 등록 완료: /chelsea');
}

async function replyWithHighlight(interaction) {
    await interaction.deferReply();
    const data = await findChelseaHighlight();
    if (!data) {
        await interaction.editReply('첼시 하이라이트를 찾을 수 없습니다.');
        return;
    }
    await interaction.editReply({ embeds: [buildHighlightEmbed(data)], components: [buildButtons(data)] });
}

const handlers = {
    chelsea: replyWithHighlight
};

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, ready => {
    console.log(`봇 로그인 완료: ${ready.user.tag}`);
});

client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;
    const handler = handlers[interaction.commandName];
    if (!handler) return;

    try {
        await handler(interaction);
    } catch (err) {
        console.error('인터랙션 오류:', err);
        const message = '처리 중 오류가 발생했습니다.';
        if (interaction.deferred || interaction.replied) await interaction.editReply(message).catch(() => {});
        else await interaction.reply({ content: message, ephemeral: true }).catch(() => {});
    }
});

requireEnv();
try {
    await registerCommands();
} catch (e) {
    console.error('명령어 등록 실패:', e);
}
await client.login(DISCORD_TOKEN);
