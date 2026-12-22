const TOKEN = "9208184268:AAHOBxJ0uQiBtZQrBNa1A7SNPfIbi4mEOy8
";
const GEMINI_API_KEY = "AIzaSyAu3I0DRe6JC8ifb4IFi-NhipE-h2CSm_g
";
const TELEGRAM_API = "https://api.telegram.org/bot" + TOKEN;
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + GEMINI_API_KEY;

function doPost(e) {
try {
if (!e || !e.postData || !e.postData.contents) return;
var data = JSON.parse(e.postData.contents);

if (data.message && data.message.text) {
var chatId = data.message.chat.id;
var userText = data.message.text;

var geminiResponse = callGemini(userText);
sendTelegramMessage(chatId, geminiResponse);
}
} catch (error) {
Logger.log(error.toString());
}
}

function callGemini(promptText) {
var payload = {
contents: [
{
parts: [{ text: promptText }]
}
]
};

var options = {
method: "post",
contentType: "application/json",
payload: JSON.stringify(payload),
muteHttpExceptions: true
};

var response = UrlFetchApp.fetch(GEMINI_API_URL, options);
var json = JSON.parse(response.getContentText());

if (
json.candidates &&
json.candidates[0] &&
json.candidates[0].content &&
json.candidates[0].content.parts &&
json.candidates[0].content.parts[0] &&
json.candidates[0].content.parts[0].text
) {
return json.candidates[0].content.parts[0].text;
}

Logger.log("Gemini raw response: " + response.getContentText());
return "عذراً، لم أتمكن من الحصول على رد من نموذج Gemini.";
}

function sendTelegramMessage(chatId, text) {
var payload = {
chat_id: chatId,
text: text
};

var options = {
method: "post",
contentType: "application/json",
payload: JSON.stringify(payload),
muteHttpExceptions: true
};

UrlFetchApp.fetch(TELEGRAM_API + "/sendMessage", options);
}

function setWebhook() {
var webAppUrl = "https://script.google.com/macros/s/AKfycby3gdCuhX1K3hjQZtpvmxrL9TvhHMu4WwQNpc2KqUNmNZ6YLVv2e8rcgrou8nfU0t-9XA/exec";
var url = TELEGRAM_API + "/setWebhook?url=" + encodeURIComponent(webAppUrl);
var response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
Logger.log(response.getContentText());
}

