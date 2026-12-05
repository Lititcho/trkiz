/* =====================================================
   تركيز · نظام تعدد اللغات (العربية الأصل + English + Français + עברית)
   ===================================================== */
(function(){
'use strict';
const LANGS={ar:{name:'العربية',dir:'rtl'},en:{name:'English',dir:'ltr'},fr:{name:'Français',dir:'ltr'},he:{name:'עברית',dir:'rtl'}};
const ROWS=[
/* ---- الواجهة العامة ---- */
["تركيز","Tarkeez","Tarkeez","Tarkeez"],
["ركّز، ذاكر، أنجز","Focus, study, achieve","Concentre-toi, étudie, réussis","התרכז, למד, הצלח"],
["التنقل","Navigation","Navigation","ניווט"],
["المذاكرة","Study","Étudier","לימודים"],
["تقدّمي","My progress","Ma progression","ההתקדמות שלי"],
["الدوري","League","Ligue","ליגה"],
["الأصدقاء","Friends","Amis","חברים"],
["الذكاء الاصطناعي","AI","IA","בינה מלאכותית"],
["المتجر","Shop","Boutique","חנות"],
["الإدارة","Admin","Admin","ניהול"],
["أضف مادتك الأولى من الشريط أعلاه","Add your first subject from the bar above","Ajoute ta première matière depuis la barre ci-dessus","הוסף את המקצוע הראשון שלך מהסרגל למעלה"],
["كل مادة لها فيديوهاتها ومؤقتها وملفاتها المستقلة (4 مواد، ويمكن زيادتها من المتجر)","Each subject has its own videos, timer and files (4 subjects, more available in the shop)","Chaque matière a ses propres vidéos, minuteur et fichiers (4 matières, extensible depuis la boutique)","לכל מקצוע יש סרטונים, טיימר וקבצים משלו (4 מקצועות, אפשר להוסיף מהחנות)"],
["جلسة الدراسة","Study session","Session d’étude","מפגש לימוד"],
["دقائق","minutes","minutes","דקות"],
["دقيقة","minute","minute","דקה"],
["ابدأ","Start","Démarrer","התחל"],
["إعادة","Reset","Réinitialiser","איפוס"],
["وضع التركيز","Focus mode","Mode concentration","מצב ריכוז"],
["الفيديوهات","Videos","Vidéos","סרטונים"],
["التمارين والملفات","Exercises & files","Exercices et fichiers","תרגילים וקבצים"],
["من وقت الدراسة","of study time","du temps d’étude","מזמן הלימוד"],
["أضف فيديو للبدء","Add a video to start","Ajoute une vidéo pour commencer","הוסף סרטון כדי להתחיל"],
["اضغط مرتين على يمين الفيديو للتقدم 10 ثوانٍ، أو على يساره للرجوع.","Double-tap the right side of the video to skip 10 seconds, or the left side to go back.","Double-clique à droite de la vidéo pour avancer de 10 secondes, ou à gauche pour reculer.","לחץ פעמיים על ימין הסרטון כדי לדלג 10 שניות קדימה, או על שמאלו כדי לחזור."],
["(الأسهم","(Arrow keys","(Flèches","(מקשי החצים"],
["من الكيبورد، والمسافة للإيقاف)","on the keyboard, space to pause)","du clavier, espace pour pause)","במקלדת, רווח להשהיה)"],
["إضافة","Add","Ajouter","הוסף"],
["ارفع ملفاتك","Upload your files","Importe tes fichiers","העלה את הקבצים שלך"],
["أي صيغة:","Any format:","Tout format :","כל פורמט:"],
["، صور، فيديو، صوت…","images, video, audio…","images, vidéo, audio…","תמונות, וידאו, שמע…"],
["اسحبها هنا أو اضغط","drag them here or click","glisse-les ici ou clique","גרור לכאן או לחץ"],
["إضافة رابط","Add a link","Ajouter un lien","הוסף קישור"],
["العنوان (مثال: تمارين الرياضيات)","Title (e.g. Math exercises)","Titre (ex. : exercices de maths)","כותרת (לדוגמה: תרגילי מתמטיקה)"],
["لعرض ملفات","To show","Pour afficher les fichiers","להצגת קבצי"],
["هنا، اجعل مشاركتها «أي شخص لديه الرابط».","here, set sharing to “Anyone with the link”.","ici, règle le partage sur « Tous ceux qui ont le lien ».","כאן, הגדר את השיתוף ל«כל מי שיש לו את הקישור»."],
["ملاحظات واقتراحات","Feedback & suggestions","Remarques et suggestions","משוב והצעות"],
["ملاحظات","Feedback","Remarques","משוב"],
["مادة جديدة","New subject","Nouvelle matière","מקצוע חדש"],
["المواد:","Subjects:","Matières :","מקצועות:"],
["حذف","Delete","Supprimer","מחק"],
["نعم، احذف","Yes, delete","Oui, supprimer","כן, מחק"],
["نعم","Yes","Oui","כן"],
["إلغاء","Cancel","Annuler","ביטול"],
["إغلاق","Close","Fermer","סגור"],
["حفظ","Save","Enregistrer","שמור"],
["تعديل","Edit","Modifier","ערוך"],
["إزالة","Remove","Retirer","הסר"],
["إرسال","Send","Envoyer","שלח"],
["إنشاء","Create","Créer","צור"],
["انضمام","Join","Rejoindre","הצטרף"],
["رجوع","Back","Retour","חזרה"],
["بحث","Search","Rechercher","חפש"],
["فتح","Open","Ouvrir","פתח"],
["تحميل","Download","Télécharger","הורד"],
["تأكيد","Confirm","Confirmer","אשר"],
["مشاركة","Share","Partager","שתף"],
["نسخ","Copy","Copier","העתק"],
["رائع","Great","Super","מעולה"],
["حسناً","OK","OK","אישור"],
["إخفاء","Hide","Masquer","הסתר"],
["جارٍ التحميل…","Loading…","Chargement…","טוען…"],
["جارٍ التحميل","Loading","Chargement","טוען"],
["إعادة المحاولة","Try again","Réessayer","נסה שוב"],
["حذف «","Delete “","Supprimer « ","מחק «"],
["؟","?","?","?"],
/* ---- المواد والامتحان ---- */
["سيتم حذف الفيديوهات والملفات والمؤقت الخاصة بهذه المادة نهائياً.","This subject’s videos, files and timer will be permanently deleted.","Les vidéos, fichiers et le minuteur de cette matière seront supprimés définitivement.","הסרטונים, הקבצים והטיימר של המקצוע הזה יימחקו לצמיתות."],
["وضع الامتحان","Exam mode","Mode examen","מצב מבחן"],
["انتهى موعد الامتحان","The exam date has passed","La date de l’examen est passée","מועד המבחן עבר"],
["أزل الوضع أو حدّد موعداً جديداً","Remove the mode or set a new date","Retire le mode ou fixe une nouvelle date","הסר את המצב או קבע מועד חדש"],
["يوم للامتحان","days until the exam","jours avant l’examen","ימים עד המבחן"],
["متبقٍّ","left","restant","נותרו"],
["من هدفك","of your goal","de ton objectif","מהיעד שלך"],
["المطلوب","Needed","Requis","נדרש"],
["يومياً","daily","par jour","ביום"],
["حققت هدفك","You reached your goal","Tu as atteint ton objectif","השגת את היעד שלך"],
["أنجزت","You did","Tu as fait","השלמת"],
["ساعة","hours","heures","שעות"],
["ساعات","hours","heures","שעות"],
["تاريخ الامتحان","Exam date","Date de l’examen","תאריך המבחן"],
["كم ساعة تريد أن تذاكر هذه المادة قبله؟","How many hours do you want to study this subject before it?","Combien d’heures veux-tu consacrer à cette matière avant ?","כמה שעות תרצה ללמוד את המקצוע לפני כן?"],
["اختر تاريخ الامتحان","Pick the exam date","Choisis la date de l’examen","בחר את תאריך המבחן"],
["الساعات بين 1 و","Hours must be between 1 and","Les heures doivent être entre 1 et","מספר השעות חייב להיות בין 1 ל־"],
["إيقاف مؤقت","Pause","Pause","השהיה"],
["انتهى الوقت! خذ استراحة","Time’s up! Take a break","Temps écoulé ! Fais une pause","הזמן נגמר! קח הפסקה"],
["تركيزك في هذه المادة:","Your focus in this subject:","Ta concentration dans cette matière :","הריכוז שלך במקצוע הזה:"],
["فيديوهات مكتملة","completed videos","vidéos terminées","סרטונים שהושלמו"],
["مكتمل","completed","terminé","הושלם"],
["لا توجد ملفات بعد","No files yet","Aucun fichier pour l’instant","אין קבצים עדיין"],
["رابط","Link","Lien","קישור"],
["تعذر حفظ الملف:","Couldn’t save the file:","Impossible d’enregistrer le fichier :","לא ניתן לשמור את הקובץ:"],
["اختر ملفاً أو رابطاً لعرضه هنا","Choose a file or link to view it here","Choisis un fichier ou un lien à afficher ici","בחר קובץ או קישור להצגה כאן"],
["إن لم يظهر المحتوى فالموقع يمنع العرض داخل الصفحة","If nothing shows, the site blocks embedding","Si rien ne s’affiche, le site bloque l’intégration","אם התוכן לא מופיע, האתר חוסם הטמעה"],
["افتحه في تبويب جديد","Open in a new tab","Ouvrir dans un nouvel onglet","פתח בלשונית חדשה"],
["ملء الشاشة","Fullscreen","Plein écran","מסך מלא"],
["تعذر قراءة الملف","Couldn’t read the file","Impossible de lire le fichier","לא ניתן לקרוא את הקובץ"],
["جارٍ فتح الملف","Opening the file","Ouverture du fichier","פותח את הקובץ"],
["لا يمكن عرض هذه الصيغة في المتصفح","This format can’t be shown in the browser","Ce format ne peut pas être affiché dans le navigateur","לא ניתן להציג פורמט זה בדפדפן"],
["تحميل الملف","Download file","Télécharger le fichier","הורד קובץ"],
["حان وقت جلسة المذاكرة","Time for your study session","C’est l’heure de ta session d’étude","הגיע הזמן למפגש הלימוד"],
["عام","General","Général","כללי"],
["طالب مجهول","Anonymous student","Étudiant anonyme","סטודנט אנונימי"],
["مادتي","my subject","ma matière","המקצוע שלי"],
/* ---- أيام وأوقات ---- */
["الأحد","Sunday","Dimanche","ראשון"],["الاثنين","Monday","Lundi","שני"],["الثلاثاء","Tuesday","Mardi","שלישי"],["الأربعاء","Wednesday","Mercredi","רביעי"],["الخميس","Thursday","Jeudi","חמישי"],["الجمعة","Friday","Vendredi","שישי"],["السبت","Saturday","Samedi","שבת"],
["اليوم:","Today:","Aujourd’hui :","היום:"],
["اليوم","Today","Aujourd’hui","היום"],
["أيام","days","jours","ימים"],
["يوماً","days","jours","ימים"],
["يوم","day","jour","יום"],
["أسبوع","week","semaine","שבוע"],
/* ---- الحساب والدخول ---- */
["تسجيل الدخول","Log in","Se connecter","התחברות"],
["إنشاء حساب","Sign up","Créer un compte","יצירת חשבון"],
["إنشاء الحساب","Create account","Créer le compte","צור חשבון"],
["المتابعة بحساب","Continue with","Continuer avec","המשך עם"],
["أو بالبريد الإلكتروني","or with email","ou par e-mail","או באמצעות אימייל"],
["البريد الإلكتروني","Email","E-mail","אימייל"],
["كلمة السر (6 أحرف على الأقل)","Password (at least 6 characters)","Mot de passe (6 caractères minimum)","סיסמה (לפחות 6 תווים)"],
["كلمة السر","Password","Mot de passe","סיסמה"],
["ليس لدي حساب","I don’t have an account","Je n’ai pas de compte","אין לי חשבון"],
["لدي حساب بالفعل","I already have an account","J’ai déjà un compte","כבר יש לי חשבון"],
["نسيت كلمة السر؟","Forgot your password?","Mot de passe oublié ?","שכחת סיסמה?"],
["تعذّر الاتصال بـ","Couldn’t connect to","Impossible de se connecter à","לא ניתן להתחבר אל"],
["اكتب بريدك أولاً","Enter your email first","Saisis d’abord ton e-mail","הזן קודם את האימייל שלך"],
["تعذّر إرسال الرابط","Couldn’t send the link","Impossible d’envoyer le lien","לא ניתן לשלוח את הקישור"],
["أرسلنا رابط إعادة التعيين إلى بريدك","We sent a reset link to your email","Nous avons envoyé un lien de réinitialisation à ton e-mail","שלחנו קישור לאיפוס לאימייל שלך"],
["اكتب بريداً صحيحاً","Enter a valid email","Saisis un e-mail valide","הזן אימייל תקין"],
["كلمة السر 6 أحرف على الأقل","Password must be at least 6 characters","Le mot de passe doit faire au moins 6 caractères","הסיסמה חייבת להכיל לפחות 6 תווים"],
["أرسلنا رابط التأكيد إلى بريدك. افتحه ثم ارجع وسجّل دخولك","We sent a confirmation link to your email. Open it, then come back and log in","Nous avons envoyé un lien de confirmation à ton e-mail. Ouvre-le puis reviens te connecter","שלחנו קישור אישור לאימייל שלך. פתח אותו, חזור והתחבר"],
["البريد أو كلمة السر غير صحيحة","Incorrect email or password","E-mail ou mot de passe incorrect","אימייל או סיסמה שגויים"],
["أكّد بريدك أولاً من الرابط الذي وصلك","Confirm your email first using the link we sent","Confirme d’abord ton e-mail avec le lien reçu","אשר קודם את האימייל דרך הקישור שנשלח אליך"],
["هذا البريد مسجّل، سجّل دخولك","This email is registered, please log in","Cet e-mail est déjà inscrit, connecte-toi","האימייל הזה כבר רשום, התחבר"],
["كلمة سر جديدة","New password","Nouveau mot de passe","סיסמה חדשה"],
["6 أحرف على الأقل","At least 6 characters","6 caractères minimum","לפחות 6 תווים"],
["تعذّر الحفظ","Couldn’t save","Impossible d’enregistrer","לא ניתן לשמור"],
["تم تغيير كلمة السر","Password changed","Mot de passe modifié","הסיסמה שונתה"],
["تسجيل الخروج","Log out","Se déconnecter","התנתקות"],
["تم تسجيل الخروج","Logged out","Déconnecté","התנתקת"],
["سجّل دخولك أولاً","Please log in first","Connecte-toi d’abord","התחבר קודם"],
["سجّل دخولك للانضمام","Log in to join","Connecte-toi pour rejoindre","התחבר כדי להצטרף"],
["أنشئ حساباً جديداً لتحصل على عملاتك الهدية","Create an account to get your gift coins","Crée un compte pour recevoir tes pièces cadeau","צור חשבון כדי לקבל את מטבעות המתנה שלך"],
["سجّل دخولك ليُحفظ تقدّمك على حسابك وتتنافس مع غيرك","Log in to save your progress to your account and compete with others","Connecte-toi pour sauvegarder ta progression et te mesurer aux autres","התחבר כדי לשמור את ההתקדמות בחשבון שלך ולהתחרות באחרים"],
["هذه الميزة تحتاج ربط الموقع بقاعدة البيانات (ملف config.js).","This feature requires connecting the site to the database (config.js).","Cette fonctionnalité nécessite de connecter le site à la base de données (config.js).","תכונה זו דורשת חיבור האתר למסד הנתונים (config.js)."],
["هذه الميزة تحتاج ربط الموقع بقاعدة البيانات","This feature requires connecting the site to the database","Cette fonctionnalité nécessite de connecter le site à la base de données","תכונה זו דורשת חיבור האתר למסד הנתונים"],
["حسابي","My account","Mon compte","החשבון שלי"],
["الإعدادات","Settings","Paramètres","הגדרות"],
["عملاتك · المتجر","Your coins · Shop","Tes pièces · Boutique","המטבעות שלך · חנות"],
["تغيير الصورة","Change photo","Changer la photo","החלף תמונה"],
["إزالة الصورة","Remove photo","Retirer la photo","הסר תמונה"],
["الاسم الظاهر في الترتيب (يمكن أن يتكرر)","Display name in rankings (may repeat)","Nom affiché dans le classement (peut se répéter)","שם מוצג בדירוג (יכול לחזור)"],
["اسمك الظاهر للآخرين","Your name shown to others","Ton nom affiché aux autres","השם שלך כפי שמוצג לאחרים"],
["اسمك","Your name","Ton nom","השם שלך"],
["اسم المستخدم (فريد: لا يستعمله غيرك)","Username (unique: no one else can use it)","Nom d’utilisateur (unique : personne d’autre ne peut l’utiliser)","שם משתמש (ייחודי: אף אחד אחר לא יכול להשתמש בו)"],
["مستخدم","user","utilisateur","משתמש"],
["كيف يظهر ملفي للآخرين","How my profile appears to others","Comment mon profil apparaît aux autres","איך הפרופיל שלי נראה לאחרים"],
["ذكّرني يومياً بالمذاكرة","Remind me to study daily","Rappelle-moi d’étudier chaque jour","הזכר לי ללמוד כל יום"],
["وقت التذكير","Reminder time","Heure du rappel","שעת התזכורת"],
["يعمل التذكير والموقع مفتوح (حتى في تبويب آخر). لا يمكنه إيقاظ الجهاز والموقع مغلق","The reminder works while the site is open (even in another tab). It can’t wake the device when the site is closed","Le rappel fonctionne tant que le site est ouvert (même dans un autre onglet). Il ne peut pas réveiller l’appareil si le site est fermé","התזכורת פועלת כשהאתר פתוח (גם בלשונית אחרת). היא לא יכולה להעיר את המכשיר כשהאתר סגור"],
["اختر صورة أقل من 10 ميغابايت","Choose an image under 10 MB","Choisis une image de moins de 10 Mo","בחר תמונה קטנה מ־10 מ״ב"],
["جارٍ رفع الصورة","Uploading photo","Envoi de la photo","מעלה תמונה"],
["تم تحديث الصورة","Photo updated","Photo mise à jour","התמונה עודכנה"],
["تعذّر رفع الصورة (تأكد من تنفيذ ملف","Couldn’t upload the photo (make sure you ran the file","Impossible d’envoyer la photo (vérifie que tu as exécuté le fichier","לא ניתן להעלות את התמונה (ודא שהרצת את הקובץ"],
["تمت إزالة الصورة","Photo removed","Photo retirée","התמונה הוסרה"],
["تعذّرت الإزالة","Couldn’t remove","Impossible de retirer","לא ניתן להסיר"],
["اسم المستخدم من 3 إلى 20 حرفاً بدون مسافات","Username must be 3–20 characters with no spaces","Le nom d’utilisateur doit faire 3 à 20 caractères sans espaces","שם המשתמש חייב להיות 3–20 תווים ללא רווחים"],
["اسم المستخدم محجوز، جرّب غيره","That username is taken, try another","Ce nom d’utilisateur est pris, essaie-en un autre","שם המשתמש תפוס, נסה אחר"],
["تم الحفظ","Saved","Enregistré","נשמר"],
["الانضمام إلى فريق","Join a team","Rejoindre une équipe","הצטרפות לצוות"],
["الانضمام إلى تحدٍّ","Join a challenge","Rejoindre un défi","הצטרפות לאתגר"],
["الرمز:","Code:","Code :","קוד:"],
["تم الانضمام","Joined","Rejoint","הצטרפת"],
["حسابك محظور","Your account is banned","Ton compte est suspendu","החשבון שלך חסום"],
["أوقفت الإدارة هذا الحساب، فلا تُسجَّل جلساتك ولا يمكنك الشراء أو المراسلة. إن كنت تظن أن هذا خطأ فراسلنا على","The admins suspended this account: your sessions aren’t recorded and you can’t buy or message. If you think this is a mistake, contact us at","L’administration a suspendu ce compte : tes sessions ne sont pas enregistrées et tu ne peux ni acheter ni écrire. Si tu penses que c’est une erreur, écris-nous à","ההנהלה השעתה את החשבון הזה: ההפעלות שלך לא נרשמות ואינך יכול לקנות או לשלוח הודעות. אם לדעתך זו טעות, כתוב לנו ב־"],
/* ---- الأخطاء ---- */
["النص قصير أو طويل جداً","The text is too short or too long","Le texte est trop court ou trop long","הטקסט קצר או ארוך מדי"],
["مهلاً، أرسل ببطء قليلاً","Slow down a little","Doucement, envoie un peu moins vite","רגע, שלח לאט יותר"],
["أنت في فريق بالفعل","You’re already in a team","Tu es déjà dans une équipe","אתה כבר בצוות"],
["الرمز غير صحيح","Invalid code","Code incorrect","קוד שגוי"],
["الفريق ممتلئ (30 عضواً)","The team is full (30 members)","L’équipe est complète (30 membres)","הצוות מלא (30 חברים)"],
["الاسم يجب أن يكون بين 2 و40 حرفاً","The name must be 2–40 characters","Le nom doit faire entre 2 et 40 caractères","השם חייב להיות באורך 2–40 תווים"],
["انتهى هذا التحدي","This challenge has ended","Ce défi est terminé","האתגר הזה הסתיים"],
["ليست لديك صلاحية","You don’t have permission","Tu n’as pas la permission","אין לך הרשאה"],
["عملاتك لا تكفي","Not enough coins","Pas assez de pièces","אין לך מספיק מטבעות"],
["وصلت للحد الأقصى من هذا العنصر","You reached the maximum for this item","Tu as atteint le maximum pour cet objet","הגעת למקסימום עבור פריט זה"],
["لا تملك هذا العنصر","You don’t own this item","Tu ne possèdes pas cet objet","אין לך את הפריט הזה"],
["وصلت لسقف التعزيز الأسبوعي (240 دقيقة)","You hit the weekly boost cap (240 minutes)","Tu as atteint le plafond hebdomadaire de boost (240 minutes)","הגעת לתקרת התגבור השבועית (240 דקות)"],
["نظام الإحالة متوقف حالياً","The referral system is currently off","Le système de parrainage est désactivé pour le moment","מערכת ההפניות כבויה כרגע"],
["قيمة غير صحيحة","Invalid value","Valeur incorrecte","ערך לא תקין"],
["لا يمكنك تنفيذ هذا على حسابك","You can’t do this to your own account","Tu ne peux pas faire cela sur ton propre compte","אינך יכול לבצע זאת על החשבון שלך"],
["التحدي ممتلئ","The challenge is full","Le défi est complet","האתגר מלא"],
["تعذّر تنفيذ الطلب، حاول مرة أخرى","Couldn’t complete the request, please try again","Impossible d’exécuter la demande, réessaie","לא ניתן לבצע את הבקשה, נסה שוב"],
["هذه الصفحة للمشرفين فقط","This page is for admins only","Cette page est réservée aux administrateurs","דף זה מיועד למנהלים בלבד"],
["أنت لست صديقاً لهذا المستخدم","You’re not friends with this user","Vous n’êtes pas amis","אינכם חברים"],
["أنتما صديقان بالفعل","You’re already friends","Vous êtes déjà amis","אתם כבר חברים"],
["أرسلت طلباً لهذا المستخدم من قبل","You already sent this user a request","Tu as déjà envoyé une demande à cet utilisateur","כבר שלחת בקשה למשתמש הזה"],
["لديك طلبات معلّقة كثيرة","You have too many pending requests","Tu as trop de demandes en attente","יש לך יותר מדי בקשות ממתינות"],
["قائمة أصدقائك ممتلئة","Your friends list is full","Ta liste d’amis est pleine","רשימת החברים שלך מלאה"],
["وصلت للحد الأقصى من المجموعات","You reached the maximum number of groups","Tu as atteint le nombre maximum de groupes","הגעת למספר הקבוצות המרבי"],
["المستخدم غير موجود","User not found","Utilisateur introuvable","המשתמש לא נמצא"],
/* ---- الشارات والإنجازات ---- */
["الشارات المكتسبة","Earned badges","Badges obtenus","תגים שהושגו"],
["الشارات","Badges","Badges","תגים"],
["شارات مخصصة","Custom badges","Badges personnalisés","תגים מותאמים"],
["شارات","badges","badges","תגים"],
["شارة","Badge","Badge","תג"],
["لا توجد شارات بعد","No badges yet","Aucun badge pour l’instant","אין תגים עדיין"],
["أول خطوة","First step","Premier pas","צעד ראשון"],
["ساعة أولى","First hour","Première heure","שעה ראשונה"],
["ساعة تركيز واحدة","One focus hour","Une heure de concentration","שעת ריכוז אחת"],
["ساعات تركيز","focus hours","heures de concentration","שעות ריכוז"],
["ساعة تركيز","focus hour","heure de concentration","שעת ריכוז"],
["ألف ساعة","A thousand hours","Mille heures","אלף שעות"],
["أيام متتالية","days in a row","jours d’affilée","ימים ברצף"],
["يوماً متتالية","days in a row","jours d’affilée","ימים ברצף"],
["يوم متتالية","day in a row","jour d’affilée","יום ברצף"],
["أسبوع كامل","A full week","Une semaine complète","שבוע שלם"],
["أسبوعان","Two weeks","Deux semaines","שבועיים"],
["شهر كامل","A full month","Un mois complet","חודש שלם"],
["شهران","Two months","Deux mois","חודשיים"],
["يوم قوي","Strong day","Journée forte","יום חזק"],
["ساعتان تركيز في يوم واحد","Two focus hours in one day","Deux heures de concentration en un jour","שעתיים ריכוז ביום אחד"],
["يوم خارق","Superhuman day","Journée exceptionnelle","יום על־אנושי"],
["ساعات تركيز في يوم واحد","focus hours in one day","heures de concentration en un jour","שעות ריכוז ביום אחד"],
["ماراثون","Marathon","Marathon","מרתון"],
["أيام ناجحة","successful days","jours réussis","ימים מוצלחים"],
["يوماً ناجحاً","successful days","jours réussis","ימים מוצלחים"],
["يوم ناجح","successful day","jour réussi","יום מוצלח"],
["ناجحة","successful","réussis","מוצלחים"],
["أيام بلغت 10 دقائق فأكثر","Days reaching 10+ minutes","Jours avec 10 minutes ou plus","ימים שהגיעו ל־10 דקות ומעלה"],
["يوماً بلغت 10 دقائق فأكثر","days reaching 10+ minutes","jours avec 10 minutes ou plus","ימים שהגיעו ל־10 דקות ומעלה"],
["يوم بلغت 10 دقائق فأكثر","day reaching 10+ minutes","jour avec 10 minutes ou plus","יום שהגיע ל־10 דקות ומעלה"],
["مذاكر الفجر","Dawn studier","Lève-tôt","לומד השחר"],
["جلسة بين 4 و6 صباحاً","A session between 4 and 6 a.m.","Une session entre 4 h et 6 h du matin","מפגש בין 4 ל־6 בבוקר"],
["متعدد المواد","Multi-subject","Multi-matières","רב־מקצועי"],
["ذاكرت 3 مواد مختلفة","You studied 3 different subjects","Tu as étudié 3 matières différentes","למדת 3 מקצועות שונים"],
["وصلت إلى المستوى","You reached level","Tu as atteint le niveau","הגעת לרמה"],
["المستوى","Level","Niveau","רמה"],
["مستوى","Level","Niveau","רמה"],
["داعٍ","Inviter","Parrain","מזמין"],
["دعوت صديقاً بنجاح","You invited a friend successfully","Tu as invité un ami avec succès","הזמנת חבר בהצלחה"],
["سفير","Ambassador","Ambassadeur","שגריר"],
["دعوت 5 أصدقاء","You invited 5 friends","Tu as invité 5 amis","הזמנת 5 חברים"],
["أول أسبوع لك","Your first week","Ta première semaine","השבוע הראשון שלך"],
["عن الأسبوع الماضي","for last week","pour la semaine dernière","על השבוע שעבר"],
["ابدأ ستريكك اليوم","Start your streak today","Commence ta série aujourd’hui","התחל את הרצף שלך היום"],
["ستريكك","your streak","ta série","הרצף שלך"],
["ستريك","Streak","Série","רצף"],
["أنجزت يومك. حافظت على السلسلة","Day done. You kept the streak","Journée accomplie. Tu as gardé ta série","סיימת את היום. שמרת על הרצף"],
["أخرى اليوم","more today","de plus aujourd’hui","נוספות היום"],
["لتحافظ على السلسلة","to keep the streak","pour garder ta série","כדי לשמור על הרצף"],
["لتبدأ السلسلة","to start the streak","pour commencer ta série","כדי להתחיל את הרצף"],
["اليوم الناجح","Successful day","Journée réussie","יום מוצלח"],
["أطول سلسلة لك:","Your longest streak:","Ta plus longue série :","הרצף הארוך ביותר שלך:"],
["نقطة للمستوى","points to the level","points pour le niveau","נקודות לרמה"],
["نقطة","point","point","נקודה"],
["كل دقيقة تركيز","every focus minute","chaque minute de concentration","כל דקת ריכוז"],
["باقي","left","restant","נותרו"],
["ملخص هذا الأسبوع","This week’s summary","Résumé de la semaine","סיכום השבוע"],
["أكثر مادة:","Top subject:","Matière principale :","המקצוע המוביל:"],
["دقائق تركيز","focus minutes","minutes de concentration","דקות ריכוז"],
["الإنجازات","Achievements","Succès","הישגים"],
["إنجازات","Achievements","Succès","הישגים"],
["إنجاز","Achievement","Succès","הישג"],
["التقدم","Progress","Progression","התקדמות"],
/* ---- الدوري (نظام فري فاير) ---- */
["الدوري الأسبوعي","Weekly league","Ligue hebdomadaire","הליגה השבועית"],
["ينتهي الأسبوع بعد","The week ends in","La semaine se termine dans","השבוע מסתיים בעוד"],
["ينتهي","Ends","Se termine","מסתיים"],
["انتهى","Ended","Terminé","הסתיים"],
["متنافسين","competitors","participants","מתחרים"],
["متنافساً","competitors","participants","מתחרים"],
["أول 5 يصعدون الأسبوع القادم","The top 5 move up next week","Les 5 premiers montent la semaine prochaine","5 הראשונים עולים בשבוע הבא"],
["آخر 5 ينزلون (إن كان العدد 10 فأكثر)","the last 5 move down (if there are 10 or more)","les 5 derniers descendent (s’ils sont 10 ou plus)","5 האחרונים יורדים (אם יש 10 או יותר)"],
["من ذاكر أقل من 10 دقائق في الأسبوع ينزل مستوى.","Anyone who studied under 10 minutes this week drops a tier.","Quiconque étudie moins de 10 minutes par semaine descend d’un niveau.","מי שלמד פחות מ־10 דקות בשבוע יורד דרגה."],
["الترتيب بدقائق التركيز الفعلية من المؤقت","Ranking by actual focus minutes from the timer","Classement selon les minutes de concentration réelles du minuteur","הדירוג לפי דקות הריכוז בפועל מהטיימר"],
["برونزي","Bronze","Bronze","ברונזה"],
["فضي","Silver","Argent","כסף"],
["ذهبي","Gold","Or","זהב"],
["بلاتينيوم","Platinum","Platine","פלטינום"],
["دايموند","Diamond","Diamant","יהלום"],
["هيرويك","Heroic","Héroïque","הרואי"],
["ماستر","Master","Maître","מאסטר"],
["ياقوتي","Ruby","Rubis","אודם"],
["ماسي","Diamond","Diamant","יהלום"],
["مكافأة الدوري","League reward","Récompense de ligue","פרס הליגה"],
["نقاط الدوري","League points","Points de ligue","נקודות ליגה"],
/* ---- الفرق والتحديات ---- */
["الفرق والتحديات","Teams & challenges","Équipes et défis","צוותים ואתגרים"],
["الفرق","Teams","Équipes","צוותים"],
["التحديات","Challenges","Défis","אתגרים"],
["فريقك","Your team","Ton équipe","הצוות שלך"],
["نسخ رابط الدعوة","Copy invite link","Copier le lien d’invitation","העתק קישור הזמנה"],
["رابط الدعوة","Invite link","Lien d’invitation","קישור הזמנה"],
["رمز الفريق:","Team code:","Code de l’équipe :","קוד הצוות:"],
["ساعة هذا الأسبوع","hours this week","heures cette semaine","שעות השבוע"],
["مغادرة الفريق؟","Leave the team?","Quitter l’équipe ?","לעזוב את הצוות?"],
["مغادرة الفريق","Leave team","Quitter l’équipe","עזוב צוות"],
["غادر","Leave","Quitter","עזוב"],
["اجمعوا ساعات المذاكرة معاً نحو هدف أسبوعي مشترك.","Pool your study hours toward a shared weekly goal.","Mettez vos heures d’étude en commun vers un objectif hebdomadaire partagé.","אספו את שעות הלימוד יחד לקראת יעד שבועי משותף."],
["إنشاء فريق","Create a team","Créer une équipe","צור צוות"],
["اسم الفريق","Team name","Nom de l’équipe","שם הצוות"],
["ساعات أسبوعياً","Hours per week","Heures par semaine","שעות בשבוע"],
["ساعة/أسبوع","h/week","h/semaine","ש׳/שבוע"],
["الانضمام برمز","Join with a code","Rejoindre avec un code","הצטרפות עם קוד"],
["الرمز","Code","Code","קוד"],
["تحدّي صديق","Challenge a friend","Défier un ami","אתגר חבר"],
["نسخ الدعوة","Copy invite","Copier l’invitation","העתק הזמנה"],
["تنافسوا في عدد دقائق التركيز خلال فترة محددة. أنشئ تحدياً وأرسل الرابط لصديقك.","Compete on focus minutes over a set period. Create a challenge and send the link to a friend.","Rivalisez sur les minutes de concentration pendant une période donnée. Crée un défi et envoie le lien à un ami.","התחרו בדקות ריכוז בפרק זמן מוגדר. צור אתגר ושלח את הקישור לחבר."],
["تحدٍّ جديد","New challenge","Nouveau défi","אתגר חדש"],
["اسم التحدي","Challenge name","Nom du défi","שם האתגר"],
["المدة","Duration","Durée","משך"],
["ذاكر معي على «تركيز» واربح عملات","Study with me on “Tarkeez” and win coins","Étudie avec moi sur « Tarkeez » et gagne des pièces","למד איתי ב«Tarkeez» והרוויח מטבעות"],
["تم نسخ الرابط","Link copied","Lien copié","הקישור הועתק"],
["انسخ الرابط:","Copy the link:","Copie le lien :","העתק את הקישור:"],
["تم إنشاء الفريق","Team created","Équipe créée","הצוות נוצר"],
["انضممت للفريق","You joined the team","Tu as rejoint l’équipe","הצטרפת לצוות"],
["تم إنشاء التحدي","Challenge created","Défi créé","האתגר נוצר"],
["انضممت للتحدي","You joined the challenge","Tu as rejoint le défi","הצטרפת לאתגר"],
["· الرمز","· Code","· Code","· קוד"],
/* ---- الملف الشخصي والإحالة ---- */
["هذا الحساب خاص","This account is private","Ce compte est privé","החשבון הזה פרטי"],
["تعذّر عرض هذا الملف (قد يكون خاصاً)","Couldn’t show this profile (it may be private)","Impossible d’afficher ce profil (il est peut-être privé)","לא ניתן להציג את הפרופיל (ייתכן שהוא פרטי)"],
["صورة الملف الشخصي: قص مربع","Profile photo: square crop","Photo de profil : recadrage carré","תמונת פרופיל: חיתוך ריבועי"],
["رابط الإحالة والعملات","Referral link & coins","Lien de parrainage et pièces","קישור הפניה ומטבעות"],
["رابط الإحالة","Referral link","Lien de parrainage","קישור הפניה"],
["العملات","Coins","Pièces","מטבעות"],
["ادعُ أصدقاءك واربح عملات","Invite your friends and win coins","Invite tes amis et gagne des pièces","הזמן חברים והרוויח מטבעות"],
["كل صديق يسجّل عبر رابطك: تربح","Every friend who signs up through your link: you earn","Chaque ami qui s’inscrit via ton lien : tu gagnes","כל חבר שנרשם דרך הקישור שלך: אתה מרוויח"],
["ويربح هو","and they earn","et il gagne","והוא מרוויח"],
["أصدقاء دعوتهم:","Friends you invited:","Amis que tu as invités :","חברים שהזמנת:"],
["رصيدك:","Your balance:","Ton solde :","היתרה שלך:"],
["حصلت على","You got","Tu as reçu","קיבלת"],
["عملة هدية","gift coins","pièces cadeau","מטבעות מתנה"],
["عملة","coins","pièces","מטבעות"],
/* ---- المتجر ---- */
["العناصر","Items","Objets","פריטים"],
["المكافآت","Rewards","Récompenses","פרסים"],
["الأصوات","Sounds","Sons","צלילים"],
["الكل","All","Tout","הכל"],
["المظهر","Appearance","Apparence","מראה"],
["الخلفيات","Backgrounds","Arrière-plans","רקעים"],
["الدراسة","Study","Étude","לימוד"],
["التنافس","Competition","Compétition","תחרות"],
["حقيبتي","My bag","Mon sac","התיק שלי"],
["الخلفية/العملة/وضع التركيز تتطبق مباشرة","Background/coin/focus mode apply instantly","Arrière-plan/pièce/mode concentration s’appliquent immédiatement","רקע/מטבע/מצב ריכוז מוחלים מיד"],
["معاينة الخلفية","Background preview","Aperçu de l’arrière-plan","תצוגה מקדימה של הרקע"],
["معاينة","Preview","Aperçu","תצוגה מקדימה"],
["إنهاء","End","Terminer","סיום"],
["مكافآت: درع الستريك","Rewards: streak shield","Récompenses : bouclier de série","פרסים: מגן רצף"],
["المكافأة اليومية","Daily reward","Récompense quotidienne","פרס יומי"],
["مكافأة اليوم","Today’s reward","Récompense du jour","הפרס של היום"],
["الدرع حمى ستريكك","The shield protected your streak","Le bouclier a protégé ta série","המגן הגן על הרצף שלך"],
["صفحة المتجر","Shop page","Page de la boutique","דף החנות"],
["مُجهّز","Equipped","Équipé","מצויד"],
["تجهيز","Equip","Équiper","צייד"],
["مملوك","Owned","Possédé","בבעלותך"],
["شراء","Buy","Acheter","קנה"],
["استخدام","Use","Utiliser","השתמש"],
["أضفت","You added","Tu as ajouté","הוספת"],
["مخفي","Hidden","Masqué","מוסתר"],
["اصرف عملاتك على مظهر وأدوات تميّزك","Spend your coins on looks and tools that make you stand out","Dépense tes pièces en apparence et outils qui te distinguent","הוצא את המטבעות שלך על מראה וכלים שיבדלו אותך"],
["سجّل الدخول للشراء","Log in to buy","Connecte-toi pour acheter","התחבר כדי לקנות"],
["كيف أربح عملات؟","How do I earn coins?","Comment gagner des pièces ?","איך מרוויחים מטבעות?"],
["كل ساعة تركيز","Every focus hour","Chaque heure de concentration","כל שעת ריכוז"],
["عند بلوغ 10 دقائق:","at 10 minutes:","à 10 minutes :","בהגעה ל־10 דקות:"],
["لكل يوم ستريك (حتى","per streak day (up to","par jour de série (jusqu’à","לכל יום ברצף (עד"],
["كل 7 أيام متتالية","every 7 days in a row","tous les 7 jours d’affilée","כל 7 ימים ברצף"],
["ساعات التركيز (1، 10،","Focus hours (1, 10,","Heures de concentration (1, 10,","שעות ריכוז (1, 10,"],
["وأيام الستريك","and streak days","et jours de série","וימי הרצף"],
["عند الصعود، و","for moving up, and","pour la montée, et","על עלייה, ו־"],
["للمركز الأول (في مجموعات من 5 فأكثر)","for first place (in groups of 5 or more)","pour la première place (dans les groupes de 5 ou plus)","על המקום הראשון (בקבוצות של 5 ומעלה)"],
["دعوة صديق","Invite a friend","Inviter un ami","הזמנת חבר"],
["لا شيء هنا بعد","Nothing here yet","Rien ici pour l’instant","אין כאן כלום עדיין"],
["تمت الإضافة","Added","Ajouté","נוסף"],
["مكافأتك هذا الأسبوع","Your reward this week","Ta récompense cette semaine","הפרס שלך השבוע"],
["تم الشراء وتفعيله فوراً","Purchased and activated instantly","Acheté et activé immédiatement","נרכש והופעל מיד"],
["تم الشراء","Purchased","Acheté","נרכש"],
["ربحت:","You won:","Tu as gagné :","זכית:"],
["ربحت","You won","Tu as gagné","זכית"],
["نادر جداً","Very rare","Très rare","נדיר מאוד"],
["إيقاف المؤقت","Stop timer","Arrêter le minuteur","עצור טיימר"],
["أصوات المؤقت","Timer sounds","Sons du minuteur","צלילי טיימר"],
["خروج من وضع التركيز","Exit focus mode","Quitter le mode concentration","יציאה ממצב ריכוז"],
["أخطاء الشبكة: نعيد المحاولة لاحقاً","Network errors: we’ll retry later","Erreurs réseau : nous réessaierons plus tard","שגיאות רשת: ננסה שוב מאוחר יותר"],
["بدون ملفات","without files","sans fichiers","ללא קבצים"],
/* ---- لوحة الإدارة ---- */
["لوحة الإدارة","Admin panel","Panneau d’administration","לוח ניהול"],
["مشرف","Admin","Admin","מנהל"],
["جدد اليوم","New today","Nouveaux aujourd’hui","חדשים היום"],
["نشطون اليوم","Active today","Actifs aujourd’hui","פעילים היום"],
["المستخدمون","Users","Utilisateurs","משתמשים"],
["ابحث باسم المستخدم أو الاسم أو الإيميل","Search by username, name or email","Recherche par nom d’utilisateur, nom ou e-mail","חפש לפי שם משתמש, שם או אימייל"],
["لا توجد شارات مخصصة بعد","No custom badges yet","Aucun badge personnalisé pour l’instant","אין תגים מותאמים עדיין"],
["اسم الشارة","Badge name","Nom du badge","שם התג"],
["الوصف (اختياري)","Description (optional)","Description (facultatif)","תיאור (אופציונלי)"],
["إنشاء الشارة","Create badge","Créer le badge","צור תג"],
["إعدادات المنصة","Platform settings","Paramètres de la plateforme","הגדרות פלטפורמה"],
["رسالة تظهر لكل المستخدمين (اتركها فارغة لإخفائها)","A message shown to all users (leave empty to hide)","Message affiché à tous les utilisateurs (laisse vide pour le masquer)","הודעה שמוצגת לכל המשתמשים (השאר ריק כדי להסתיר)"],
["رسالة","Message","Message","הודעה"],
["تفعيل نظام الإحالة","Enable referral system","Activer le parrainage","הפעל את מערכת ההפניות"],
["عملات الداعي","Inviter coins","Pièces du parrain","מטבעות המזמין"],
["عملات المدعو","Invitee coins","Pièces du filleul","מטבעות המוזמן"],
["حفظ الإعدادات","Save settings","Enregistrer les paramètres","שמור הגדרות"],
["حذف هذه الشارة من الجميع؟","Delete this badge for everyone?","Supprimer ce badge pour tout le monde ?","למחוק את התג הזה לכולם?"],
["اكتب الأيقونة والاسم","Enter the icon and name","Saisis l’icône et le nom","הזן את הסמל והשם"],
["جارٍ البحث","Searching","Recherche en cours","מחפש"],
["لا نتائج","No results","Aucun résultat","אין תוצאות"],
["رفع الحظر عن","Unban","Lever la suspension de","הסר חסימה מ־"],
["رفع الحظر","Unban","Lever la suspension","הסר חסימה"],
["الحظر","Ban","Suspension","חסימה"],
["حظر","Ban","Suspendre","חסום"],
["محظور","Banned","Suspendu","חסום"],
["تعديل عملات","Edit coins","Modifier les pièces","ערוך מטבעות"],
["الكمية (موجب للإضافة، سالب للخصم)","Amount (positive to add, negative to deduct)","Quantité (positive pour ajouter, négative pour retirer)","כמות (חיובי להוספה, שלילי לניכוי)"],
["تم التعديل","Updated","Modifié","עודכן"],
["نقاط الدوري لـ","League points for","Points de ligue pour","נקודות ליגה עבור"],
["دقائق مضافة لترتيبه هذا الأسبوع (0 للإلغاء)","Minutes added to their ranking this week (0 to cancel)","Minutes ajoutées à son classement cette semaine (0 to cancel)","דקות שנוספו לדירוגו השבוע (0 לביטול)"],
["المحظور لا تُسجَّل جلساته ولا يظهر في الدوري","A banned user’s sessions aren’t recorded and they don’t appear in the league","Les sessions d’un utilisateur suspendu ne sont pas enregistrées et il n’apparaît pas dans la ligue","הפעלות של משתמש חסום לא נרשמות והוא לא מופיע בליגה"],
["ينقله لدوري هذا الأسبوع فوراً","Moves them to this tier for this week immediately","Le déplace immédiatement dans ce niveau pour cette semaine","מעביר אותו מיד לדרגה זו לשבוע הזה"],
["تم النقل","Moved","Déplacé","הועבר"],
["اضغط الشارة لمنحها أو سحبها","Tap a badge to grant or revoke it","Appuie sur un badge pour l’accorder ou le retirer","לחץ על תג כדי להעניק או לשלול אותו"],
["ممنوحة","Granted","Accordé","הוענק"],
["مسحوبة","Revoked","Retiré","נשלל"],
["رجوع للتلقائي","Back to automatic","Revenir à l’automatique","חזרה לאוטומטי"],
["محادثة المجموعات","Group chat","Discussion de groupe","צ׳אט קבוצות"],
["الملاحظات الواردة","Incoming feedback","Remarques reçues","משוב נכנס"],
["ملاحظات المستخدمين","User feedback","Remarques des utilisateurs","משוב משתמשים"],
["تمت القراءة","Read","Lu","נקרא"],
["لا توجد ملاحظات بعد","No feedback yet","Aucune remarque pour l’instant","אין משוב עדיין"],
["إدارة المتجر","Shop management","Gestion de la boutique","ניהול החנות"],
["نشط","Active","Actif","פעיל"],
["توثيق الحساب","Verify account","Vérifier le compte","אמת חשבון"],
["إلغاء التوثيق","Unverify","Retirer la vérification","הסר אימות"],
["موثّق","Verified","Vérifié","מאומת"],
["تمت القراءة 👁","Seen 👁","Vu 👁","נקרא 👁"],
["رسالة جديدة من","New message from","Nouveau message de","הודעה חדשה מ־"],
/* ---- ملاحظات ---- */
["اقتراح","Suggestion","Suggestion","הצעה"],
["مشكلة","Problem","Problème","בעיה"],
["إعجاب","Love","Coup de cœur","אהבה"],
["أخرى","Other","Autre","אחר"],
["سجّل دخولك لإرسال ملاحظة","Log in to send feedback","Connecte-toi pour envoyer une remarque","התחבר כדי לשלוח משוב"],
["ملاحظاتك تهمّنا","Your feedback matters","Tes remarques comptent","המשוב שלך חשוב לנו"],
["اقتراح، مشكلة، سؤال، أو كلمة طيبة","A suggestion, a problem, a question, or a kind word","Une suggestion, un problème, une question ou un mot gentil","הצעה, בעיה, שאלה או מילה טובה"],
["تصل مباشرة إلى الإدارة","goes straight to the admins","arrive directement à l’administration","מגיע ישירות להנהלה"],
["النوع","Type","Type","סוג"],
["رسالتك","Your message","Ton message","ההודעה שלך"],
["اكتب هنا","Write here","Écris ici","כתוב כאן"],
["اكتب رسالة أطول قليلاً","Write a slightly longer message","Écris un message un peu plus long","כתוב הודעה ארוכה מעט יותר"],
["شكراً! وصلت ملاحظتك","Thanks! We got your feedback","Merci ! Ta remarque est bien arrivée","תודה! המשוב שלך התקבל"],
["أرسل ملاحظة","Send feedback","Envoyer une remarque","שלח משוב"],
/* ---- الذكاء الاصطناعي ---- */
["مساعدك الذكي","Your smart assistant","Ton assistant intelligent","העוזר החכם שלך"],
["أفكار سريعة (اختيارية):","Quick ideas (optional):","Idées rapides (facultatif) :","רעיונות מהירים (אופציונלי):"],
["اكتب سؤالك هنا (اختياري)…","Type your question here (optional)…","Écris ta question ici (facultatif)…","כתוב כאן את שאלתך (אופציונלי)…"],
["اختر مساعداً أولاً","Choose an assistant first","Choisis d’abord un assistant","בחר עוזר קודם"],
["فتح «","Opening “","Ouverture de « ","פותח את «"],
["المؤقت شغّال","The timer is running","Le minuteur est en marche","הטיימר פועל"],
["نعم، افتح","Yes, open","Oui, ouvrir","כן, פתח"],
["مساعد الموقع","Site assistant","Assistant du site","עוזר האתר"],
["مساعد تركيز","Tarkeez assistant","Assistant Tarkeez","עוזר Tarkeez"],
["اكتب سؤالك…","Type your question…","Écris ta question…","כתוב את שאלתך…"],
["سؤالك","Your question","Ta question","השאלה שלך"],
["الرسائل","Messages","Messages","הודעות"],
["الرسائل والأصدقاء","Messages & friends","Messages et amis","הודעות וחברים"],
["المحادثات","Chats","Discussions","שיחות"],
["الطلبات","Requests","Demandes","בקשות"],
["مجموعة جديدة","New group","Nouveau groupe","קבוצה חדשה"],
["ابحث عن صديق باسم المستخدم…","Find a friend by username…","Trouve un ami par nom d’utilisateur…","חפש חבר לפי שם משתמש…"],
["أضف صديقاً","Add a friend","Ajouter un ami","הוסף חבר"],
["إضافة صديق","Add friend","Ajouter","הוסף חבר"],
["أرسل طلباً","Send request","Envoyer une demande","שלח בקשה"],
["تم إرسال الطلب","Request sent","Demande envoyée","הבקשה נשלחה"],
["قبول","Accept","Accepter","אשר"],
["رفض","Decline","Refuser","דחה"],
["إلغاء الطلب","Cancel request","Annuler la demande","בטל בקשה"],
["حذف الصديق","Remove friend","Supprimer l’ami","הסר חבר"],
["مراسلة","Message","Écrire","שלח הודעה"],
["اكتب رسالة…","Write a message…","Écris un message…","כתוב הודעה…"],
["المحادثة","Chat","Discussion","שיחה"],
["اللغة","Language","Langue","שפה"],
["ملفي الشخصي","My profile","Mon profil","הפרופיל שלי"]
];
const maps={};
function build(lang){
  const idx={en:1,fr:2,he:3}[lang],m=new Map();
  ROWS.forEach(r=>{if(r[idx]!=null&&r[idx]!=='')m.set(r[0],r[idx])});
  const keys=[...m.keys()].sort((a,b)=>b.length-a.length);
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&');
  const re=new RegExp('(?<![\\u0621-\\u064A\\u0671-\\u06D3])(?:'+keys.map(esc).join('|')+')(?![\\u0621-\\u064A\\u0671-\\u06D3])','g');
  return maps[lang]={m,re,cache:new Map()};
}
let lang='ar';
const UNITS={en:['h','min','s'],fr:['h','min','s'],he:['ש׳','דק׳','שנ׳']};
function tr(s){
  if(lang==='ar'||!s||!/[\u0600-\u06FF]/.test(s))return s;
  const M=maps[lang]||build(lang),c=M.cache.get(s);if(c!==undefined)return c;
  const U=UNITS[lang];
  let out=s.replace(/(\d)(\s*)([سدث])(?![\u0621-\u064A])/g,(m,d,sp,u)=>d+sp+(u==='س'?U[0]:u==='د'?U[1]:U[2])).replace(M.re,x=>M.m.get(x));
  out=out.replace(/[\u0640\u064B-\u0652]/g,'').replace(/؟/g,'?').replace(/،/g,',').replace(/؛/g,';').replace(/«/g,'“').replace(/»/g,'”');
  if(M.cache.size>3000)M.cache.clear();
  M.cache.set(s,out);return out;
}
const ATTRS=['placeholder','title','aria-label','alt','value'];
function text(n){
  const pp=n.parentNode;if(pp&&pp.closest&&pp.closest('[data-notr]'))return;
  const cur=n.data;
  if(n.__t!==undefined&&cur===n.__t){var base=n.__o}else{base=cur;n.__o=cur;n.__t=undefined}
  if(lang==='ar'){if(n.__t!==undefined){n.data=n.__o;n.__t=undefined}return}
  if(!/[\u0600-\u06FF]/.test(base)){n.__t=undefined;return}
  const out=tr(base);if(out!==cur){n.__t=out;n.data=out}else n.__t=out;
}
function attrs(el){
  if(el.nodeType!==1)return;
  const tag=el.tagName;if(tag==='SCRIPT'||tag==='STYLE')return;
  ATTRS.forEach(a=>{
    if(!el.hasAttribute(a))return;
    if(a==='value'&&!(tag==='INPUT'&&/^(button|submit)$/i.test(el.type)))return;
    const o=el.__oa||(el.__oa={}),cur=el.getAttribute(a),rec=o[a];
    let base;if(rec&&rec.t===cur)base=rec.o;else base=cur;
    const out=lang==='ar'?base:tr(base);
    if(out!==cur)el.setAttribute(a,out);
    if(lang==='ar'&&!rec)return;
    o[a]={o:base,t:out};
  });
}
function walk(root){
  if(!root)return;
  if(root.nodeType===3){text(root);return}
  if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
  if(root.nodeType===1){const t=root.tagName;if(t==='SCRIPT'||t==='STYLE'||root.hasAttribute('data-notr'))return;attrs(root)}
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
  let n;while((n=tw.nextNode())){
    if(n.nodeType===3){const p=n.parentNode;if(p&&(p.tagName==='SCRIPT'||p.tagName==='STYLE'||(p.closest&&p.closest('[data-notr]'))))continue;text(n)}
    else{if(n.hasAttribute('data-notr'))continue;attrs(n)}
  }
}
let obs=null,busy=false;
function observe(){
  if(obs)return;
  obs=new MutationObserver(ms=>{
    if(busy)return;busy=true;
    try{ms.forEach(m=>{
      if(m.type==='characterData')text(m.target);
      else if(m.type==='attributes')attrs(m.target);
      else m.addedNodes.forEach(n=>walk(n));
    })}finally{busy=false}
  });
  obs.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
}
function apply(){
  const L=LANGS[lang];
  document.documentElement.lang=lang;document.documentElement.dir=L.dir;
  document.documentElement.dataset.lang=lang;
  busy=true;try{walk(document.documentElement)}finally{busy=false}
  const sel=document.getElementById('lng');if(sel&&sel.value!==lang)sel.value=lang;
  try{window.dispatchEvent(new CustomEvent('langchange',{detail:lang}))}catch(e){}
}
function set(l){
  if(!LANGS[l])l='ar';lang=l;
  try{localStorage.setItem('trkiz.lang',l)}catch(e){}
  apply();
}
let saved='ar';
try{saved=localStorage.getItem('trkiz.lang')||''}catch(e){}
if(!LANGS[saved]){
  const nl=(navigator.language||'ar').slice(0,2).toLowerCase();
  saved=LANGS[nl]?nl:'ar';
}
lang=saved;
window.I18N={get lang(){return lang},set:set,tr:tr,LANGS:LANGS,
  locale:()=>({ar:'ar',en:'en-US',fr:'fr-FR',he:'he-IL'}[lang]||'ar')};
window.tt=tr;
function init(){
  const sel=document.getElementById('lng');
  if(sel){
    sel.innerHTML=Object.keys(LANGS).map(k=>`<option value="${k}" lang="${k}">${LANGS[k].name}</option>`).join('');
    sel.value=lang;sel.onchange=()=>set(sel.value);
  }
  observe();apply();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
document.documentElement.lang=lang;document.documentElement.dir=LANGS[lang].dir;
})();