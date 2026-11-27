// api/submit-form.js
// Receives a lead from the site form and posts it to the agency's Telegram chat.
// TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID come from Vercel environment variables. Never put them in code.
// No CORS headers: the page and this function are served from the same Vercel domain.

const SERVICES = {
    'web-dev': 'Веб-разработка',
    seo: 'SEO-продвижение',
    ppc: 'Контекстная реклама (PPC)',
    marketing: 'Маркетинг и контент',
    design: 'Дизайн'
};

// Telegram's HTML parse mode rejects a raw "<" or "&", which used to drop the whole lead
const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

// Same rule as the form: 9 local digits, optionally pasted with the 998 country code
function normalizePhone(value) {
    const digits = clean(value, 30).replace(/\D/g, '');
    const local = digits.length === 12 && digits.startsWith('998') ? digits.slice(3) : digits;
    return local.length === 9 ? '+998' + local : '';
}

// shortcut: no rate limit (serverless has no shared store); add Vercel KV/Upstash if spam gets past the honeypot
export default async function handler(request, response) {
    if (request.method !== 'POST') {
        response.setHeader('Allow', 'POST');
        return response.status(405).json({ message: 'Метод не разрешен. Ожидается POST.' });
    }

    const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = process.env;
    if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
        console.error('TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set in Vercel Environment Variables.');
        return response.status(500).json({ message: 'Внутренняя ошибка сервера.' });
    }

    // Vercel parses JSON and urlencoded bodies; anything else arrives as a string or nothing
    const data = request.body && typeof request.body === 'object' ? request.body : {};

    // Honeypot: people never see this field, bots fill it. Answer "ok" so they don't retry.
    if (clean(data.website, 200)) {
        return response.status(200).json({ message: 'Заявка успешно отправлена.' });
    }

    const name = clean(data.name, 100);
    const phone = normalizePhone(data.phone);
    const service = Object.hasOwn(SERVICES, data.service) ? SERVICES[data.service] : '';
    if (!name || !phone || !service) {
        return response.status(400).json({ message: 'Проверьте имя, телефон (9 цифр после +998) и выбранную услугу.' });
    }

    const optional = (value) => escapeHtml(clean(value, 200)) || 'Не указано';
    const timestamp = new Date().toLocaleString('ru-RU', { timeZone: 'Asia/Tashkent' }); // Время по Ташкенту

    const messageText = [
        '<b>&#128221; НОВАЯ ЗАЯВКА С САЙТА &#128221;</b>',
        '',
        `&#128100; <b>Имя:</b> ${escapeHtml(name)}`,
        `&#128222; <b>Телефон:</b> ${phone}`,
        `&#127970; <b>Компания:</b> ${optional(data.company)}`,
        `&#128188; <b>Должность:</b> ${optional(data.position)}`,
        `&#128187; <b>Интересует услуга:</b> ${service}`,
        `&#128269; <b>Откуда узнал:</b> ${optional(data.howHeard)}`,
        '',
        `&#128197; <b>Дата и время:</b> ${timestamp}`
    ].join('\n');

    try {
        const telegramResponse = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: messageText,
                parse_mode: 'HTML'
            })
        });

        if (!telegramResponse.ok) {
            // Details stay in the Vercel logs; the visitor gets a plain message
            console.error('Ошибка отправки в Telegram:', await telegramResponse.text());
            return response.status(500).json({ message: 'Ошибка при отправке заявки.' });
        }

        return response.status(200).json({ message: 'Заявка успешно отправлена.' });
    } catch (error) {
        console.error('Ошибка обработки запроса:', error);
        return response.status(500).json({ message: 'Внутренняя ошибка сервера.' });
    }
}
