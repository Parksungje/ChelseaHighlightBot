const REQUIRED_KEYS = ['DISCORD_TOKEN', 'CLIENT_ID', 'GUILD_ID'];

export class MissingConfigError extends Error {
    constructor(keys) {
        super(`환경 변수가 없습니다: ${keys.join(', ')} (.env.example 참고)`);
        this.keys = keys;
    }
}

export function loadConfig(env) {
    const missing = REQUIRED_KEYS.filter(key => !env[key]);
    if (missing.length > 0) throw new MissingConfigError(missing);

    return {
        token: env.DISCORD_TOKEN,
        clientId: env.CLIENT_ID,
        guildId: env.GUILD_ID
    };
}
