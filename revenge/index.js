// index.js — Revenge plugin, plain JavaScript
// Emoji reaction chains: aired / clown / heart

let onFluxEventDispatched = null;
try {
    ({ onFluxEventDispatched } = require("@revenge-mod/discord/flux"));
} catch (e) {
    console.error("[AiredChains] Failed to load @revenge-mod/discord/flux:", e);
}

// ============================================================
// 1. CHAIN DATA
// ============================================================

const CHAINS = [
    {
        id: "aired",
        label: "Aired",
        trigger: { name: "aired", id: "1568756294033084508" },
        emojis: [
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
            { name: "aired~29", id: "1579295863405150330" }
        ],
        armed: true
    },
    {
        id: "clown",
        label: "Clown",
        trigger: { name: "clownanimated~1", id: "1159263913746116699" },
        emojis: [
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
            { name: "pepenerd",        id: "1216872736052351119" }
        ],
        armed: true
    },
    {
        id: "heart",
        label: "heart",
        trigger: { name: "Wumpus_Heart", id: "894720129101873173" },
        emojis: [
            { name: "blue_heart~1",            id: "1564817199338758255" },
            { name: "purple_heart~1",          id: "1564817005046136843" },
            { name: "red_heart",               id: "1564817054278746134" },
            { name: "orange_heart~1",          id: "1564816867153936505" },
            { name: "o_hearts",                id: "1407746258050744441" },
            { name: "cat_heart",               id: "1564817561097478164" },
            { name: "milk_heart",              id: "1397599295611600948" },
            { name: "pink_blue_heart",         id: "1082322977414205510" },
            { name: "F1PinkHeartGemBvnniShop", id: "1478824370481926175" },
            { name: "F2PinkTwoHearts_Bvnni",   id: "1478824078285475911" },
            { name: "hearts7",                 id: "1568116480414064803" },
            { name: "hearts2",                 id: "1568116251740344431" },
            { name: "hearts1",                 id: "1568116171604234292" },
            { name: "hearts",                  id: "1158062510994362509" },
            { name: "heartbounce",             id: "1577214909886898267" },
            { name: "mymelodyhearteyes",       id: "1572720858319818783" },
            { name: "pinkheart",               id: "1568549192283193535" },
            { name: "KbunheartsBvnniShop",     id: "1479916140745593005" },
            { name: "KbunheartBvnniShop",      id: "1479916198744297626" },
            { name: "heart~1",                 id: "1563374998003908618" },
            { name: "heart~3",                 id: "1573135910336208980" }
        ],
        armed: true
    }
];

// ============================================================
// 2. RUNTIME
// ============================================================

const processed = new Set();

function expand(chain) {
    return chain.emojis.filter(function (e) { return e.id !== chain.trigger.id; });
}

async function react(channelId, messageId, name, id) {
    const emoji = name + ":" + id;
    const url = "https://discord.com/api/v9/channels/" + channelId +
                "/messages/" + messageId +
                "/reactions/" + encodeURIComponent(emoji) + "/@me";
    try {
        const res = await fetch(url, { method: "PUT" });
        return res.ok;
    } catch (e) {
        return false;
    }
}

async function fireChain(chain, channelId, messageId) {
    const list = expand(chain);
    if (!list.length) return;

    let ok = 0;
    for (const item of list) {
        if (await react(channelId, messageId, item.name, item.id)) ok++;
        await new Promise(function (r) { setTimeout(r, 400); });
    }
    console.log("[AiredChains] [" + chain.label + "] " + ok + "/" + list.length +
                " -> channel " + channelId + " / msg " + messageId);
}

function onReactionAdd(data) {
    const channelId = data && (data.channel_id || data.channelId);
    const messageId = data && (data.message_id || data.messageId);
    const emojiId = data && data.emoji && data.emoji.id;
    if (!channelId || !messageId || !emojiId) return;

    for (const chain of CHAINS) {
        if (!chain.armed) continue;
        if (chain.trigger.id !== emojiId) continue;

        const key = messageId + ":" + chain.id;
        if (processed.has(key)) continue;
        processed.add(key);

        console.log("[AiredChains] [" + chain.label + "] trigger · channel " +
                    channelId + " · msg " + messageId);
        fireChain(chain, channelId, messageId);
    }
}

// ============================================================
// 3. PLUGIN EXPORT
// ============================================================

let unsubscribe = null;

module.exports = {
    start: function () {
        if (!onFluxEventDispatched) {
            console.error("[AiredChains] flux API unavailable — plugin inert.");
            return;
        }
        unsubscribe = onFluxEventDispatched("MESSAGE_REACTION_ADD", onReactionAdd);
        console.log("[AiredChains] started · " +
            CHAINS.map(function (c) { return c.label + (c.armed ? "●" : "○"); }).join(" | "));
    },

    stop: function () {
        if (unsubscribe) {
            try { unsubscribe(); } catch (e) {}
            unsubscribe = null;
        }
        console.log("[AiredChains] stopped");
    }
};
