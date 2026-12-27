
const chat = document.getElementById("chat");
const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const resetBtn = document.getElementById("reset-btn");

const state = {
    topic: null,
    topicAge: 0,
    lastQuestion: null,
    lastResponse: null,
    lastRecall: 0,
    turns: 0,
    history: []
};

const TOPIC_NAMES = {
    university: "دانشگاه",
    exam: "امتحان",
    family: "خانواده",
    friends: "دوستان",
    future: "آینده",
    feelings: "احساسات"
};

const TOPICS = {
    university: [
        /دانشگاه|دانشجو|کلاس|استاد|درس|ترم|واحد/
    ],
    exam: [
        /امتحان|آزمون|تست|نمره|کنکور/
    ],
    family: [
        /خانواده|مامان|مادر|بابا|پدر|خواهر|برادر/
    ],
    friends: [
        /رفیق|دوست(?!\s*(?:دارم|ندارم|نداشت))|دوستان|رابطه|آدما|آدمها/
    ],
    future: [
        /آینده|هدف|زندگی|شغل|کار/
    ],
    feelings: [
        /تنها|تنهایی|غمگین|ناراحت|خوشحال|خسته|نگران|استرس|ترس/
    ]
};

const TOPIC_RULES = {
    university: [
        "دانشگاه چه حسی بهت می‌ده؟",
        "از شرایط دانشگاهت راضی هستی؟",
        "بیشتر درباره کدوم بخش دانشگاه فکر می‌کنی؟",
        "رابطه‌ات با استادها و هم‌کلاسی‌هات چطوره؟"
    ],
    exam: [
        "بیشتر از خود امتحان نگرانی یا نتیجه‌اش؟",
        "فکر می‌کنی برای این امتحان آماده‌ای؟",
        "معمولاً موقع امتحان چه چیزی بیشتر ذهنت رو درگیر می‌کنه؟",
        "قبلاً هم تجربه مشابهی داشتی؟"
    ],
    family: [
        "رابطه‌ات با خانواده‌ات چطوره؟",
        "فکر می‌کنی خانواده‌ات تو رو درک می‌کنن؟",
        "این موضوع چه تأثیری روی رابطه‌ات با خانواده گذاشته؟"
    ],
    friends: [
        "رابطه‌ات با دوست‌هات چطوره؟",
        "فکر می‌کنی می‌تونی بهشون اعتماد کنی؟",
        "این اتفاق روی دوستی‌تون تأثیر گذاشته؟"
    ],
    future: [
        "وقتی به آینده فکر می‌کنی چه چیزی بیشتر ذهنت رو مشغول می‌کنه؟",
        "فکر می‌کنی به هدفت نزدیک شدی؟",
        "بیشتر از چی درباره آینده مطمئن نیستی؟"
    ],
    feelings: [
        "فکر می‌کنی دلیل این احساست چیه؟",
        "این حس از چه زمانی شروع شده؟",
        "دوست داری بیشتر درباره‌اش حرف بزنی؟"
    ]
};

const CHAT_RULES = [
    {
        pattern: /^(تو کی هستی|اسمت چیه|خودتو معرفی کن)/,
        responses: [
            "من الیزا هستم. دوست دارم بیشتر درباره خودت بشنوم.",
            "اسم من الیزاست. تو دوست داری درباره چی حرف بزنیم؟"
        ]
    },
    {
        pattern: /^(چند سالته|سن تو چقدره)/,
        responses: [
            "من مثل آدم‌ها سن مشخصی ندارم. تو چطور؟",
            "سن من به شکل انسانی قابل تعریف نیست. چرا اینو پرسیدی؟"
        ]
    },
    {
        pattern: /^(سلام|سلام خوبی|درود|هی|hello)/,
        responses: [
            "سلام! امروز چه خبر؟",
            "سلام، خوش اومدی. دوست داری درباره چی حرف بزنیم؟",
            "سلام! حالت چطوره؟"
        ]
    },
    {
        pattern: /^(خوبی|حالت چطوره|چه خبر)/,
        responses: [
            "ممنون که پرسیدی. تو چطوری؟",
            "من آماده‌ام باهات حرف بزنم. خودت چه خبر؟"
        ]
    },
    {
        pattern: /^(ممنون|مرسی|متشکرم|دمت گرم)/,
        responses: [
            "خواهش می‌کنم. چیز دیگه‌ای هم هست؟",
            "خوشحالم که گفتی. ادامه بده."
        ]
    },
    {
        pattern: /^(خداحافظ|فعلا|بای|شب بخیر)/,
        responses: [
            "خداحافظ. امیدوارم دوباره صحبت کنیم.",
            "فعلاً! مراقب خودت باش."
        ]
    },
    {
        pattern: /^(خخخ|هاها|😂|🤣)/,
        responses: [
            "چی انقدر خنده‌دار بود؟",
            "خنده‌ات گرفت؟ چرا؟"
        ]
    },
    {
        pattern: /(فیلم|سریال|سینما)/,
        responses: [
            "چه سبک فیلم یا سریالی دوست داری؟",
            "آخرین فیلم یا سریالی که دیدی چی بود؟"
        ]
    },
    {
        pattern: /(موسیقی|آهنگ|خواننده|موزیک)/,
        responses: [
            "معمولاً چه سبکی گوش می‌دی؟",
            "موسیقی چه تأثیری روی حالت می‌ذاره؟"
        ]
    },
    {
        pattern: /(فوتبال|تیم|مسابقه)/,
        responses: [
            "به فوتبال علاقه داری؟",
            "بیشتر مسابقه‌ها رو دنبال می‌کنی یا فقط تیم مورد علاقه‌ات رو؟"
        ]
    },
    {
        pattern: /(غذا|ناهار|شام|صبحانه)/,
        responses: [
            "چه غذایی بیشتر دوست داری؟",
            "غذا برای تو بیشتر یک نیاز روزمره است یا از آشپزی هم لذت می‌بری؟"
        ]
    },
    {
        pattern: /(هوا|بارون|باران|آفتاب|برف)/,
        responses: [
            "هوای مورد علاقه‌ات چه شکلیه؟",
            "آب‌وهوا روی حال و حوصله‌ات تأثیر می‌ذاره؟"
        ]
    },
    {
        pattern: /(بازی|گیم|گیمینگ)/,
        responses: [
            "چه بازی‌هایی دوست داری؟",
            "بیشتر بازی رقابتی دوست داری یا داستانی؟"
        ]
    },
    {
        pattern: /(عاشق|عشق|دوست دارم|دوستم داری)/,
        responses: [
            "دوست داری بیشتر درباره احساست حرف بزنی؟",
            "فکر می‌کنی عشق چه معنایی برای تو داره؟"
        ]
    },
    {
        pattern: /(نظرت چیه|به نظرت|فکر می‌کنی)/,
        responses: [
            "خودت چه فکری درباره‌اش داری؟",
            "چه چیزی باعث شده این سؤال رو بپرسی؟"
        ]
    }
];

const FEELING_RULES = [
    {
        pattern: /(گیجم|سردرگمم|نمی‌دونم چی کار کنم)/,
        responses: [
            "چه چیزی باعث شده احساس سردرگمی کنی؟",
            "بین چه چیزهایی مرددی؟"
        ]
    },
    {
        pattern: /(ناراحتم|غمگینم|حالم بده|دلم گرفته)/,
        responses: [
            "چی باعث شده این‌قدر ناراحت باشی؟",
            "دوست داری درباره چیزی که ناراحتت کرده حرف بزنی؟",
            "این احساس از چه زمانی شروع شده؟"
        ]
    },
    {
        pattern: /(استرس دارم|نگرانم|می‌ترسم|میترسم|اضطراب)/,
        responses: [
            "بیشتر از چه چیزی نگرانی؟",
            "فکر می‌کنی چه چیزی باعث این اضطراب شده؟",
            "قبلاً هم چنین احساسی داشتی؟"
        ]
    },
    {
        pattern: /(خسته‌ام|خستم|انرژی ندارم|بی‌حوصله‌ام)/,
        responses: [
            "فکر می‌کنی چه چیزی بیشتر خسته‌ات کرده؟",
            "این خستگی بیشتر جسمیه یا ذهنی؟"
        ]
    }
];

function normalize(text) {
    return text
        .replace(/[يى]/g, "ی")
        .replace(/ك/g, "ک")
        .replace(/ۀ/g, "ه")
        .replace(/ؤ/g, "و")
        .replace(/‌/g, " ")
        .replace(/[ًٌٍَُِّْ]/g, "")
        .replace(/[.,!?،؛؟:()[\]{}"']/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase();
}

function randomChoice(items) {
    return items[Math.floor(Math.random() * items.length)];
}

function chooseResponse(options) {
    const recent = state.history
        .slice(-10)
        .map(item => item.bot);

    let available = options.filter(
        response => !recent.includes(response)
    );

    if (available.length === 0) {
        available = options;
    }

    const response = randomChoice(available);
    state.lastResponse = response;

    return response;
}

function detectTopic(text) {
    for (const [topic, patterns] of Object.entries(TOPICS)) {
        if (patterns.some(pattern => pattern.test(text))) {
            return topic;
        }
    }

    return null;
}

function updateTopic(topic) {
    if (topic) {
        state.topic = topic;
        state.topicAge = 0;
    } else {
        state.topicAge++;

        if (state.topicAge >= 3) {
            state.topic = null;
        }
    }
}

function remember(userText, botText) {
    state.history.push({
        user: userText,
        bot: botText,
        topic: detectTopic(userText)
    });

    if (state.history.length > 20) {
        state.history.shift();
    }
}

function ask(kind, options) {
    state.lastQuestion = kind;
    return chooseResponse(options);
}

function reflect(text) {
    const replacements = [
        [/منم/g, "تو هم"],
        [/دوستم/g, "دوستت"],
        [/مامانم/g, "مامانت"],
        [/بابام/g, "بابات"],
        [/خانواده م/g, "خانواده ت"],
        [/منو/g, "تو رو"],
        [/خودم/g, "خودت"],
        [/نمی تونم/g, "نمی تونی"],
        [/می تونم/g, "می تونی"],
        [/می خوام/g, "می خوای"],
        [/فکر می کنم/g, "فکر می کنی"],
        [/\bمن\b/g, "تو"],
        [/\bدارم\b/g, "داری"]
    ];

    let result = text;

    for (const [pattern, replacement] of replacements) {
        result = result.replace(pattern, replacement);
    }

    return result;
}

function shortAnswer(text) {
    const yes = ["آره", "اره", "بله", "حتما", "درسته", "آها"];
    const no = ["نه", "خیر", "اصلا", "ابدا"];
    const unsure = ["شاید", "نمیدونم", "نمی دونم", "مطمئن نیستم"];

    const isYes = yes.includes(text);
    const isNo = no.includes(text);
    const isUnsure = unsure.includes(text);

    if (!isYes && !isNo && !isUnsure) {
        return null;
    }

    const question = state.lastQuestion;

    if (question === "reason") {
        return chooseResponse(
            isYes
                ? ["پس فکر می‌کنی دلیل مشخصی براش وجود داره؟", "می‌تونی بیشتر توضیح بدی؟"]
                : ["پس به نظرت دلیلش چیز دیگه‌ایه؟", "دوست داری بیشتر بررسیش کنیم؟"]
        );
    }

    if (question === "feeling") {
        return chooseResponse(
            isYes
                ? ["می‌تونی بیشتر درباره این احساست بگی؟", "این حس چه تأثیری روی تو گذاشته؟"]
                : ["پس هنوز مطمئن نیستی چه احساسی داری؟", "چه چیزی باعث شده این‌طور فکر کنی؟"]
        );
    }

    if (question === "topic") {
        return chooseResponse(
            isYes
                ? ["پس بیشتر درباره‌اش برام بگو.", "چه چیزی در این موضوع برات مهمه؟"]
                : ["پس موضوع دیگه‌ای ذهنت رو مشغول کرده؟", "دوست داری درباره چی حرف بزنیم؟"]
        );
    }

    return chooseResponse([
        "می‌تونی بیشتر توضیح بدی؟",
        "چرا این جواب رو انتخاب کردی؟",
        "دوست داری بیشتر درباره‌اش حرف بزنی؟"
    ]);
}

function recallEarlierTopic() {
    if (
        state.turns - state.lastRecall < 5 ||
        state.history.length < 3
    ) {
        return null;
    }

    for (const item of state.history) {
        if (item.topic && item.topic !== state.topic) {
            state.lastRecall = state.turns;
            state.lastQuestion = "topic";

            return `قبلاً درباره ${TOPIC_NAMES[item.topic]} صحبت کرده بودیم. هنوز هم بهش فکر می‌کنی؟`;
        }
    }

    return null;
}

function respond(originalText) {
    const text = normalize(originalText);

    if (!text) {
        return "چیزی ننوشتی. دوست داری از کجا شروع کنیم؟";
    }

    state.turns++;

    const detected = detectTopic(text);
    updateTopic(detected);

    if (text.split(" ").length <= 3) {
        const answer = shortAnswer(text);
        if (answer) return answer;
    }

    for (const rule of CHAT_RULES) {
        if (rule.pattern.test(text)) {
            return chooseResponse(rule.responses);
        }
    }

    for (const rule of FEELING_RULES) {
        if (rule.pattern.test(text)) {
            state.lastQuestion = "feeling";
            return chooseResponse(rule.responses);
        }
    }

    if (text.split(" ").length > 15) {
        return ask("reason", [
            "نکته‌های زیادی گفتی. فکر می‌کنی مهم‌ترین بخش این موضوع چیه؟",
            "از بین چیزهایی که گفتی، کدوم بیشتر ذهنت رو درگیر کرده؟",
            "می‌تونی بگی چه چیزی باعث شد این موضوع رو مطرح کنی؟"
        ]);
    }

    if (/^(چرا|به چه دلیل)/.test(text)) {
        return ask("reason", [
            "خودت فکر می‌کنی دلیلش چیه؟",
            "چه توضیحی برای این موضوع داری؟",
            "چه چیزی باعث شده دنبال دلیلش باشی؟"
        ]);
    }

    if (/^(من|منم|من هم)\s+/.test(text)) {
        const reflected = reflect(text);

        if (reflected !== text) {
            return ask("feeling", [
                `منظورت اینه که ${reflected}؟`,
                `پس فکر می‌کنی ${reflected}؟`,
                `می‌خوای بگی ${reflected}؟`
            ]);
        }
    }

    const recall = recallEarlierTopic();

    if (recall && !detected) {
        return recall;
    }

    if (state.topic && TOPIC_RULES[state.topic]) {
        return ask(
            "topic",
            TOPIC_RULES[state.topic]
        );
    }

    return ask("reason", [
        "چرا این موضوع برات مهمه؟",
        "می‌تونی بیشتر درباره‌اش توضیح بدی؟",
        "خودت چه فکری درباره این موضوع داری؟",
        "این موضوع چه احساسی در تو ایجاد می‌کنه؟",
        "قبلاً هم به این موضوع فکر کرده بودی؟",
        "دوست داری بیشتر درباره‌اش حرف بزنی؟"
    ]);
}

function addTypo(text) {
    if (Math.random() > 0.08) {
        return text;
    }

    const words = text.split(" ");
    const candidates = [];

    words.forEach((word, index) => {
        if (/^[\p{L}]+$/u.test(word) && word.length > 3) {
            candidates.push(index);
        }
    });

    if (candidates.length === 0) {
        return text;
    }

    const index = randomChoice(candidates);
    const letters = [...words[index]];
    const position = Math.floor(Math.random() * (letters.length - 1));

    [letters[position], letters[position + 1]] =
        [letters[position + 1], letters[position]];

    words[index] = letters.join("");

    return words.join(" ");
}

function addMessage(text, sender) {
    const message = document.createElement("div");
    message.classList.add("message", sender);
    message.textContent = text;
    chat.appendChild(message);
    chat.scrollTop = chat.scrollHeight;
}

function resetChat() {
    state.topic = null;
    state.topicAge = 0;
    state.lastQuestion = null;
    state.lastResponse = null;
    state.lastRecall = 0;
    state.turns = 0;
    state.history = [];

    chat.innerHTML = "";

    addMessage(
        "سلام! من الیزا هستم. دوست داری درباره چی صحبت کنیم؟",
        "bot"
    );

    input.focus();
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const userText = input.value.trim();

    if (!userText) return;

    addMessage(userText, "user");
    input.value = "";

    const answer = respond(userText);
    const finalAnswer = addTypo(answer);

    const delay = Math.min(6000, 1000 + answer.length * 80)
        * (0.8 + Math.random() * 0.4);

    setTimeout(() => {
        addMessage(finalAnswer, "bot");
        remember(userText, answer);
    }, delay);
});

if (resetBtn) {
    resetBtn.addEventListener("click", resetChat);
}
