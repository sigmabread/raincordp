({
  start(api) {
    const log = (...a) => console.log("[AiredChains]", ...a);
    log("start() called");

    try {
      const unscoped = api.unscoped;
      if (!unscoped) {
        log("api.unscoped missing — aborting");
        return;
      }

      const flux = unscoped.discord?.flux;
      if (!flux || typeof flux.onFluxEventDispatched !== "function") {
        log("flux.onFluxEventDispatched not found — aborting");
        return;
      }

      // ====================================================
      // 1. FIND RESTAPI USING THE DOCUMENTED MODULE FINDER
      // ====================================================
      const { lookupModule } = unscoped.modules?.finders || {};
      if (!lookupModule) {
        log("lookupModule not found — aborting");
        return;
      }

      // Try multiple property names that RestAPI modules commonly expose.
      const candidateProps = [
        "getAPIBaseURL",
        "get",
        "post",
        "put",
        "del",
        "patch",
      ];

      let RestAPI = null;
      let foundProp = null;

      for (const prop of candidateProps) {
        const [mod] = lookupModule(
          unscoped.modules?.finders?.filters?.withProps(prop)
        );
        if (mod) {
          RestAPI = mod;
          foundProp = prop;
          log(`RestAPI found via property: "${prop}"`);
          break;
        }
      }

      if (!RestAPI) {
        log(
          "RestAPI not found via common properties. Check debug logs for available modules."
        );
        return;
      }

      log("flux ✓", "RestAPI ✓");

      // ====================================================
      // 2. CHAIN DATA (unchanged from your save)
      // ====================================================
      const CHAINS = [
        {
          id: "aired",
          label: "Aired",
          trigger: { name: "aired", id: "1568756294033084508" },
          emojis: [
            { name: "aired~1", id: "1568756300743975006" },
            { name: "aired~2", id: "1568756307563905114" },
            { name: "aired~3", id: "1568756313364635693" },
            { name: "aired~4", id: "1568756320432037928" },
            { name: "aired~5", id: "1568756326933205042" },
            { name: "aired~6", id: "1568756333690224671" },
            { name: "aired~7", id: "1568755056856277144" },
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
            { name: "clowned", id: "1215078281074970694" },
            { name: "clowning", id: "802002498767290411" },
            { name: "Clown", id: "1533119282186162256" },
            { name: "ClownNerd", id: "1334547494448791554" },
            { name: "pepeclowndance", id: "1213863188341461003" },
            { name: "pepeclown~1", id: "964815621940445184" },
            { name: "KingOfClowns", id: "1236343825644126268" },
            { name: "pepeclown", id: "1474835438068830363" },
            { name: "nerd_glasses", id: "1141898045856952400" },
            { name: "NerdMoment", id: "1195568858153619456" },
            { name: "nerd~1", id: "1064408312159940668" },
            { name: "pepenerd", id: "1216872736052351119" }
          ],
          armed: true
        },
        {
          id: "heart",
          label: "heart",
          trigger: { name: "Wumpus_Heart", id: "894720129101873173" },
          emojis: [
            { name: "blue_heart~1", id: "1564817199338758255" },
            { name: "purple_heart~1", id: "1564817005046136843" },
            { name: "red_heart", id: "1564817054278746134" },
            { name: "orange_heart~1", id: "1564816867153936505" },
            { name: "o_hearts", id: "1407746258050744441" },
            { name: "cat_heart", id: "1564817561097478164" },
            { name: "milk_heart", id: "1397599295611600948" },
            { name: "pink_blue_heart", id: "1082322977414205510" },
            { name: "F1PinkHeartGemBvnniShop", id: "1478824370481926175" },
            { name: "F2PinkTwoHearts_Bvnni", id: "1478824078285475911" },
            { name: "hearts7", id: "1568116480414064803" },
            { name: "hearts2", id: "1568116251740344431" },
            { name: "hearts1", id: "1568116171604234292" },
            { name: "hearts", id: "1158062510994362509" },
            { name: "heartbounce", id: "1577214909886898267" },
            { name: "mymelodyhearteyes", id: "1572720858319818783" },
            { name: "pinkheart", id: "1568549192283193535" },
            { name: "KbunheartsBvnniShop", id: "1479916140745593005" },
            { name: "KbunheartBvnniShop", id: "1479916198744297626" },
            { name: "heart~1", id: "1563374998003908618" },
            { name: "heart~3", id: "1573135910336208980" }
          ],
          armed: true
        }
      ];

      const processed = new Set();
      const recentlySent = new Map();

      function markSent(messageId, emojiId) {
        recentlySent.set(messageId + ":" + emojiId, Date.now());
        if (recentlySent.size > 500) {
          const cutoff = Date.now() - 15000;
          for (const [k, t] of recentlySent) {
            if (t < cutoff) recentlySent.delete(k);
          }
        }
      }

      function wasRecentlySent(messageId, emojiId) {
        const t = recentlySent.get(messageId + ":" + emojiId);
        return t != null && Date.now() - t < 15000;
      }

      async function fireChain(chain, channelId, messageId, isSuper) {
        const list = chain.emojis.filter((e) => e.id !== chain.trigger.id);
        let ok = 0;

        for (const item of list) {
          const emoji = item.name + ":" + item.id;
          const encoded = encodeURIComponent(emoji);
          const query = isSuper
            ? "?location=Message%20Reaction%20Picker&type=1"
            : "";
          const url =
            "/channels/" +
            channelId +
            "/messages/" +
            messageId +
            "/reactions/" +
            encoded +
            "/@me" +
            query;

          try {
            markSent(messageId, item.id);
            await RestAPI.put({ url });
            ok++;
          } catch (e) {
            log("react failed", item.name, e);
          }
          await new Promise((r) => setTimeout(r, 400));
        }

        log("done", chain.label, ok + "/" + list.length, "channel", channelId, "msg", messageId);
      }

      function onReactionAdd(data) {
        const channelId = data?.channel_id ?? data?.channelId;
        const messageId = data?.message_id ?? data?.messageId;
        const emojiId = data?.emoji?.id;
        if (!channelId || !messageId || !emojiId) return;

        if (wasRecentlySent(messageId, emojiId)) return;

        const isSuper =
          data.type === 1 ||
          data.burst === true ||
          (Array.isArray(data.burst_colors) && data.burst_colors.length > 0);

        for (const chain of CHAINS) {
          if (!chain.armed) continue;
          if (chain.trigger.id !== emojiId) continue;

          const key = messageId + ":" + chain.id;
          if (processed.has(key)) continue;
          processed.add(key);

          log("trigger", chain.label, isSuper ? "(SUPER)" : "", "channel", channelId, "msg", messageId);
          fireChain(chain, channelId, messageId, isSuper);
        }
      }

      // ====================================================
      // 3. SUBSCRIBE AND CLEANUP
      // ====================================================
      const unsubscribe = flux.onFluxEventDispatched(
        "MESSAGE_REACTION_ADD",
        onReactionAdd
      );
      api.cleanup(unsubscribe);

      log("subscribed to MESSAGE_REACTION_ADD");
    } catch (e) {
      console.error("[AiredChains] start error", e);
    }
  },
});
