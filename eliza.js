
const chat = document.getElementById("chat");
const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const reset = document.getElementById("reset-btn");

let state = {
  topic: null,
  lastQuestion: null,
  lastResponse: null,
  history: []
};

const topics = [
  {
    name: "دانشگاه",
    words: ["دانشگاه", "دانشجو", "استاد", "کلاس", "درس", "ترم"],
    replies: [
      "این موضوع در دانشگاه چه تأثیری روی تو گذاشته؟",
      "کدام بخش دانشگاه بیشتر ذهنت را مشغول کرده؟",
      "دوست داری دربارهٔ تجربه‌ات در دانشگاه بیشتر بگویی؟"
    ]
  },
  {
    name: "امتحان",
    words: ["امتحان", "آزمون", "نمره", "کنکور"],
    replies: [
      "بیشتر از خود امتحان نگرانی یا از نتیجه‌اش؟",
      "برای این امتحان چطور آماده شدی؟",
      "فکر می‌کنی چه چیزی امتحان را برایت دشوار کرده؟"
    ]
  },
  {
    name: "خانواده",
    words: ["خانواده", "مادر", "پدر", "خواهر", "برادر"],
    replies: [
      "رابطه‌ات با خانواده چه تأثیری روی این موضوع گذاشته؟",
      "دوست داری دربارهٔ کدام بخش این رابطه بیشتر صحبت کنیم؟"
    ]
  },
  {
    name: "دوستان",
    words: ["دوست", "رفیق", "تنها", "رابطه"],
    replies: [
      "رفتار دوست‌هایت چه حسی در تو ایجاد می‌کند؟",
      "فکر می‌کنی آن‌ها متوجه دیدگاهت هستند؟"
    ]
  },
  {
    name: "آینده",
    words: ["آینده", "کار", "شغل", "هدف", "موفقیت"],
    replies: [
      "وقتی به آینده فکر می‌کنی، چه چیزی برایت مبهم‌تر است؟",
      "مهم‌ترین چیزی که دوست داری در آینده تغییر کند چیست؟"
    ]
  },
  {
    name: "احساسات",
    words: ["احساس", "عصبانی", "ناراحت", "نگران", "ترس", "استرس"],
    replies: [
      "می‌توانی کمی بیشتر دربارهٔ احساست توضیح بدهی؟",
      "چه اتفاقی معمولاً این احساس را در تو ایجاد می‌کند؟"
    ]
  }
];

const responses = {
  greeting: [
    "سلام! خوب است که گفت‌وگو را شروع کردی. دوست داری دربارهٔ چه چیزی حرف بزنیم؟",
    "سلام. این روزها بیشتر ذهنت درگیر چه موضوعی است؟"
  ],
  sad: [
    "چه چیزی باعث شده چنین احساسی داشته باشی؟",
    "از چه زمانی این احساس را تجربه می‌کنی؟",
    "دوست داری بیشتر دربارهٔ چیزی که ناراحتت کرده بگویی؟"
  ],
  anxiety: [
    "فکر می‌کنی نگرانی اصلی‌ات از کجا می‌آید؟",
    "چه چیزی بیشتر از همه نگرانت می‌کند؟"
  ],
  tired: [
    "چه چیزی بیشتر از همه خسته‌ات کرده؟",
    "فکر می‌کنی به استراحت نیاز داری یا تغییر شرایط؟"
  ],
  happy: [
    "چه چیزی باعث این حس خوب شده؟",
    "دوست داری بیشتر از اتفاقی که افتاده بگویی؟"
  ],
  why: [
    "خودت چه دلیلی برای این موضوع حدس می‌زنی؟",
    "به نظرت چه چیزی پشت این اتفاق است؟"
  ],
  because: [
    "این دلیل برای تو چه معنایی دارد؟",
    "آیا دلیل دیگری هم به ذهنت می‌رسد؟"
  ],
  want: [
    "اگر به چیزی که می‌خواهی برسی، چه چیزی تغییر می‌کند؟",
    "چرا این خواسته در حال حاضر برایت مهم است؟"
  ],
  think: [
    "چه چیزی باعث شده به این نتیجه برسی؟",
    "این فکر از چه تجربه‌ای برایت شکل گرفته است؟"
  ],
  default: [
    "می‌توانی بیشتر توضیح بدهی؟",
    "این موضوع چه اهمیتی برایت دارد؟",
    "وقتی این را می‌گویی، دقیقاً منظورت چیست؟",
    "قبل از این هم به این موضوع فکر کرده بودی؟",
    "دوست داری از کجای این موضوع شروع کنیم؟"
  ]
};

function normalize(text) {
  return text.toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[.,،؛;:!?؟'"«»()[\]{}]/g, " ")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pick(list) {
  const options = list.filter(item => item !== state.lastResponse);
  const answer = options.length
    ? options[Math.floor(Math.random() * options.length)]
    : list[Math.floor(Math.random() * list.length)];

  state.lastResponse = answer;
  return answer;
}

function detectTopic(text) {
  for (const topic of topics) {
    if (topic.words.some(word => text.includes(word))) {
      return topic;
    }
  }
  return null;
}

function finish(answer) {
  state.history.push({
    bot: answer
  });

  state.history = state.history.slice(-12);

  state.lastQuestion = answer.includes("؟") ? answer : null;

  return answer;
}

function respond(rawText) {
  const text = normalize(rawText);

  state.history.push({ user: rawText });

  if (/^(سلام|درود|hello|hi)$/.test(text)) {
    return finish(pick(responses.greeting));
  }

  if (/^(خداحافظ|فعلا|بای|خدانگهدار)$/.test(text)) {
    return finish("از گفت‌وگو با تو ممنونم. اگر خواستی می‌توانی دوباره برگردی.");
  }

  if (/^(آره|اره|بله|نه|خیر|شاید|نمیدونم|نمی دونم|نمی‌دونم)$/.test(text)) {
    if (state.lastQuestion) {
      const previous = state.lastQuestion;
      return finish(
        `وقتی در جواب «${previous}» این را می‌گویی، می‌توانی کمی بیشتر توضیح بدهی؟`
      );
    }
  }

  if (/(ناراحتم|غمگین|دلم گرفته|حالم بده)/.test(text)) {
    return finish(pick(responses.sad));
  }

  if (/(نگران|استرس|اضطراب|میترسم|می ترسم|ترسیدم)/.test(text)) {
    return finish(pick(responses.anxiety));
  }

  if (/(خسته ام|خسته‌ام|خسته شدم)/.test(text)) {
    return finish(pick(responses.tired));
  }

  if (/(خوشحالم|خوبم|عالی ام|عالی‌ام)/.test(text)) {
    return finish(pick(responses.happy));
  }

  if (/(چون|به خاطر)/.test(text)) {
    return finish(pick(responses.because));
  }

  if (/(میخوام|می خوام|می‌خوام|دوست دارم)/.test(text)) {
    return finish(pick(responses.want));
  }

  if (/(فکر میکنم|فکر می کنم|به نظرم|به نظر من)/.test(text)) {
    return finish(pick(responses.think));
  }

  const topic = detectTopic(text);

  if (topic) {
    state.topic = topic.name;
    return finish(pick(topic.replies));
  }

  if (/(بیشتر بگم|بیشتر توضیح|بعدش چی|منظورم اینه|یعنی چی)/.test(text)) {
    if (state.topic) {
      return finish(
        `داریم دربارهٔ ${state.topic} صحبت می‌کنیم. کدام بخش این موضوع برایت مهم‌تر است؟`
      );
    }
    return finish("می‌توانی منظورت را با جزئیات بیشتری توضیح بدهی؟");
  }

  if (/(چرا|دلیلش|علتش)/.test(text)) {
    return finish(pick(responses.why));
  }

  if (/^(تو چی|شما چی|نظرت چیه|نظر تو)/.test(text)) {
    return finish(
      "به جای نظر من، برایم جالب است بدانم خودت دربارهٔ این موضوع چه فکری می‌کنی."
    );
  }

  if (/^(من|برای من)/.test(text)) {
    return finish(
      `وقتی می‌گویی «${rawText}»، دوست داری بیشتر دربارهٔ کدام بخشش حرف بزنیم؟`
    );
  }

  if (state.topic) {
    return finish(
      `به نظرت این موضوع چه ارتباطی با چیزی که دربارهٔ ${state.topic} گفتی دارد؟`
    );
  }

  return finish(pick(responses.default));
}

function addMessage(text, sender) {
  const message = document.createElement("div");
  message.className = `message ${sender}`;

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = sender === "bot" ? "E" : "تو";

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  const name = document.createElement("small");
  name.textContent = sender === "bot" ? "ELIZA" : "شما";

  const paragraph = document.createElement("p");
  paragraph.textContent = text;

  bubble.append(name, paragraph);
  message.append(avatar, bubble);
  chat.appendChild(message);

  chat.scrollTop = chat.scrollHeight;
}

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const message = input.value.trim();

  if (!message) return;

  addMessage(message, "user");
  input.value = "";

  const answer = respond(message);

  setTimeout(() => {
    addMessage(answer, "bot");
  }, 250);
});

reset.addEventListener("click", function() {
  state = {
    topic: null,
    lastQuestion: null,
    lastResponse: null,
    history: []
  };

  chat.innerHTML = "";

  addMessage(
    "سلام! دوباره شروع کنیم. دوست داری دربارهٔ چه چیزی صحبت کنی؟",
    "bot"
  );

  input.focus();
});
