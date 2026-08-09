// Anime Avatar API Integration & Collection Engine

export const ANIME_AVATAR_APIS = [
  { name: 'Nekos.best API', fetch: async () => {
      const res = await fetch('https://nekos.best/api/v2/neko', { signal: AbortSignal.timeout(3000) });
      const data = await res.json();
      return data.results[0].url;
  }},
  { name: 'Waifu.pics API', fetch: async () => {
      const res = await fetch('https://api.waifu.pics/sfw/waifu', { signal: AbortSignal.timeout(3000) });
      const data = await res.json();
      return data.url;
  }},
  { name: 'DiceBear Lorelei Anime API', fetch: async () => {
      const seed = Math.random().toString(36).substring(7);
      return `https://api.dicebear.com/7.x/lorelei/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
  }},
  { name: 'DiceBear Adventurer API', fetch: async () => {
      const seed = Math.random().toString(36).substring(7);
      return `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;
  }},
  { name: 'Waifu.pics Neko API', fetch: async () => {
      const res = await fetch('https://api.waifu.pics/sfw/neko', { signal: AbortSignal.timeout(3000) });
      const data = await res.json();
      return data.url;
  }},
];

// Curated high quality anime artwork & animated avatar fallbacks
export const CURATED_ANIME_AVATARS = [
  'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHpueG5zZ3E0eHhuemdzcTR4eG56Z3NxNHh4bnpnc3E0eHhucXpueSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/Lp887fC04Oq2oH+AOk/giphy.gif',
  'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExbTZuaWNqd2sydzI1Z2R0NGt5czNmMG5reG1tbWVrYXd1MDRocnRmdSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/eYESDEALOQnjT61Pfz/giphy.gif',
  'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOHp1ZHk5OW4wMnliZDRiaXNmeHpsbzNveHNreGR1enB5OWsyYmp2biZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/26hpKMTa544M3B236/giphy.gif',
  'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExOThucWFrcTJuaGN6eDcxZnAybmlvaTZoamcyYXdhNWVzeTB6ejg1OCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/131tYQapOdbN3G/giphy.gif',
  `https://api.dicebear.com/7.x/lorelei/svg?seed=KawaiiNeko${Math.floor(Math.random()*10000)}&backgroundColor=ffd5dc,b6e3f4`,
  `https://api.dicebear.com/7.x/adventurer/svg?seed=ChibiHero${Math.floor(Math.random()*10000)}&backgroundColor=c0aede,ffdfbf`,
  `https://api.dicebear.com/7.x/bottts/svg?seed=MechaKawaii${Math.floor(Math.random()*10000)}&backgroundColor=d1d4f9`
];

/**
 * Returns a fast random anime avatar URL synchronously (useful for default state initialization)
 */
export function getRandomAnimeAvatar(): string {
  const seed = Math.random().toString(36).substring(2, 8);
  const randomIndex = Math.floor(Math.random() * CURATED_ANIME_AVATARS.length);
  return CURATED_ANIME_AVATARS[randomIndex] || `https://api.dicebear.com/7.x/lorelei/svg?seed=${seed}&backgroundColor=ffd5dc,b6e3f4`;
}

/**
 * Asynchronously fetches a new random anime profile picture from live anime APIs
 */
export async function fetchRandomAnimeAvatarFromApi(): Promise<{ url: string; apiName: string }> {
  // Shuffle API list
  const apis = [...ANIME_AVATAR_APIS].sort(() => Math.random() - 0.5);

  for (const api of apis) {
    try {
      const url = await api.fetch();
      if (url && typeof url === 'string') {
        return { url, apiName: api.name };
      }
    } catch (e) {
      console.warn(`Anime API ${api.name} failed, trying next...`, e);
    }
  }

  // Fallback to random SVG generator if network fails
  const seed = Math.random().toString(36).substring(2, 9);
  return {
    url: `https://api.dicebear.com/7.x/lorelei/svg?seed=Kawaii${seed}&backgroundColor=ffd5dc,b6e3f4,c0aede`,
    apiName: 'DiceBear Lorelei Engine'
  };
}
