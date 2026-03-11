/**
 * ╔══════════════════════════════════════════════════════════╗
 * ║        FEBERLIC SOVGA BOT — To'liq Support Tizimi       ║
 * ║   User ↔ Admin ikki tomonlama muloqot + yutuq tizimi    ║
 * ╚══════════════════════════════════════════════════════════╝
 *
 * O'rnatish:
 *   npm install node-telegram-bot-api
 *
 * Ishga tushirish:
 *   node feberlic_bot.js
 */

const TelegramBot = require("node-telegram-bot-api");

// ════════════════════════════════════════
//  SOZLAMALAR — bularni o'zgartiring
// ════════════════════════════════════════
const BOT_TOKEN  = "8155876430:AAHkemWSy0oq5MCP1zRrpFCYWmfoE8cTjbk";
const CHANNEL_ID = "-1003150862660"; // Yopiq kanal (baza)

// Admin ID larini shu yerga qo'shing
// Telegram ID ni bilish: @userinfobot ga /start yozing
const ADMIN_IDS = [
  8463609948,   // Feberlic Admin
];

// ════════════════════════════════════════
//  BOT
// ════════════════════════════════════════
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// ════════════════════════════════════════
//  XOTIRA (production da MongoDB/Redis)
// ════════════════════════════════════════

// Barcha foydalanuvchilar: userId → { firstName, lastName, username, phone, chatId }
const users = new Map();

// Aktiv suhbatlar: adminId → userId (admin hozir kimga javob berayapti)
const adminReplying = new Map();

// User holatlari: userId → { step, data }
const userStates = new Map();

// Ishlatilgan kodlar
const usedCodes = new Set();

// ════════════════════════════════════════
//  YORDAMCHI FUNKSIYALAR
// ════════════════════════════════════════
function isAdmin(id) {
  return ADMIN_IDS.includes(Number(id));
}

function dateNow() {
  const n = new Date();
  return (
    n.getDate().toString().padStart(2,"0") + "." +
    (n.getMonth()+1).toString().padStart(2,"0") + "." +
    n.getFullYear() + " " +
    n.getHours().toString().padStart(2,"0") + ":" +
    n.getMinutes().toString().padStart(2,"0")
  );
}

function userTag(u) {
  if (!u) return "Noma'lum";
  const name = [u.firstName, u.lastName].filter(Boolean).join(" ") || "Foydalanuvchi";
  return u.username ? `${name} (@${u.username})` : name;
}

async function notifyAdmins(text, extra = {}) {
  for (const adminId of ADMIN_IDS) {
    try {
      await bot.sendMessage(adminId, text, { parse_mode: "Markdown", ...extra });
    } catch (e) {
      console.error(`Admin ${adminId} ga yuborishda xato:`, e.message);
    }
  }
}

async function sendToChannel(text) {
  try {
    await bot.sendMessage(CHANNEL_ID, text, { parse_mode: "Markdown" });
  } catch (e) {
    console.error("Kanalga yuborishda xato:", e.message);
  }
}

// ════════════════════════════════════════
//  KLAVIATURALAR
// ════════════════════════════════════════
const userMainKb = {
  reply_markup: {
    keyboard: [
      ["🎁 Yutuqni tekshirish", "💬 Murojaat yuborish"],
      ["📞 Aloqa",              "ℹ️ Ma'lumot"],
    ],
    resize_keyboard: true,
  },
};

const cancelKb = {
  reply_markup: {
    keyboard: [["❌ Bekor qilish"]],
    resize_keyboard: true,
    one_time_keyboard: true,
  },
};

const adminMainKb = {
  reply_markup: {
    keyboard: [
      ["👥 Foydalanuvchilar", "📊 Statistika"],
      ["📢 Hammaga xabar",    "✍️ Usерga yoz"],
      ["🛑 Javob rejimidan chiq"],
    ],
    resize_keyboard: true,
  },
};

// ════════════════════════════════════════
//  /start
// ════════════════════════════════════════
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  const from   = msg.from;

  // Foydalanuvchini saqlash
  users.set(chatId, {
    chatId,
    firstName: from.first_name || "",
    lastName:  from.last_name  || "",
    username:  from.username   || "",
    joinDate:  dateNow(),
  });

  userStates.delete(chatId);

  if (isAdmin(chatId)) {
    // Admin paneli
    return bot.sendMessage(
      chatId,
      `👑 *Admin paneliga xush kelibsiz!*\n\n` +
      `Siz foydalanuvchilar bilan muloqot qila olasiz.\n\n` +
      `📌 *Foydalanuvchiga javob berish:*\n` +
      `User xabar yuborganida sizga forward keladi — javob tugmasini bosing.\n\n` +
      `Yoki: \`/reply [userId] [matn]\``,
      { parse_mode: "Markdown", ...adminMainKb }
    );
  }

  // Oddiy user
  const name = from.first_name || "Mehmon";
  return bot.sendMessage(
    chatId,
    `🌸 *Assalomu alaykum, ${name}!*\n\n` +
    `🎰 *Feberlic Omad G'ildiragi* botiga xush kelibsiz!\n\n` +
    `Bu bot orqali:\n` +
    `✅ Yutuq kodingizni tasdiqlashingiz\n` +
    `💬 Savollaringizni yuborishingiz\n` +
    `📞 Mutaxassislarimiz bilan bog'lanishingiz mumkin\n\n` +
    `👇 Quyidagi tugmalardan foydalaning:`,
    { parse_mode: "Markdown", ...userMainKb }
  );
});

// ════════════════════════════════════════
//  ASOSIY XABAR HANDLER
// ════════════════════════════════════════
bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text   = (msg.text || "").trim();
  const from   = msg.from;
  const state  = userStates.get(chatId);

  if (text.startsWith("/")) return; // buyruqlar alohida

  // ─── ADMIN BLOKI ──────────────────────────────────────
  if (isAdmin(chatId)) {

    // Bekor qilish — javob rejimidan chiqish
    if (text === "🛑 Javob rejimidan chiq" || text === "❌ Bekor qilish") {
      adminReplying.delete(chatId);
      return bot.sendMessage(chatId, "✅ Javob rejimidan chiqildi.", adminMainKb);
    }

    // Foydalanuvchilar ro'yxati
    if (text === "👥 Foydalanuvchilar") {
      if (users.size === 0) {
        return bot.sendMessage(chatId, "📭 Hali foydalanuvchi yo'q.", adminMainKb);
      }
      let list = `👥 *Foydalanuvchilar (${users.size} ta):*\n\n`;
      let i = 1;
      users.forEach((u, uid) => {
        list += `${i++}. ${userTag(u)} — ID: \`${uid}\`\n`;
      });
      list += `\n_Javob berish: /reply [ID] [matn]_`;
      return bot.sendMessage(chatId, list, { parse_mode: "Markdown", ...adminMainKb });
    }

    // Statistika
    if (text === "📊 Statistika") {
      return bot.sendMessage(
        chatId,
        `📊 *Statistika*\n\n` +
        `👥 Jami foydalanuvchilar: *${users.size}*\n` +
        `✅ Tasdiqlangan kodlar: *${usedCodes.size}*\n` +
        `📅 Vaqt: ${dateNow()}`,
        { parse_mode: "Markdown", ...adminMainKb }
      );
    }

    // Usерga yoz — istalgan vaqt
    if (text === "✍️ Usерga yoz") {
      if (users.size === 0) {
        return bot.sendMessage(chatId, "📭 Hali foydalanuvchi yo'q.", adminMainKb);
      }
      // Userlar ro'yxatini inline tugma sifatida ko'rsatish
      const buttons = [];
      users.forEach((u, uid) => {
        if (!isAdmin(uid)) {
          buttons.push([{ text: `👤 ${userTag(u)}`, callback_data: `reply_${uid}` }]);
        }
      });
      if (buttons.length === 0) {
        return bot.sendMessage(chatId, "📭 Hali oddiy foydalanuvchi yo'q.", adminMainKb);
      }
      return bot.sendMessage(
        chatId,
        `👥 *Kimga yozmoqchisiz?*
Foydalanuvchini tanlang:`,
        {
          parse_mode: "Markdown",
          reply_markup: { inline_keyboard: buttons },
        }
      );
    }

    // Hammaga xabar
    if (text === "📢 Hammaga xabar") {
      userStates.set(chatId, { step: "admin_broadcast" });
      return bot.sendMessage(
        chatId,
        `📢 *Broadcast xabar*\n\nBarcha foydalanuvchilarga yuboriladigan xabarni yozing:`,
        { parse_mode: "Markdown", ...cancelKb }
      );
    }

    // Admin broadcast matni
    if (state?.step === "admin_broadcast") {
      userStates.delete(chatId);
      let sent = 0, failed = 0;
      for (const [uid] of users) {
        if (isAdmin(uid)) continue;
        try {
          await bot.sendMessage(uid,
            `📢 *Feberlic'dan xabar:*\n\n${text}`,
            { parse_mode: "Markdown" }
          );
          sent++;
        } catch { failed++; }
      }
      return bot.sendMessage(
        chatId,
        `✅ Yuborildi: *${sent}* ta\n❌ Muvaffaqiyatsiz: *${failed}* ta`,
        { parse_mode: "Markdown", ...adminMainKb }
      );
    }

    // Admin javob rejimida — userni xabar yuborish
    const targetUserId = adminReplying.get(chatId);
    if (targetUserId) {
      const targetUser = users.get(targetUserId);
      try {
        await bot.sendMessage(
          targetUserId,
          `👩‍💼 *Feberlic operatori:*\n\n${text}`,
          { parse_mode: "Markdown", ...userMainKb }
        );
        return bot.sendMessage(
          chatId,
          `✅ *Javob yuborildi!*\n👤 Kimga: ${userTag(targetUser)}\n\n` +
          `_Yana xabar yozishingiz mumkin yoki "🛑 Javob rejimidan chiq" bosing._`,
          { parse_mode: "Markdown" }
        );
      } catch (e) {
        adminReplying.delete(chatId);
        return bot.sendMessage(chatId, `❌ Yuborib bo'lmadi: ${e.message}`, adminMainKb);
      }
    }

    // Admin nima yozishni bilmasa
    return bot.sendMessage(
      chatId,
      `💡 Foydalanuvchiga javob berish uchun uning xabarini forward qiling yoki\n` +
      `\`/reply [userID] [matn]\` buyrug'ini ishlating.`,
      { parse_mode: "Markdown", ...adminMainKb }
    );
  }

  // ─── USER BLOKI ───────────────────────────────────────

  // Bekor qilish
  if (text === "❌ Bekor qilish") {
    userStates.delete(chatId);
    return bot.sendMessage(chatId, "✅ Bekor qilindi.", userMainKb);
  }

  // Yutuqni tekshirish
  if (text === "🎁 Yutuqni tekshirish") {
    userStates.set(chatId, { step: "wait_code" });
    return bot.sendMessage(
      chatId,
      `🔑 *Yutuq kodingizni kiriting*\n\n` +
      `Omad g'ildiragida chiqqan *FBL* bilan boshlanadigan kodni yozing:\n` +
      `_Masalan: FBLLA4X2K_`,
      { parse_mode: "Markdown", ...cancelKb }
    );
  }

  // Murojaat yuborish
  if (text === "💬 Murojaat yuborish") {
    userStates.set(chatId, { step: "wait_message" });
    return bot.sendMessage(
      chatId,
      `💬 *Savolingizni yozing*\n\nXabaringizni yuboring — operator tez orada javob beradi.`,
      { parse_mode: "Markdown", ...cancelKb }
    );
  }

  // Aloqa
  if (text === "📞 Aloqa") {
    return bot.sendMessage(
      chatId,
      `📞 *Biz bilan bog'laning:*\n\n` +
      `👩‍💼 Menejer: @feberlic_manager\n` +
      `📱 Telefon: +998 90 000 00 00\n` +
      `🌐 Sayt: www.feberlic.uz\n\n` +
      `⏰ Ish vaqti: 09:00 — 18:00`,
      { parse_mode: "Markdown", ...userMainKb }
    );
  }

  // Ma'lumot
  if (text === "ℹ️ Ma'lumot") {
    return bot.sendMessage(
      chatId,
      `🌸 *Feberlic haqida*\n\n` +
      `Feberlic — parfyumeriya va kosmetika kompaniyasi.\n\n` +
      `🎰 *Omad G'ildiragi sovg'alari:*\n` +
      `💎 Feberlic nabori — 5 000 000 so'm (150 dona)\n` +
      `📱 iPhone 17 Pro (55 dona)\n` +
      `📲 Redmi 15 Pro (33 dona)\n` +
      `💻 MacBook Air M4 (10 dona)\n` +
      `🚗 Chevrolet Onix (5 dona)\n` +
      `📺 Samsung Smart TV (1 dona)\n` +
      `🥇 Oltin quyma 100g (2 dona)`,
      { parse_mode: "Markdown", ...userMainKb }
    );
  }

  // ── Kod kiritish bosqichi ──
  if (state?.step === "wait_code") {
    const code = text.toUpperCase().replace(/\s/g,"");

    if (!code.startsWith("FBL") || code.length < 8) {
      return bot.sendMessage(
        chatId,
        `❌ *Noto'g'ri format!*\n\nKod *FBL* bilan boshlanib, kamida 8 belgi bo'lishi kerak.\nQaytadan kiriting:`,
        { parse_mode: "Markdown", ...cancelKb }
      );
    }

    if (usedCodes.has(code)) {
      userStates.delete(chatId);
      return bot.sendMessage(
        chatId,
        `⚠️ *Bu kod allaqachon ishlatilgan!*\n\nSavolingiz bo'lsa "💬 Murojaat yuborish" tugmasini bosing.`,
        { parse_mode: "Markdown", ...userMainKb }
      );
    }

    userStates.set(chatId, { step: "wait_confirm", data: { code } });
    return bot.sendMessage(
      chatId,
      `✅ *Kod qabul qilindi!*\n\n🔑 Kod: \`${code}\`\n\nTasdiqlaysizmi?`,
      {
        parse_mode: "Markdown",
        reply_markup: {
          keyboard: [["✅ Ha, tasdiqlayman", "❌ Bekor qilish"]],
          resize_keyboard: true,
          one_time_keyboard: true,
        },
      }
    );
  }

  // ── Tasdiqlash bosqichi ──
  if (state?.step === "wait_confirm" && text === "✅ Ha, tasdiqlayman") {
    const { code } = state.data;
    const u = users.get(chatId) || {};
    usedCodes.add(code);
    userStates.delete(chatId);

    // Usерga muvaffaqiyat xabari
    await bot.sendMessage(
      chatId,
      `🎉 *Yutuqingiz tasdiqlandi!*\n\n` +
      `🔑 Kod: \`${code}\`\n\n` +
      `📋 *Yutuqni olish uchun:*\n` +
      `1️⃣ Passport yoki ID karta\n` +
      `2️⃣ Ushbu kod: \`${code}\`\n\n` +
      `📍 Feberlic do'koni, Toshkent\n` +
      `⏰ Du—Sha: 09:00—18:00\n` +
      `📞 +998 90 000 00 00\n\n` +
      `❓ Savol: "💬 Murojaat yuborish" tugmasini bosing`,
      { parse_mode: "Markdown", ...userMainKb }
    );

    // Kanalga yozish
    await sendToChannel(
      `✅ *YUTUQ TASDIQLANDI*\n` +
      `━━━━━━━━━━━━━━━━━\n` +
      `👤 *Ism:* ${userTag(u)}\n` +
      `🆔 *User ID:* \`${chatId}\`\n` +
      `🔑 *Kod:* \`${code}\`\n` +
      `━━━━━━━━━━━━━━━━━\n` +
      `📅 ${dateNow()}\n` +
      `📌 _Bot orqali tasdiqlandi_`
    );

    // Adminlarga xabar
    await notifyAdmins(
      `✅ *Yangi tasdiqlash!*\n\n` +
      `👤 ${userTag(u)}\n` +
      `🔑 Kod: \`${code}\`\n` +
      `🆔 User ID: \`${chatId}\`\n` +
      `📅 ${dateNow()}`
    );
    return;
  }

  // ── Murojaat bosqichi ──
  if (state?.step === "wait_message") {
    userStates.delete(chatId);
    const u = users.get(chatId) || {};

    // Usерga tasdiqlash
    await bot.sendMessage(
      chatId,
      `✅ *Murojaatingiz qabul qilindi!*\n\nOperator tez orada javob beradi. ⏳`,
      { parse_mode: "Markdown", ...userMainKb }
    );

    // Har bir adminga forward + javob tugmasi
    for (const adminId of ADMIN_IDS) {
      try {
        await bot.sendMessage(
          adminId,
          `📨 *Yangi murojaat!*\n\n` +
          `👤 *Kimdan:* ${userTag(u)}\n` +
          `🆔 *User ID:* \`${chatId}\`\n` +
          `💬 *Xabar:*\n${text}\n\n` +
          `📅 ${dateNow()}`,
          {
            parse_mode: "Markdown",
            reply_markup: {
              inline_keyboard: [[
                { text: "💬 Javob berish", callback_data: `reply_${chatId}` },
              ]],
            },
          }
        );
      } catch (e) {
        console.error(`Admin ${adminId} ga yuborishda xato:`, e.message);
      }
    }
    return;
  }

  // ── Oddiy xabar (hech qaysi holat yo'q) — adminga forward ──
  const u = users.get(chatId) || {};
  for (const adminId of ADMIN_IDS) {
    try {
      await bot.sendMessage(
        adminId,
        `💬 *Xabar keldi!*\n\n` +
        `👤 *Kimdan:* ${userTag(u)}\n` +
        `🆔 *User ID:* \`${chatId}\`\n` +
        `💬 *Matn:*\n${text}\n\n` +
        `📅 ${dateNow()}`,
        {
          parse_mode: "Markdown",
          reply_markup: {
            inline_keyboard: [[
              { text: "💬 Javob berish", callback_data: `reply_${chatId}` },
            ]],
          },
        }
      );
    } catch (e) {
      console.error(`Admin ${adminId}:`, e.message);
    }
  }

  return bot.sendMessage(
    chatId,
    `📨 Xabaringiz qabul qilindi. Operator tez orada javob beradi! ⏳`,
    userMainKb
  );
});

// ════════════════════════════════════════
//  CALLBACK QUERY — "Javob berish" tugmasi
// ════════════════════════════════════════
bot.on("callback_query", async (query) => {
  const adminId = query.from.id;
  const data    = query.data;

  if (!isAdmin(adminId)) {
    return bot.answerCallbackQuery(query.id, { text: "❌ Ruxsat yo'q" });
  }

  if (data.startsWith("reply_")) {
    const targetUserId = Number(data.replace("reply_", ""));
    const targetUser   = users.get(targetUserId);

    adminReplying.set(adminId, targetUserId);

    await bot.answerCallbackQuery(query.id, { text: "✅ Javob rejimi yoqildi" });

    await bot.sendMessage(
      adminId,
      `💬 *Javob rejimi — ${userTag(targetUser)}*\n\n` +
      `Endi yozgan xabaringiz to'g'ridan-to'g'ri shu foydalanuvchiga yuboriladi.\n\n` +
      `Tugatish uchun: *"🛑 Javob rejimidan chiq"* tugmasini bosing.`,
      {
        parse_mode: "Markdown",
        reply_markup: {
          keyboard: [["🛑 Javob rejimidan chiq"]],
          resize_keyboard: true,
        },
      }
    );
  }
});

// ════════════════════════════════════════
//  /reply BUYRUQ — tez javob
//  /reply 123456789 Salom, yordam beramiz!
// ════════════════════════════════════════
bot.onText(/\/reply (\d+) (.+)/, async (msg, match) => {
  const adminId    = msg.chat.id;
  if (!isAdmin(adminId)) return;

  const targetId   = Number(match[1]);
  const replyText  = match[2];
  const targetUser = users.get(targetId);

  try {
    await bot.sendMessage(
      targetId,
      `👩‍💼 *Feberlic operatori:*\n\n${replyText}`,
      { parse_mode: "Markdown", ...userMainKb }
    );
    bot.sendMessage(
      adminId,
      `✅ Yuborildi → ${userTag(targetUser)}`,
      { parse_mode: "Markdown", ...adminMainKb }
    );
  } catch (e) {
    bot.sendMessage(adminId, `❌ Xato: ${e.message}`, adminMainKb);
  }
});

// ════════════════════════════════════════
//  /addadmin BUYRUQ
// ════════════════════════════════════════
bot.onText(/\/addadmin (\d+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  if (!isAdmin(chatId)) return;
  const newAdminId = Number(match[1]);
  if (!ADMIN_IDS.includes(newAdminId)) {
    ADMIN_IDS.push(newAdminId);
    bot.sendMessage(chatId, `✅ Admin qo'shildi: \`${newAdminId}\``, { parse_mode: "Markdown" });
  } else {
    bot.sendMessage(chatId, `ℹ️ Bu ID allaqachon admin.`);
  }
});

// ════════════════════════════════════════
//  XATO HANDLER
// ════════════════════════════════════════
bot.on("polling_error", (err) => {
  console.error("❌ Polling xato:", err.message);
});

// ════════════════════════════════════════
//  ISHGA TUSHDI
// ════════════════════════════════════════
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("🌸  FEBERLIC SOVGA BOT — ishga tushdi");
console.log("🤖  Bot: @feberlic_sovgabot");
console.log("📢  Kanal:", CHANNEL_ID);
console.log(`👑  Admin IDs: ${ADMIN_IDS.length ? ADMIN_IDS.join(", ") : "YO'Q — qo'shing!"}`);
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

if (ADMIN_IDS.length === 0) {
  console.warn("⚠️  DIQQAT: ADMIN_IDS bo'sh! feberlic_bot.js ni oching va ID qo'shing.");
}
