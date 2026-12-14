/* =========================================================
   SPACE TECH — إعدادات المتجر والمنتجات
   ---------------------------------------------------------
   هذا الملف الوحيد اللي تحتاجون تعدلون عليه حتى تضيفون
   منتج جديد أو تغيرون سعر أو رقم الواتساب.
   This is the only file you need to edit to add products.
   ========================================================= */

const SITE = {
    // رقم الواتساب بالصيغة الدولية بدون + أو أصفار بالبداية
    whatsapp: "9647750401150",
    instagram: "k.5gx",
    currency: { ar: "د.ع", en: "IQD" }
};

/* الأصناف — Categories
   id: اسم قصير بالإنكليزي (بدون فراغات) يُستخدم بالمنتجات */
const CATEGORIES = [
    { id: "3d",    ar: "طباعة ثلاثية الأبعاد", en: "3D Printing" },
    { id: "wood",  ar: "نقش على خشب",         en: "Laser on Wood" },
    { id: "metal", ar: "نقش على معدن",        en: "Laser on Metal" }
];

/* =========================================================
   المنتجات — Products
   ---------------------------------------------------------
   لإضافة منتج: انسخ منتج كامل من { إلى }, والصقه، وغيّر:
   - id: اسم فريد بالإنكليزي بدون فراغات
   - category: واحد من أصناف الفوق (3d / wood / metal)
   - name / description: بالعربي والإنكليزي
   - price: رقم بدون فواصل (مثل 5000) — أو null إذا السعر حسب الطلب
   - images: مسارات الصور داخل مجلد images — أو [] إذا ماكو صورة بعد
   - customizable: true إذا الزبون يكدر يكتب اسم/نص ينحفر
   - badge: "new" أو "best" أو null
   ========================================================= */

const PRODUCTS = [
    {
        id: "raven-skull-pendant",
        category: "3d",
        name: {
            ar: "قلادة جمجمة الغراب",
            en: "Raven Skull Pendant"
        },
        description: {
            ar: "قلادة مطبوعة بتقنية ثلاثية الأبعاد بتفاصيل دقيقة، مع حبل مجدول. قطعة مميزة لعشاق الستايل الغامق.",
            en: "A finely detailed 3D-printed pendant on a braided cord. A standout piece for dark-style lovers."
        },
        price: 5000,
        images: ["images/pendant.webp", "images/pendant2.webp"],
        customizable: false,
        badge: "best"
    },
    {
        id: "engraved-pen",
        category: "metal",
        name: {
            ar: "قلم معدني منقوش",
            en: "Engraved Metal Pen"
        },
        description: {
            ar: "قلم معدني أنيق ننقش عليه الاسم أو الشعار بالليزر. هدية مثالية للتخرج والعمل.",
            en: "An elegant metal pen laser-engraved with a name or logo. A perfect graduation or office gift."
        },
        price: null,
        images: [],
        customizable: true,
        badge: null
    },
    {
        id: "wood-gift-box",
        category: "wood",
        name: {
            ar: "صندوق هدايا خشبي",
            en: "Wooden Gift Box"
        },
        description: {
            ar: "صندوق خشبي منقوش بالليزر بالاسم أو التاريخ أو رسمة تختارها. للمناسبات والذكريات.",
            en: "A laser-engraved wooden box with a name, date or design of your choice. For occasions and keepsakes."
        },
        price: null,
        images: [],
        customizable: true,
        badge: null
    },
    {
        id: "name-keychain",
        category: "wood",
        name: {
            ar: "ميدالية بالاسم",
            en: "Name Keychain"
        },
        description: {
            ar: "ميدالية خشبية مقصوصة ومنقوشة بالليزر بالاسم اللي تريده.",
            en: "A wooden keychain laser-cut and engraved with any name you want."
        },
        price: null,
        images: [],
        customizable: true,
        badge: "new"
    }
];
