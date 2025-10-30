const axios = require('axios');
const axiosRetry = require('axios-retry').default;

axiosRetry(axios, {
  retries: 3,
  retryDelay: (retryCount) => retryCount * 2000,
  retryCondition: (error) => {
    return (
      axiosRetry.isNetworkError(error) ||
      axiosRetry.isRetryableError(error) ||
      error.code === 'ECONNRESET' ||
      error.code === 'ETIMEDOUT'
    );
  },
});

function normalizeText(text) {
  return text
    .normalize('NFD') // tách ký tự có dấu (VD: "á" → "a" + "́")
    .replace(/[\u0300-\u036f]/g, '') // xóa toàn bộ dấu
    .toLowerCase()
    .trim();
}

const SJC_API = 'https://sjc.com.vn/GoldPrice/Services/PriceService.ashx';

async function getSJCPrice(branch = 'Hồ Chí Minh') {
  try {
    console.log("🔄 Đang lấy dữ liệu giá vàng SJC...");

    const response = await axios.post(
      SJC_API,
      {},
      {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
          'Accept': 'application/json, text/javascript, */*; q=0.01',
          'Accept-Language': 'en-US,en;q=0.9',
          'Content-Type': 'application/json; charset=UTF-8',
          'Origin': 'https://sjc.com.vn',
          'Referer': 'https://sjc.com.vn/',
        },
        timeout: 10000,
      }
    );

    const { success, latestDate, data } = response.data;

    if (!success || !data) throw new Error("Không nhận được dữ liệu hợp lệ từ SJC.");

    const normalizedBranch = normalizeText(branch);

    const filtered = data.filter(item => normalizeText(item.BranchName) === normalizedBranch);
    if (filtered.length === 0) return `❌ Không tìm thấy dữ liệu cho khu vực "${branch}".`;

    let message = `🏅 Giá vàng SJC - ${branch}\n🕒 ${latestDate}\n(ĐVT: ngàn đồng/lượng)\n-----------------------------------\n`;

    filtered.forEach(item => {
      message += `💰 ${item.TypeName}\n`;
      message += `Mua: ${item.Buy} | Bán: ${item.Sell}\n`;
      message += `-----------------------------------\n`;
    });

    return message;
  } catch (error) {
    console.error("⚠️ Lỗi khi lấy dữ liệu:", error.message);
    return "⚠️ Không thể lấy dữ liệu giá vàng lúc này (socket hang up hoặc bị chặn).";
  }
}

module.exports = { getSJCPrice };