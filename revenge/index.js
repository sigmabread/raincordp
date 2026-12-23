(function (vendetta) {  
    const { FluxDispatcher } = vendetta.metro.common;  
    const { getToken } = vendetta.metro.findByProps("getToken");  
  
    const CHAINS = [ /* ...your existing CHAINS array, unchanged... */ ];  
  
    const processed = new Set();  
  
    function expand(chain) {  
        return chain.emojis.filter(e => e.id !== chain.trigger.id);  
    }  
  
    async function react(channelId, messageId, name, id) {  
        const emoji = name + ":" + id;  
        const url = "https://discord.com/api/v9/channels/" + channelId +  
                    "/messages/" + messageId +  
                    "/reactions/" + encodeURIComponent(emoji) + "/@me";  
        try {  
            const res = await fetch(url, {  
                method: "PUT",  
                headers: { "Authorization": getToken() }  
            });  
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
            await new Promise(r => setTimeout(r, 400));  
        }  
        console.log("[AiredChains] [" + chain.label + "] " + ok + "/" + list.length);  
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
            fireChain(chain, channelId, messageId);  
        }  
    }  
  
    return {  
        onLoad() {  
            FluxDispatcher.subscribe("MESSAGE_REACTION_ADD", onReactionAdd);  
            console.log("[AiredChains] started");  
        },  
        onUnload() {  
            FluxDispatcher.unsubscribe("MESSAGE_REACTION_ADD", onReactionAdd);  
            console.log("[AiredChains] stopped");  
        }  
    };  
})
