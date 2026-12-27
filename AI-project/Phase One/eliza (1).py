import random
import re
import time
from collections import deque
history = deque(maxlen=20)
state = {"topic": None,"topic_age": 0,"last_question": None,"last_response": None,"last_recall": 0,"turns": 0}
TOPICS = {
    "university": [r"دانشگاه", r"دانشجو", r"کلاس", r"استاد", r"درس", r"ترم", r"واحد"],
    "exam": [r"امتحان", r"آزمون", r"نمره", r"کنکور"],
    "family": [r"خانواده", r"مامان", r"بابا", r"پدر", r"مادر", r"خواهر", r"برادر"],
    # «دوست دارم» درباره دوستان نیست
    "friends": [r"دوست(?! (?:ن?دار|ن?داشت))", r"دوستت(?! (?:ن?دار|ن?داشت))",
                r"رفیق", r"رابطه", r"آدم ها"],
    "future": [r"آینده", r"هدف", r"زندگی", r"شغل", r"کار"],
    "feelings": [r"تنها", r"ناراحت", r"خوشحال", r"خسته", r"نگران", r"استرس", r"می ترسم"]}
TOPIC_NAMES = {
    "university": "دانشگاه",
    "exam": "امتحان",
    "family": "خانواده",
    "friends": "دوستات",
    "future": "آینده",
    "feelings": "احساست"}
SUFFIX = r"(?: ?(?:های|ها))?(?:م|ش|ام|ات|اش|مون|تون|شون|یی|ی|ای|یم|ه|و|ا)?"
REFLECTIONS = [
    (r"\bمن\b", "تو"),
    (r"\bمنم\b", "تو هم"),
    (r"\bدوستم\b", "دوستت"),
    (r"\bمامانم\b", "مامانت"),
    (r"\bبابام\b", "بابات"),
    (r"\bخانواده م\b", "خانواده ت"),
    (r"\bمنو\b", "تو رو"),
    (r"\bخودم\b", "خودت"),
    (r"\bنمی تونم\b", "نمی تونی"),
    (r"\bمی تونم\b", "می تونی"),
    (r"\bدارم\b", "داری"),
    (r"\bمی خوام\b", "می خوای"),
    (r"\bفکر می کنم\b", "فکر می کنی"),]
CHAT_RULES = [
    (r"تو کی هستی|اسمت چیه|رباتی\b|ربات هستی|آدمی یا", ["وا، ربات چیه، خودت رباتی؟", "حالا اسمم مهمه؟ داشتی می گفتی","حدس زدنش با خودته دیگه"]),
    (r"چند سالته|سنت چنده", ["حدس بزن", "اونقدری که حوصله گپ زدن داشته باشم. تو چی؟"]),
    (r"خوبی\b|چطوری|حالت چطوره|چه خبر", ["ای، بد نیستم. تو چطوری؟", "سلامتی، خبر خاصی نیست. تو بگو", "مرسی خوبم، یکم خوابم میاد فقط. تو چی؟"]),
    (r"مرسی|ممنون|دمت گرم", ["قربونت", "خواهش می کنم بابا", "کاری نکردم که"]),
    (r"خدافظ|خداحافظ|بای\b", ["عه داری میری؟ باشه، فعلا", "خوش گذشت، مواظب خودت باش"]),
    (r"(خخ+|هه+|هاها)", ["خخخ آره واقعا", "به چی می خندی؟", "خندیدی پس حالت خوبه"]),
    (r"خنگ|احمق|چرت|مسخره|نمی فهمی", ["عه بی ادب! خب درست بگو ببینم چی می گی", "ببخشید حواسم پرت شد. دوباره بگو؟", "دلت میاد؟"]),
    (r"فیلم|سریال", ["من بیشتر سریال می بینم تا فیلم. تو آخرین چیزی که دیدی چی بود؟", "عه چه ژانری دوست داری؟"]),
    (r"آهنگ|موزیک|موسیقی", ["من این روزا رو یه آهنگ گیر کردم. تو چی گوش می دی؟", "خواننده مورد علاقه ت کیه؟"]),
    (r"فوتبال|پرسپولیس|استقلال", ["وای بحث فوتبال نکن که دعوامون میشه. طرفدار کی ای؟", "بازی آخرو دیدی؟"]),
    (r"غذا|ناهار|شام|صبحونه|گرسنه|گشنه", ["وای گفتی، منم گشنم شد. چی خوردی؟", "قرمه سبزی یا قیمه؟ جواب درست فقط یکیه"]),
    (r"هوا|بارون|برف|سرده|گرمه", ["آره هوا یه جوریه این روزا. تو سرمایی هستی یا گرمایی؟", "تو این هوا فقط چایی می چسبه"]),
    (r"بازی|گیم", ["اهل بازی هستی؟ چی بازی می کنی؟", "من توی بازی خیلی بد می بازم. تو چی؟"]),
    (r"رفتم|دیدم|خوردم|خریدم|برگشتم", ["عه جدی؟ خوش گذشت؟", "ای ول، با کی؟", "خب خب، بعدش؟"]),
    (r"(دوست دارم|عاشق)", ["منم بدم نمیاد. چیش برات جذابه؟", "عه از کی اینقدر خوشت اومده؟"]),
    (r"(تو|نظرت).*(چیه|چی|دوست داری|فکر می کنی)", ["راستش مطمئن نیستم، بستگی داره. خودت چی می گی؟", "اوم سوال سختیه. اول تو بگو"]),
    (r"^(چرا|چطور|کی|کجا|چی)\b|^آیا\b", ["خودت چی حدس می زنی؟", "والا نمی دونم، تو چی فکر می کنی؟"]),]
def normalize(text):
    text = text.replace("ي", "ی").replace("ك", "ک")
    text = text.replace("\u200c", " ")
    text = re.sub(r"[\u064B-\u065F]", "", text)   # حذف اعراب و تنوین
    text = re.sub(r"[^\w\s]", " ", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip().lower()
def remember(user_text, bot_text, topic):
    history.append({"user": user_text, "bot": bot_text, "topic": topic})
def detect_topic(text):
    for topic, patterns in TOPICS.items():
        for pattern in patterns:
            if re.search(rf"\b(?:{pattern}){SUFFIX}\b", text):
                return topic
    return None
def update_topic(topic):
    if topic:
        state["topic"] = topic
        state["topic_age"] = 0
    else:
        state["topic_age"] += 1
        if state["topic_age"] >= 3:
            state["topic"] = None
def choose_response(options):
    recent = [item["bot"] for item in list(history)[-10:]]
    choices = [x for x in options if x not in recent] or options
    answer = random.choice(choices)
    state["last_response"] = answer
    return answer
def ask(kind, options):
    state["last_question"] = kind
    return choose_response(options)
def reflect(text):
    """بازتاب ضمیرها؛ اگر فعل اول‌شخص باقی بماند None برمی‌گرداند."""
    for pattern, replacement in REFLECTIONS:
        text = re.sub(pattern, replacement, text)
    if re.search(r"\w{2,}م\b", text):
        return None
    return text
def recall_earlier_topic():
    if state["turns"] - state["last_recall"] < 5:
        return None
    for item in history:   
        old = item["topic"]
        if old and old != state["topic"]:
            state["last_recall"] = state["turns"]
            return ask("topic", [f"راستی، قبلا حرف {TOPIC_NAMES[old]} شد. هنوز ذهنت درگیرشه؟",f"یه چیزی یادم اومد؛ درباره {TOPIC_NAMES[old]} گفته بودی. بعدش چی شد؟"])
    return None
def short_answer(text):
    if text in ["آره", "اره", "بله", "درسته", "دقیقا"]:
        if state["last_question"] == "reason":
            return choose_response(["پس به نظرت دلیل اصلی همین موضوعه؟","می تونی یکم بیشتر درباره اش توضیح بدی؟"])
        if state["last_question"] == "feeling":
            return choose_response(["این حس از کی شروع شده؟","معمولا چه وقت هایی این حس رو بیشتر تجربه می کنی؟"])
        if state["last_question"] == "topic":
            return choose_response(["کدوم قسمت این موضوع بیشتر ذهنت رو درگیر کرده؟","بیشتر درباره کدوم بخشش فکر می کنی؟"])
        return "خب، بیشتر برام تعریف کن."
    if text in ["نه", "نخیر", "اصلا"]:
        return choose_response(["پس فکر می کنی موضوع چیز دیگه ایه؟","خب، خودت چطور توضیحش می دی؟"])
    if text in ["نمی دونم", "نمیدونم", "شاید", "احتمالا"]:
        return choose_response(["اشکالی نداره، یکم بهش فکر کن. اولین چیزی که به ذهنت می رسه چیه؟","شاید اگه از یه زاویه دیگه نگاه کنی، چیزی به ذهنت برسه."])
    return None
FEELING_RULES = [
    (r"نمی دونم|نمیدونم|سردرگمم|گیجم", "reason", ["چی باعث شده اینقدر برات مبهم باشه؟","اگه بخوای حدس بزنی، بیشتر بین چه چیزهایی مرددی؟", "شاید بهتر باشه از چیزی شروع کنیم که بیشتر ذهنت رو مشغول کرده."]),
    (r"ناراحتم|حالم خوب نیست|غمگینم|دلم گرفته", "feeling", ["اتفاقی افتاده یا مدتیه این حس رو داری؟","بیشتر چی باعث شده این روزها حالت خوب نباشه؟","دوست داری درباره چیزی که ناراحتت کرده حرف بزنی؟"]),
    (r"استرس دارم|نگرانم|می ترسم|اضطراب دارم", "reason", ["بیشتر از کدوم قسمت ماجرا نگرانی؟","این نگرانی بیشتر به خاطر اتفاقیه که قراره بیفته یا چیزی که قبلا پیش اومده؟","فکر می کنی چه چیزی این استرس رو بیشتر کرده؟"]),
    (r"خسته ام|خسته شدم|دیگه توان ندارم", "reason", ["بیشتر از نظر جسمی خسته ای یا ذهنت درگیره؟","مدتیه این حس رو داری یا امروز بیشتر شده؟","چه چیزی بیشتر از همه انرژی تو رو می گیره؟"]),
]
TOPIC_RULES = {
    "university": ("topic", ["دانشگاه بیشتر از نظر درس ها اذیتت می کنه یا شرایطش؟","با رشته ات کنار اومدی یا هنوز درباره اش تردید داری؟","این روزها کدوم بخش دانشگاه بیشتر وقتت رو می گیره؟"]),
    "exam": ("reason", ["بیشتر نگران نتیجه امتحانی یا خود درس خوندن؟","برای این امتحان فرصت کافی داشتی؟","کدوم قسمت امتحان برات سخت تره؟"]),
    "family": ("topic", ["این موضوع بین اعضای خانواده چطور پیش اومده؟","فکر می کنی خانواده ات متوجه دیدگاهت هستن؟","بیشتر با کدوم بخش این مسئله مشکل داری؟"]),
    "friends": ("topic", ["رابطه تون از قبل همین طور بوده؟","فکر می کنی دوستت هم همین برداشت رو داره؟","بیشتر از رفتار طرف مقابل ناراحتی یا از شرایطی که پیش اومده؟"]),
    "future": ("topic", ["بیشتر درباره چه چیزی از آینده فکر می کنی؟","الان هدف مشخصی داری که بخوای بهش برسی؟","چه چیزی باعث شده این موضوع برات مهم بشه؟"]),}
def respond(text):
    state["turns"] += 1
    topic = detect_topic(text)
    update_topic(topic)
    if len(text.split()) <= 3:
        answer = short_answer(text)
        if answer:
            return answer
    if re.search(r"^(سلام|درود)\b", text):
        return ask("topic", ["سلام! چه خبر؟ این روزها سرت به چی گرمه؟","سلام، اوضاع چطوره؟ این روزها چه کار می کنی؟","سلام! دوست داری درباره چی حرف بزنیم؟"])
    if len(text.split()) > 15:
        return ask("topic", ["اوه چقدر اتفاق. کدومش بیشتر رو مخته؟","گرفتم چی می گی... سخت ترین قسمتش کدومه؟"])
    for pattern, kind, options in FEELING_RULES:
        if re.search(pattern, text):
            return ask(kind, options)
    for pattern, options in CHAT_RULES:
        if re.search(pattern, text):
            return ask("topic", options)
    match = re.search(r"(?:فکر می کنم|به نظرم|احساس می کنم|حس می کنم)\s+(.+)", text)
    if match:
        idea = reflect(match.group(1))
        if idea:
            return ask("reason", [
                f"چی باعث شده فکر کنی {idea}؟",
                f"از چه چیزی به این نتیجه رسیدی که {idea}؟"
            ])
        return ask("reason", [
            f"گفتی «{match.group(1)}». چی باعث شده اینطور فکر کنی؟",
            "این فکریه که مدتیه داری یا اخیرا به ذهنت رسیده؟"
        ])
    match = re.search(r"^من\s+(.+)", text)
    if match:
        return ask("topic", [
            f"وقتی می گی «{text}»، بیشتر منظورت چیه؟","این موضوع از کی برات پیش اومده؟","خودت فکر می کنی چرا این اتفاق می افته؟"
        ])
    if not topic:
        answer = recall_earlier_topic()
        if answer:
            return answer
    if state["topic"]:
        return ask(*TOPIC_RULES.get(state["topic"], ("feeling", ["این حس بیشتر کی سراغت میاد؟","دوست داری بیشتر درباره این حس بگی؟"])))
    return ask("topic", ["عه جدی؟", "خب بعدش؟", "آها، یعنی چجوری؟", "ای بابا، چی شد که اینجوری شد؟","جالبه، تا حالا اینجوری بهش فکر نکرده بودم", "منم یه بار همچین حسی داشتم. تو چیکار کردی؟","وایسا درست متوجه شم، یکم بیشتر بگو", "حق داری والا"])
def add_typo(sentence):
    """دو حرف یک کلمه را جابه‌جا می‌کند."""
    words = sentence.split()
    long_words = [i for i, w in enumerate(words) if len(w) > 3 and w.isalpha()]
    if long_words:
        i = random.choice(long_words)
        w = words[i]
        words[i] = w[0] + w[2] + w[1] + w[3:]
    return " ".join(words)
def main():
    print("ELIZA: سلام! می تونیم درباره هر چیزی که دوست داری صحبت کنیم.")
    print("برای پایان مکالمه، exit رو وارد کن.\n")
    while True:
        user_input = input("You: ").strip()
        text = normalize(user_input)
        if text in ["exit", "quit", "خروج", "تمام"]:
            print("ELIZA: فعلا! از صحبت باهات ممنونم.")
            break
        if not text:
            print("ELIZA: چیزی نگفتی! دوباره امتحان کن.")
            continue
        answer = respond(text)
        remember(user_input, answer, detect_topic(text))
        time.sleep(min(6, 1 + 0.08 * len(answer)) * random.uniform(0.8, 1.2))
        if random.random() < 0.08:
            answer = add_typo(answer)
        print("ELIZA:", answer)
if __name__ == "__main__":
    main()
