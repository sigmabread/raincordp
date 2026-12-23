// aired.plugin.ts — Rain plugin
// Emoji Chains: aired / clown / heart

import { definePlugin } from "@utils/types";
import { storage } from "@api/storage";

// ============================================================
// 1. CHAIN DATA (from your latest save)
// ============================================================

const DEFAULT_AIRED_TRIGGER = { name: "aired", id: "1568756294033084508" };

const DEFAULT_AIRED_EMOJIS = [
    { name: "aired~1",  id: "1568756300743975006" },
    { name: "aired~2",  id: "1568756307563905114" },
    { name: "aired~3",  id: "1568756313364635693" },
    { name: "aired~4",  id: "1568756320432037928" },
    { name: "aired~5",  id: "1568756326933205042" },
    { name: "aired~6",  id: "1568756333690224671" },
    { name: "aired~7",  id: "1568755056856277144" },
    { name: "aired~22", id: "1579295780769103912" },
    { name: "aired~23", id: "1579295801618993193" },
    { name: "aired~32", id: "1579295891242885231" },
    { name: "aired~33", id: "1579295906367279165" },
    { name: "aired~34", id: "1579295922255433881" },
    { name: "aired~35", id: "1579295927112564976" },
    { name: "aired~24", id: "1579295811219497103" },
    { name: "aired~25", id: "1579295818433699980" },
    { name: "aired~26", id: "1579295827191398451" },
    { name: "aired~27", id: "1579295834976161894" },
    { name: "aired~28", id: "1579295843964690574" },
    { name: "aired~29", id: "1579295863405150330" },
];

const DEFAULT_CLOWN_TRIGGER = { name: "clownanimated~1", id: "1159263913746116699" };

const DEFAULT_CLOWN_EMOJIS = [
    { name: "clownanimated~1", id: "1159263913746116699" },
    { name: "clowned",         id: "1215078281074970694" },
    { name: "clowning",        id: "802002498767290411" },
    { name: "Clown",           id: "1533119282186162256" },
    { name: "ClownNerd",       id: "1334547494448791554" },
    { name: "pepeclowndance",  id: "1213863188341461003" },
    { name: "pepeclown~1",     id: "964815621940445184" },
    { name: "KingOfClowns",    id: "1236343825644126268" },
    { name: "pepeclown",       id: "1474835438068830363" },
    { name: "nerd_glasses",    id: "1141898045856952400" },
    { name: "NerdMoment",      id: "1195568858153619456" },
    { name: "nerd~1",          id: "1064408312159940668" },
    { name: "pepenerd",        id: "1216872736052351119" },
];

const DEFAULT_HEART_TRIGGER = { name: "Wumpus_Heart", id: "894720129101873173" };

const DEFAULT_HEART_EMOJIS = [
    { name: "Wumpus_Heart",             id: "894720129101873173" },
    { name: "blue_heart~1",             id: "1564817199338758255" },
    { name: "purple_heart~1",           id: "1564817005046136843" },
    { name: "red_heart",                id: "1564817054278746134" },
    { name: "orange_heart~1",           id: "1564816867153936505" },
    { name: "o_hearts",                 id: "1407746258050744441" },
    { name: "cat_heart",                id: "1564817561097478164" },
    { name: "milk_heart",               id: "1397599295611600948" },
    { name: "pink_blue_heart",          id: "1082322977414205510" },
    { name: "F1PinkHeartGemBvnniShop",  id: "1478824370481926175" },
    { name: "F2PinkTwoHearts_Bvnni",    id: "1478824078285475911" },
    { name: "hearts7",                  id: "1568116480414064803" },
    { name: "hearts2",                  id: "1568116251740344431" },
    { name: "hearts1",                  id: "1568116171604234292" },
    { name: "hearts",                   id: "1158062510994362509" },
    { name: "heartbounce",              id: "1577214909886898267" },
    { name: "mymelodyhearteyes",        id: "1572720858319818783" },
    { name: "pinkheart",                id: "1568549192283193535" },
    { name: "KbunheartsBvnniShop",      id: "1479916140745593005" },
    { name: "KbunheartBvnniShop",       id: "1479916198744297626" },
    { name: "heart~1",                  id: "1563374998003908618" },
    { name: "heart~3",                  id: "1573135910336208980" },
];

// ============================================================
// 2. TYPES
// ============================================================

type EmojiRef = { name: string; id: string };

type Chain = {
    id: string;
    label: string;
    builtin: boolean;
    trigger: EmojiRef;
    emojis: EmojiRef[];
    includeOriginals: boolean;
    superMode: "auto" | "always" | "never";
    armed: boolean;
};

// ============================================================
// 3. STORAGE  (handles both @api/storage shapes)
// ============================================================

const STORAGE_KEY = "aired_chains_v1";

function storageGet(key: string): Chain[] | null {
    try {
        // Rain / Vencord style: storage.get(key)
        if (typeof (storage as any).get === "function") {
            const v = (storage as any).get(key);
            return v ?? null;
        }
        // localStorage style fallback
        if (typeof (storage as any).getItem === "function") {
            const raw = (storage as any).getItem(key);
            return raw ? JSON.parse(raw) : null;
        }
    } catch {}
    return null;
}

function storageSet(key: string, value: Chain[]) {
    try {
        if (typeof (storage as any).set === "function") {
            (storage as any).set(key, value);
            return;
        }
        if (typeof (storage as any).setItem === "function") {
            (storage as any).setItem(key, JSON.stringify(value));
            return;
        }
    } catch {}
}

function defaultChains(): Chain[] {
    return [
        {
            id: "aired", label: "Aired", builtin: true,
            trigger: DEFAULT_AIRED_TRIGGER,
            emojis: DEFAULT_AIRED_EMOJIS,
            includeOriginals: true, superMode: "auto", armed: true,
        },
        {
            id: "clown", label: "Clown", builtin: true,
            trigger: DEFAULT_CLOWN_TRIGGER,
            emojis: DEFAULT_CLOWN_EMOJIS,
            includeOriginals: true, superMode: "auto", armed: true,
        },
        {
            id: "chain_ohx9m7eu", label: "heart", builtin: false,
            trigger: DEFAULT_HEART_TRIGGER,
            emojis: DEFAULT_HEART_EMOJIS,
            includeOriginals: true, superMode: "auto", armed: true,
        },
    ];
}

function loadChains(): Chain[] {
    const saved = storageGet(STORAGE_KEY);
    if (Array.isArray(saved) && saved.length) {
        const list = saved.map((c) => ({
            ...c,
            trigger: c.trigger ?? { name: "", id: "" },
            emojis: c.emojis ?? [],
            includeOriginals: c.includeOriginals !== false,
            superMode: c.superMode ?? "auto",
            armed: !!c.armed,
        }));
        const ids = new Set(list.map((c) => c.id));
        for (const d of defaultChains()) {
            if (d.builtin && !ids.has(d.id)) list.push(d);
        }
        return list;
    }
    return defaultChains();
}

function saveChains(chains: Chain[]) {
    storageSet(STORAGE_KEY, chains);
}

// ============================================================
// 4. RUNTIME STATE
// ============================================================

let chains: Chain[] = [];
const processed = new Set<string>();

function expandChain(chain: Chain): EmojiRef[] {
    const out: EmojiRef[] = [];
    for (const e of chain.emojis) {
        if (chain.includeOriginals && (!chain.trigger || e.id !== chain.trigger.id)) {
            out.push({ name: e.name, id: e.id });
        }
    }
    return out;
}

function isProcessed(messageId: string, chainId: string): boolean {
    return processed.has(`${messageId}:${chainId}`);
}

function markProcessed(messageId: string, chainId: string) {
    processed.add(`${messageId}:${chainId}`);
    if (processed.size > 5000) {
        const keep = [...processed].slice(-2000);
        processed.clear();
        keep.forEach((k) => processed.add(k));
    }
}

// ============================================================
// 5. REACTIONS  (absolute URL — fixes 404s)
// ============================================================

async function react(
    channelId: string,
    messageId: string,
    name: string,
    id: string,
    isSuper: boolean
): Promise<boolean> {
    const emojiStr = `${name}:${id}`;
    const query = isSuper ? "?location=Message%20Reaction%20Picker&type=1" : "";
    const url =
        `https://discord.com/api/v9/channels/${channelId}/messages/${messageId}` +
        `/reactions/${encodeURIComponent(emojiStr)}/@me${query}`;

    try {
        const res = await fetch(url, { method: "PUT" });
        return res.ok;
    } catch {
        return false;
    }
}

async function executeChain(
    chain: Chain,
    channelId: string,
    messageId: string,
    triggerIsSuper: boolean
) {
    const useSuper =
        chain.superMode === "always" ? true
        : chain.superMode === "never" ? false
        : !!triggerIsSuper;

    const list = expandChain(chain);
    if (!list.length) {
        console.warn(`[${chain.label}] nothing to react with.`);
        return;
    }

    let ok = 0;
    for (const item of list) {
        if (await react(channelId, messageId, item.name, item.id, useSuper)) ok++;
        await new Promise((r) => setTimeout(r, 400));
    }
    console.log(
        `[${chain.label}] ${ok}/${list.length} reaction(s)${useSuper ? " (SUPER)" : ""} ` +
        `→ channel ${channelId} / msg ${messageId}`
    );
}

// ============================================================
// 6. EVENT HANDLER  (accepts snake_case + camelCase)
// ============================================================

function handleReactionAdd(payload: any) {
    const channelId = payload?.channel_id ?? payload?.channelId;
    const messageId = payload?.message_id ?? payload?.messageId;
    const emojiId = payload?.emoji?.id ?? payload?.emojiId;

    if (!channelId || !messageId || !emojiId) return;

    const isSuper =
        payload?.type === 1 ||
        payload?.burst === true ||
        (Array.isArray(payload?.burst_colors) && payload.burst_colors.length > 0);

    for (const chain of chains) {
        if (!chain.armed || !chain.trigger?.id) continue;
        if (chain.trigger.id !== emojiId) continue;
        if (isProcessed(messageId, chain.id)) continue;

        markProcessed(messageId, chain.id);
        console.log(
            `[${chain.label}] trigger${isSuper ? " (SUPER)" : ""} · channel ${channelId} · msg ${messageId}`
        );
        executeChain(chain, channelId, messageId, isSuper);
    }
}

// ============================================================
// 7. PLUGIN DEFINITION
// ============================================================

export default definePlugin({
    name: "AiredChains",
    description: "Emoji reaction chains (aired / clown / heart)",
    authors: ["you"],

    // Declarative Flux subscription — no manual FluxDispatcher import needed.
    flux: {
        MESSAGE_REACTION_ADD(data: any) {
            handleReactionAdd(data);
        },
    },

    start() {
        chains = loadChains();
        saveChains(chains);
        console.log(
            `Aired chains started · ${chains
                .map((c) => `${c.label}${c.armed ? "●" : "○"}`)
                .join(" | ")}`
        );
    },

    stop() {
        saveChains(chains);
        console.log("Aired chains stopped.");
    },
});
