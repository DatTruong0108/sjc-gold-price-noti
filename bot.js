const TelegramBot = require('node-telegram-bot-api');
require('dotenv').config(); 

const { getSJCPrice } = require('./index.js');

const BOT_TOKEN = process.env.BOT_TOKEN;

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

bot.onText(/\/gold(?: (.+))?/, async (msg, match) => {
  const chatId = msg.chat.id;
  const branch = match[1] ? match[1].trim() : 'Hồ Chí Minh';

  bot.sendMessage(chatId, `🔎 Đang lấy giá vàng SJC tại ${branch}...`);

  const message = await getSJCPrice(branch);
  bot.sendMessage(chatId, message);
});

bot.onText(/\/start/, msg => {
  bot.sendMessage(
    msg.chat.id,
    `👋 Xin chào ${msg.from.first_name || ''}!\n\n` +
    `Tôi có thể giúp bạn tra cứu giá vàng SJC.\n\n` +
    `👉 Gõ lệnh:\n` +
    `/gold — để xem giá tại Hồ Chí Minh\n` +
    `/gold Hà Nội — để xem giá tại Hà Nội\n` +
    `/gold Đà Nẵng — để xem giá tại Đà Nẵng`
  );
});