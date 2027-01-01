/* Family Card Pro — shared core (v4.9.535, core-v13)
 * Loaded once (versioned URL, browser cache) before sidepanel.js
 * in the panel iframe and before inject.js in the bhata page.
 * Single copy of the functions/tables/constants that used to be
 * duplicated in panel + injector. Offline data lives in data/*.json
 * (Cache Storage, no repeat download); table fallback values below
 * are exact copies of data/fc-tables-v1.json so the panel still
 * opens if the first data download has not happened yet. */
(function (G) {
'use strict';
const FC_CORE_VERSION = 'core-v13';
try { window.FC_CORE_VERSION = FC_CORE_VERSION; } catch (_) {}
// (v4.9.469) Separate 10-digit Family/Application ID only;
// never the 8-digit Draft ID copied as Family ID.
function fcRealFamilyApplicationId469(value, draftId) {
  const raw = String(value ?? '')
    .replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).trim();
  if (!/^\d{10}$/.test(raw)) return '';
  return raw === String(draftId || '').trim() ? '' : raw;
}

// ---- constants (single copy; fc-tables-v1.json can update) ----
const FC_BANK_DEFAULT = {"bank_id": 1, "branch_id": 7815, "district_id": 48};
const FC_CHAPRA_WARDS = {"7": 42765, "8": 42766, "9": 42767};
let FC_CHAPRA_POST_CODE = '7010';
let CASH_USAGE_CAP = 2500;
let CASH_USAGE_OTHER_ID = 274;
let INCOME_RANGE_PCT = 0.07;
let HEAD_DOMESTIC_INCOME = 55000;
const FC_URLS = {
  "pages": "https://atikhasan169.github.io/family-card-bookmarklet/",
  "gateway": "https://gateway.bhata.gov.bd",
  "api": "https://familycard-api.bhata.gov.bd",
  "geminiweb": "https://geminiweb.up.railway.app"
};
const FC_BD_LOC_VERSION = 2;
const FC_BD_LOC_COUNTS = {"ward":45223,"union":4635,"thana":591,"pouro":272,"district":64,"city":65,"division":8};
const FC_REF_VERSION = 2;
const FC_REF_COUNTS = {"programmes":16,"programmes_for_applications":3,"application_programmes":3,"divisions":8,"pmt_questions":24,"pmt_options":152,"lookups":243,"lookup_types":35,"mobile_operators":2,"banks":23,"mfs":13,"lookup_1":3,"lookup_2":3,"lookup_3":9,"lookup_4":9,"lookup_5":3,"lookup_8":19,"lookup_9":5,"lookup_11":12,"lookup_17":8,"lookup_18":4,"lookup_20":4,"lookup_21":7,"lookup_22":4,"lookup_23":10,"lookup_24":2,"lookup_25":6,"lookup_26":2,"lookup_27":2,"lookup_28":4,"lookup_29":10,"lookup_30":4,"lookup_31":4,"lookup_32":7,"lookup_33":1,"lookup_34":9,"lookup_37":4,"lookup_38":4,"lookup_39":12,"lookup_40":3,"lookup_41":23,"lookup_42":12,"lookup_43":4,"lookup_44":18,"lookup_45":3,"lookup_46":9};
const FC_BANK_BRANCH_VERSION = 2;
const FC_BANK_BRANCH_COUNTS = {"banks":23,"branches":6053,"branches_by_bank":{"1":852,"4":662,"5":1,"11":920,"13":939,"14":567,"15":191,"16":170,"17":84,"18":173,"20":99,"21":329,"22":63,"23":504,"26":1,"30":2,"31":2,"33":154,"37":65,"44":106,"64":109,"65":59,"66":1},"branches_by_district":{"1":1,"2":1,"3":1,"4":1,"5":1,"6":1,"7":1,"8":1,"9":39,"10":119,"11":59,"12":36,"13":70,"14":61,"15":26,"16":108,"17":106,"18":498,"19":211,"20":70,"21":87,"22":23,"23":75,"24":139,"25":36,"26":845,"27":82,"28":119,"29":58,"30":74,"31":89,"32":55,"33":58,"34":66,"35":118,"36":128,"37":91,"38":57,"39":46,"40":41,"41":37,"42":122,"43":79,"44":50,"45":115,"46":56,"47":133,"48":82,"49":40,"50":24,"51":40,"52":71,"53":129,"54":35,"55":71,"56":64,"57":48,"58":96,"59":98,"60":91,"61":87,"62":53,"63":36,"64":29,"65":39,"66":25,"67":68,"68":37,"69":78,"70":100,"71":75,"72":238,"null":9},"district_ids":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72],"null_district_branches":9};

// ---- tables (fallback exact; loader applies fc-tables-v1.json) ----
const RELATION_OPTIONS = [
  {
    "value": "Auto",
    "label": "Auto (Son / Daughter)",
    "id": null,
    "gender": null
  },
  {
    "value": "Son",
    "label": "Son (পুত্র)",
    "id": 160,
    "gender": "Male"
  },
  {
    "value": "Daughter",
    "label": "Daughter (কন্যা)",
    "id": 161,
    "gender": "Female"
  },
  {
    "value": "Husband",
    "label": "Husband (স্বামী)",
    "id": 159,
    "gender": "Male"
  },
  {
    "value": "Wife",
    "label": "Wife (স্ত্রী)",
    "id": 186,
    "gender": "Female"
  },
  {
    "value": "Father",
    "label": "Father (পিতা)",
    "id": 157,
    "gender": "Male"
  },
  {
    "value": "Mother",
    "label": "Mother (মাতা)",
    "id": 158,
    "gender": "Female"
  },
  {
    "value": "Grandfather",
    "label": "Grandfather (দাদা)",
    "id": 173,
    "gender": "Male"
  },
  {
    "value": "Grandmother",
    "label": "Grandmother (দাদী)",
    "id": 174,
    "gender": "Female"
  },
  {
    "value": "Brother",
    "label": "Brother (ভাই)",
    "id": 175,
    "gender": "Male"
  },
  {
    "value": "Sister",
    "label": "Sister (বোন)",
    "id": 176,
    "gender": "Female"
  },
  {
    "value": "Father-in-law",
    "label": "Father-in-law (শ্বশুর)",
    "id": 177,
    "gender": "Male"
  },
  {
    "value": "Mother-in-law",
    "label": "Mother-in-law (শ্বাশুড়ি)",
    "id": 178,
    "gender": "Female"
  },
  {
    "value": "Brother-in-law",
    "label": "Brother-in-law (দেবর)",
    "id": 179,
    "gender": "Male"
  },
  {
    "value": "Sister-in-law",
    "label": "Sister-in-law (ননদ)",
    "id": 180,
    "gender": "Female"
  },
  {
    "value": "Son-in-law",
    "label": "Son-in-law (জামাতা)",
    "id": 187,
    "gender": "Male"
  },
  {
    "value": "Daughter-in-law",
    "label": "Daughter-in-law (ছেলের বউ)",
    "id": 182,
    "gender": "Female"
  },
  {
    "value": "Grandson",
    "label": "Grandson (নাতি)",
    "id": 183,
    "gender": "Male"
  },
  {
    "value": "Granddaughter",
    "label": "Granddaughter (নাতিন)",
    "id": 184,
    "gender": "Female"
  },
  {
    "value": "Paid Domestic Worker",
    "label": "Paid Domestic Worker (বেতনভুক্ত গৃহকর্মী)",
    "id": 262,
    "gender": null
  },
  {
    "value": "Other Relative",
    "label": "Other Relative (অন্যান্য আত্মীয়)",
    "id": 263,
    "gender": null
  },
  {
    "value": "Non-Relative",
    "label": "Non-Relative (অনাত্মীয়)",
    "id": 264,
    "gender": null
  },
  {
    "value": "Brother/Sister-in-law",
    "label": "Brother/Sister-in-law (শ্যালক/শ্যালিকা)",
    "id": 265,
    "gender": null
  }
];
const DOC_TYPE_OPTIONS = [
  {
    "value": "NID",
    "label": "NID (National ID)"
  },
  {
    "value": "BRN",
    "label": "BRN (Birth Certificate)"
  }
];
const GENDER_OPTIONS = [
  {
    "value": "Male",
    "label": "Male (পুরুষ)",
    "id": 1
  },
  {
    "value": "Female",
    "label": "Female (নারী)",
    "id": 2
  },
  {
    "value": "Other",
    "label": "Other (হিজড়া)",
    "id": 3
  }
];
const RELIGION_OPTIONS = [
  {
    "value": "Islam",
    "label": "ইসলাম (Islam)",
    "id": 96
  },
  {
    "value": "Hinduism",
    "label": "হিন্দু (Hinduism)",
    "id": 97
  },
  {
    "value": "Buddhism",
    "label": "বৌদ্ধ (Buddhism)",
    "id": 98
  },
  {
    "value": "Christianity",
    "label": "খ্রিস্টান (Christianity)",
    "id": 99
  },
  {
    "value": "Other",
    "label": "অন্যান্য (Other)",
    "id": 100
  }
];
const AREA_TYPE_OPTIONS = [
  {
    "value": 1,
    "label": "পল্লী / ইউনিয়ন (Polli / Union)"
  },
  {
    "value": 2,
    "label": "পৌরসভা (Pourashava)"
  },
  {
    "value": 3,
    "label": "সিটি কর্পোরেশন (City Corporation)"
  }
];
const ETHNIC_OPTIONS = [
  {
    "value": 0,
    "label": "না (No)"
  },
  {
    "value": 1,
    "label": "হ্যাঁ (Yes)"
  }
];
const PROFESSION_OPTIONS = [
  {
    "id": 109,
    "label": "শ্রমজীবী / Laborer"
  },
  {
    "id": 181,
    "label": "গৃহীনি / House Wife"
  },
  {
    "id": 150,
    "label": "দিনমজুর / Day Laborer"
  },
  {
    "id": 151,
    "label": "কৃষিকাজ / Farmer"
  },
  {
    "id": 149,
    "label": "ব্যবসা / Business"
  },
  {
    "id": 107,
    "label": "চাকুরি / Service"
  },
  {
    "id": 106,
    "label": "শিক্ষার্থী / Student"
  },
  {
    "id": 108,
    "label": "কর্মহীন / Unemployed"
  },
  {
    "id": 110,
    "label": "অন্যান্য / Others"
  }
];
const LIVELIHOOD_OPTIONS = [
  {
    "id": 210,
    "label": "কৃষিকাজ (শস্য/মৎস্য/প্রাণি/বন) / Agriculture"
  },
  {
    "id": 211,
    "label": "ব্যবসা / Business"
  },
  {
    "id": 212,
    "label": "বেসরকারি চাকরি / Private Job"
  },
  {
    "id": 213,
    "label": "সরকারি চাকরি / Govt Job"
  },
  {
    "id": 214,
    "label": "কৃষি/অকৃষি দিনমজুর / Agricultural/Non-Agricultural Day Laborer"
  },
  {
    "id": 215,
    "label": "গার্মেন্টস কর্মী / Garment Worker"
  },
  {
    "id": 216,
    "label": "রিকশা/ভ্যানচালক / Rickshaw/Van Driver"
  },
  {
    "id": 217,
    "label": "পরিবহন শ্রমিক / Transport Worker"
  },
  {
    "id": 218,
    "label": "হোটেল/রেস্টুরেন্ট কর্মী / Hotel/Restaurant Worker"
  },
  {
    "id": 219,
    "label": "গৃহকর্মী / Domestic Worker"
  },
  {
    "id": 220,
    "label": "ছাত্র/ছাত্রী / Student"
  },
  {
    "id": 221,
    "label": "শিক্ষানবিশ / Apprentice"
  },
  {
    "id": 222,
    "label": "বেকার / Unemployed"
  },
  {
    "id": 223,
    "label": "অবসরপ্রাপ্ত/পেনশনভোগী / Retired/Pensioner"
  },
  {
    "id": 224,
    "label": "বয়স্ক/অক্ষম/অসুস্থ / Elderly/Disabled/Sick"
  },
  {
    "id": 225,
    "label": "গৃহিণী / Homemaker"
  },
  {
    "id": 275,
    "label": "প্রযোজ্য নয়(শিশুদের ক্ষেত্রে) / Not Applicable (child)"
  },
  {
    "id": 226,
    "label": "অন্যান্য / Others"
  }
];
const ABROAD_COUNTRY_OPTIONS = [
  {
    "value": "saudi",
    "label": "সৌদি আরব / Saudi Arabia",
    "income": 420000
  },
  {
    "value": "uae",
    "label": "সংযুক্ত আরব আমিরাত / UAE",
    "income": 420000
  },
  {
    "value": "qatar",
    "label": "কাতার / Qatar",
    "income": 360000
  },
  {
    "value": "kuwait",
    "label": "কুয়েত / Kuwait",
    "income": 480000
  },
  {
    "value": "oman",
    "label": "ওমান / Oman",
    "income": 360000
  },
  {
    "value": "malaysia",
    "label": "মালয়েশিয়া / Malaysia",
    "income": 480000
  },
  {
    "value": "singapore",
    "label": "সিঙ্গাপুর / Singapore",
    "income": 600000
  },
  {
    "value": "south_korea",
    "label": "দক্ষিণ কোরিয়া / South Korea",
    "income": 2160000
  },
  {
    "value": "japan",
    "label": "জাপান / Japan",
    "income": 1800000
  },
  {
    "value": "italy_europe",
    "label": "ইতালি / ইউরোপ / Italy/Europe",
    "income": 1440000
  },
  {
    "value": "china",
    "label": "চীন / China",
    "income": 600000
  },
  {
    "value": "other",
    "label": "অন্য দেশ / Other country",
    "income": 360000
  }
];
const MARITAL_OPTIONS = [
  {
    "id": 101,
    "label": "বিবাহিত / Married"
  },
  {
    "id": 102,
    "label": "অবিবাহিত / Unmarried"
  },
  {
    "id": 103,
    "label": "বিধবা / Widow"
  },
  {
    "id": 104,
    "label": "স্বামী নিগৃহীতা / Separated"
  },
  {
    "id": 244,
    "label": "তালাকপ্রাপ্ত / Divorced"
  },
  {
    "id": 245,
    "label": "দাম্পত্য বিচ্ছিন্ন / Maritally Separated"
  },
  {
    "id": 276,
    "label": "বিপত্নীক / Widower"
  }
];
const HOME_COMBOS = [
  {
    "floor": 539,
    "wall": 340,
    "roof": 396,
    "label": "মেঝে মাটি + দেয়াল মাটি + ছাদ টিন"
  },
  {
    "floor": 539,
    "wall": 338,
    "roof": 396,
    "label": "মেঝে মাটি + দেয়াল টিন + ছাদ টিন"
  },
  {
    "floor": 539,
    "wall": 341,
    "roof": 396,
    "label": "মেঝে মাটি + দেয়াল সিমেন্ট + ছাদ টিন"
  },
  {
    "floor": 537,
    "wall": 338,
    "roof": 396,
    "label": "মেঝে ঢালাই + দেয়াল টিন + ছাদ টিন"
  },
  {
    "floor": 537,
    "wall": 341,
    "roof": 396,
    "label": "মেঝে ঢালাই + দেয়াল সিমেন্ট + ছাদ টিন"
  },
  {
    "floor": 537,
    "wall": 341,
    "roof": 398,
    "label": "মেঝে ঢালাই + দেয়াল সিমেন্ট + ছাদ সিমেন্ট"
  },
  {
    "floor": 538,
    "wall": 341,
    "roof": 398,
    "label": "মেঝে টাইলস + দেয়াল সিমেন্ট + ছাদ সিমেন্ট"
  }
];
const WALL_ROOF_COMBOS = [
  {
    "wall": 340,
    "roof": 396,
    "label": "মাটির দেয়াল + টিন ছাদ"
  },
  {
    "wall": 338,
    "roof": 396,
    "label": "টিন/কাঠের দেয়াল + টিন ছাদ"
  },
  {
    "wall": 341,
    "roof": 396,
    "label": "ইট/সিমেন্ট দেয়াল + টিন ছাদ"
  },
  {
    "wall": 341,
    "roof": 398,
    "label": "ইট/সিমেন্ট দেয়াল + ইট/সিমেন্ট ছাদ"
  }
];
const PMT_KITCHEN_OPTIONS = [
  {
    "id": 297,
    "label": "হ্যা"
  },
  {
    "id": 298,
    "label": "না"
  }
];
const PMT_DINING_OPTIONS = [
  {
    "id": 291,
    "label": "হ্যা"
  },
  {
    "id": 292,
    "label": "না"
  }
];
const PMT_LAND_OPTIONS = [
  {
    "id": 405,
    "label": "০.৫০ একর বা তার কম"
  },
  {
    "id": 406,
    "label": "০.৫১-১.৫ একর পর্যন্ত"
  },
  {
    "id": 407,
    "label": "১.৫ একর বা তার বেশি"
  },
  {
    "id": 408,
    "label": "কোন জমি নেই"
  }
];
const PMT_OWNERSHIP_OPTIONS = [
  {
    "id": 572,
    "label": "নিজস্ব"
  },
  {
    "id": 573,
    "label": "ভাড়া (একক)"
  },
  {
    "id": 574,
    "label": "ভাড়া (সাবলেট)"
  },
  {
    "id": 575,
    "label": "বিনা ভাড়া"
  },
  {
    "id": 605,
    "label": "সরকারী খাস জমি/ আশ্রয়ন"
  }
];
const PMT_WATER_OPTIONS = [
  {
    "id": 399,
    "label": "টিউবওয়েল"
  },
  {
    "id": 400,
    "label": "সাপ্লাই"
  },
  {
    "id": 401,
    "label": "ঝরনা/ছড়া/ঝিরি"
  },
  {
    "id": 543,
    "label": "বোতলজাত পানি"
  },
  {
    "id": 544,
    "label": "কূপ/কুয়া"
  },
  {
    "id": 545,
    "label": "পুকুর/নদী/খাল/লেক"
  },
  {
    "id": 546,
    "label": "বৃষ্টির পানি"
  },
  {
    "id": 547,
    "label": "ওয়াটার এটিএম বুথ (ড্রিংকওয়েল)"
  }
];
const PMT_LATRINE_OPTIONS = [
  {
    "id": 386,
    "label": "স্যানিটারি/ উন্নত ল্যাট্রিন"
  },
  {
    "id": 387,
    "label": "পিট/গর্ত"
  },
  {
    "id": 388,
    "label": "কাঁচা/ঝুলন্ত"
  }
];
const PMT_ELECTRICITY_OPTIONS = [
  {
    "id": 568,
    "label": "জাতীয় গ্রিড"
  },
  {
    "id": 569,
    "label": "সৌরবিদ্যুৎ(সোলার)"
  },
  {
    "id": 570,
    "label": "বিদ্যুৎ সুবিধা নেই"
  }
];
const PMT_FUEL_OPTIONS = [
  {
    "id": 549,
    "label": "খড়/পাতা/তুষ/ভূষি"
  },
  {
    "id": 550,
    "label": "কাঠ/খড়ি/লাকড়ি"
  },
  {
    "id": 551,
    "label": "কয়লা/চারকোল/শুকনো গোবর"
  },
  {
    "id": 552,
    "label": "কেরোসিন/প্যারাফিন"
  },
  {
    "id": 553,
    "label": "পেট্রোল/ডিজেল"
  },
  {
    "id": 554,
    "label": "বিদ্যুৎ"
  },
  {
    "id": 555,
    "label": "সাপ্লাই গ্যাস"
  },
  {
    "id": 556,
    "label": "এলপিজি গ্যাস"
  },
  {
    "id": 557,
    "label": "বায়োগ্যাস"
  },
  {
    "id": 558,
    "label": "অন্যান্য"
  }
];
const PMT_OCCUPATION_OPTIONS = [
  {
    "id": 402,
    "label": "কৃষি খাতে শ্রম"
  },
  {
    "id": 403,
    "label": "অকৃষি খাতে শ্রম"
  },
  {
    "id": 404,
    "label": "শ্রমিক/দিনমজুর নেই"
  }
];
const PMT_LPG_OPTIONS = [
  {
    "id": 590,
    "label": "০ কেজি"
  },
  {
    "id": 580,
    "label": "০৫ কেজি"
  },
  {
    "id": 581,
    "label": "১০ কেজি"
  },
  {
    "id": 582,
    "label": "১২ কেজি"
  },
  {
    "id": 583,
    "label": "১৫ কেজি"
  },
  {
    "id": 584,
    "label": "২০ কেজি"
  },
  {
    "id": 585,
    "label": "২৫ কেজি"
  },
  {
    "id": 586,
    "label": "৩০ কেজি"
  },
  {
    "id": 587,
    "label": "৩৫ কেজি"
  },
  {
    "id": 588,
    "label": "৪০ কেজি"
  },
  {
    "id": 589,
    "label": "৫০ কেজি"
  }
];
const PMT_DIESEL_OPTIONS = [
  {
    "id": 596,
    "label": "০ কেজি"
  },
  {
    "id": 597,
    "label": "১-৫ কেজি"
  },
  {
    "id": 598,
    "label": "৬-১০ কেজি"
  },
  {
    "id": 599,
    "label": "১১-১৫ কেজি"
  },
  {
    "id": 600,
    "label": "১৬-২০ কেজি"
  },
  {
    "id": 601,
    "label": "২১-২৫ কেজি"
  },
  {
    "id": 602,
    "label": "২৬-৩০ কেজি"
  }
];
const PMT_REMITTANCE_OPTIONS = [
  {
    "id": 275,
    "label": "হ্যা"
  },
  {
    "id": 276,
    "label": "না"
  }
];
const PMT_ABROAD_COUNT_OPTIONS = [
  {
    "id": 0,
    "label": "০"
  },
  {
    "id": 1,
    "label": "১"
  },
  {
    "id": 2,
    "label": "২"
  },
  {
    "id": 3,
    "label": "৩"
  },
  {
    "id": 4,
    "label": "৪"
  },
  {
    "id": 5,
    "label": "৫"
  },
  {
    "id": 6,
    "label": "৬"
  }
];
const PMT_FLOOR_OPTIONS = [
  {
    "id": 537,
    "label": "ঢালাই (সিমেন্ট/কংক্রিট/ইট /পোড়ামাটি)"
  },
  {
    "id": 538,
    "label": "টাইলস/মোজাইক"
  },
  {
    "id": 539,
    "label": "মাটি"
  },
  {
    "id": 540,
    "label": "কাঠ"
  },
  {
    "id": 541,
    "label": "বাঁশ/চাটাই/তালগাছ/সুপারি গাছের গুড়ি"
  }
];
const PMT_WALL_OPTIONS = [
  {
    "id": 338,
    "label": "টিন/কাঠের"
  },
  {
    "id": 339,
    "label": "খড়/বাঁশ"
  },
  {
    "id": 340,
    "label": "মাটির"
  },
  {
    "id": 341,
    "label": "ইট/সিমেন্ট"
  },
  {
    "id": 603,
    "label": "মিশ্র ইট/টিন/বাঁশ/কাঠ/মাটি"
  }
];
const PMT_ROOF_OPTIONS = [
  {
    "id": 396,
    "label": "টিন/কাঠ"
  },
  {
    "id": 397,
    "label": "বাঁশ/খড়"
  },
  {
    "id": 398,
    "label": "ইট/সিমেন্ট"
  },
  {
    "id": 542,
    "label": "ট্যালী"
  }
];
const PMT_ASSET_OPTIONS = [
  {
    "id": 422,
    "label": "কম্পিউটার/ল্যাপটপ"
  },
  {
    "id": 424,
    "label": "গাড়ী"
  },
  {
    "id": 425,
    "label": "মোটর সাইকেল"
  },
  {
    "id": 430,
    "label": "টেলিভিশন"
  },
  {
    "id": 435,
    "label": "মোবাইল ফোন"
  },
  {
    "id": 436,
    "label": "ক্যামেরা"
  },
  {
    "id": 429,
    "label": "রেফ্রিজারেটর/ওভেন/ওয়াশিং মেশিন"
  },
  {
    "id": 529,
    "label": "কার্পেট"
  },
  {
    "id": 437,
    "label": "কৃষি সেচের পাওয়ার পাম্প"
  },
  {
    "id": 560,
    "label": "সোলার প্যানেল"
  },
  {
    "id": 559,
    "label": "বৈদ্যুতিক পাখা"
  },
  {
    "id": 562,
    "label": "সোফা সেট"
  },
  {
    "id": 563,
    "label": "খাট"
  },
  {
    "id": 564,
    "label": "ডাইনিং টেবিল"
  },
  {
    "id": 565,
    "label": "আলমারি/ওয়ারড্রব /শোকেস/ ড্রেসিং টেবিল"
  },
  {
    "id": 561,
    "label": "পাওয়ার টিলার"
  },
  {
    "id": 591,
    "label": "টিউবওয়েল"
  },
  {
    "id": 566,
    "label": "নৌকা"
  },
  {
    "id": 592,
    "label": "সাইকেল/রিকশা"
  },
  {
    "id": 593,
    "label": "হিটার/ইনডাকশন চুলা"
  },
  {
    "id": 594,
    "label": "ভিসিআর/ভিসিপি/ডিশ সংযোগ"
  }
];
const PMT_ROOMS_OPTIONS = [
  {
    "id": 501,
    "label": "১"
  },
  {
    "id": 502,
    "label": "২"
  },
  {
    "id": 503,
    "label": "৩"
  },
  {
    "id": 504,
    "label": "৪"
  },
  {
    "id": 505,
    "label": "৫"
  },
  {
    "id": 506,
    "label": "৬"
  },
  {
    "id": 507,
    "label": "৭"
  },
  {
    "id": 508,
    "label": "৮"
  },
  {
    "id": 509,
    "label": "৯"
  },
  {
    "id": 510,
    "label": "১০"
  },
  {
    "id": 511,
    "label": "১১"
  },
  {
    "id": 512,
    "label": "১২"
  },
  {
    "id": 513,
    "label": "১৩"
  },
  {
    "id": 514,
    "label": "১৪"
  },
  {
    "id": 515,
    "label": "১৫"
  },
  {
    "id": 516,
    "label": "১৬"
  },
  {
    "id": 517,
    "label": "১৭"
  },
  {
    "id": 518,
    "label": "১৮"
  },
  {
    "id": 519,
    "label": "১৯"
  },
  {
    "id": 520,
    "label": "২০"
  }
];
const PMT_ASSET_DEFAULT_IDS = [
  559,
  563,
  435,
  591
];
const PMT_PICK_DEFAULTS = {
  "kitchen": 297,
  "dining": 292,
  "land": 405,
  "diesel": 596,
  "lpg": 590,
  "ownership": 572,
  "remittance": 276,
  "water": 399,
  "latrine": 386,
  "electricity": 568,
  "fuel": 550
};
const PMT_SCORE_BY_OPTION = {
  "1": {
    "443": -20,
    "444": -40,
    "445": -40,
    "446": -50,
    "521": -60,
    "522": -60,
    "523": -60,
    "524": -60,
    "525": -60
  },
  "7": {
    "330": -7,
    "331": -14,
    "332": -16,
    "333": -21,
    "526": -21,
    "527": -21,
    "528": -21
  },
  "12": {
    "440": 4
  },
  "14": {
    "383": 5,
    "384": 14
  },
  "18": {
    "411": 18
  },
  "22": {
    "402": -9,
    "403": -4
  },
  "25": {
    "405": 5,
    "406": 10,
    "407": 17
  },
  "29": {
    "275": 9
  },
  "33": {
    "291": 6
  },
  "36": {
    "297": -5
  },
  "41": {
    "386": 7
  },
  "47": {
    "422": 21,
    "424": 9,
    "425": 11,
    "429": 14,
    "430": 7,
    "435": 14,
    "436": 21,
    "437": 8,
    "529": 30
  },
  "393": {
    "398": 15
  },
  "530": {
    "531": 12,
    "532": 12,
    "533": 12,
    "535": 12
  }
};
const PMT_COUNT_OPTION = {
  "1": {
    "1": 442,
    "2": 443,
    "3": 444,
    "4": 445,
    "5": 446,
    "6": 521,
    "7": 522,
    "8": 523,
    "9": 524,
    "10": 525
  },
  "7": {
    "0": 329,
    "1": 330,
    "2": 331,
    "3": 332,
    "4": 333,
    "5": 526,
    "6": 527,
    "7": 528
  }
};
const PMT_FIELD_QID = {
  "pmt_ownership": 571,
  "pmt_floor": 536,
  "pmt_wall": 30,
  "pmt_roof": 393,
  "pmt_kitchen": 36,
  "pmt_dining": 33,
  "pmt_water": 40,
  "pmt_latrine": 41,
  "pmt_electricity": 567,
  "pmt_fuel": 548,
  "pmt_lpg": 579,
  "pmt_land": 25,
  "pmt_occupation": 22,
  "pmt_diesel": 595,
  "pmt_remittance": 29,
  "pmt_assets": 47
};
const PMT_EDU_SCORE = {
  "88": [
    0,
    0
  ],
  "89": [
    5,
    0
  ],
  "90": [
    5,
    0
  ],
  "91": [
    5,
    0
  ],
  "92": [
    14,
    18
  ],
  "93": [
    14,
    18
  ],
  "94": [
    0,
    0
  ],
  "188": [
    0,
    0
  ],
  "189": [
    0,
    0
  ],
  "190": [
    0,
    0
  ],
  "191": [
    0,
    0
  ],
  "192": [
    5,
    0
  ],
  "193": [
    5,
    0
  ],
  "194": [
    14,
    18
  ],
  "195": [
    14,
    18
  ],
  "196": [
    14,
    18
  ],
  "197": [
    14,
    18
  ],
  "198": [
    14,
    18
  ],
  "199": [
    0,
    0
  ]
};
const PMT_OCCUPATION_AGRICULTURE_IDS = [
  151,
  210
];
const PMT_OCCUPATION_LABOUR_IDS = [
  109,
  150,
  214,
  215,
  216,
  217,
  218,
  219,
  221
];
const PMT_CALC_LABELS = {
  "1": "household size",
  "7": "children count",
  "12": "head age",
  "14": "head education",
  "18": "spouse education",
  "22": "occupation (agriculture/labour)",
  "25": "land amount",
  "29": "remittance/abroad",
  "30": "wall material",
  "33": "separate dining",
  "36": "separate kitchen",
  "40": "drinking water",
  "41": "latrine type",
  "47": "durable assets",
  "393": "roof material",
  "500": "rooms",
  "530": "household location/area",
  "536": "floor material",
  "548": "cooking fuel",
  "567": "electricity source",
  "571": "land/house ownership",
  "576": "ethnic minority",
  "579": "LPG amount",
  "595": "diesel amount"
};
const PMT_CALC_REQUIRED = [
  576,
  530,
  571,
  1,
  7,
  12,
  14,
  18,
  500,
  36,
  33,
  536,
  393,
  30,
  40,
  548,
  579,
  41,
  567,
  25,
  29,
  22,
  595,
  47
];
const GOV_CARD_OPTIONS = [
  {
    "id": 162,
    "label": "সমাজসেবা ভাতা কার্ড  (বয়স্ক, বিধবা, প্রতিবন্ধী, গর্ভবতী, ইত্যাদি যে কোন প্রকার) / Social Welfare Allowance Card"
  },
  {
    "id": 163,
    "label": "ভিজিএফ/ভিজিডি / VGF / VGD"
  },
  {
    "id": 164,
    "label": "রেশন কার্ড (যে কোন প্রকার) / Ration Card"
  },
  {
    "id": 165,
    "label": "সার প্রদান কার্ড / Fertilizer Card"
  },
  {
    "id": 166,
    "label": "টিসিবি কার্ড / TCB Card"
  },
  {
    "id": 167,
    "label": "মুক্তিযোদ্ধা কার্ড (ভাতা) / Muktijoddha Card"
  },
  {
    "id": 168,
    "label": "উপবৃত্তি কার্ড (শিক্ষা) / Scholarship Card"
  },
  {
    "id": 169,
    "label": "প্রবাসী কল্যান কার্ড / Migrant Workers Welfare Card"
  },
  {
    "id": 170,
    "label": "পেনশন কার্ড / Pension Card"
  },
  {
    "id": 171,
    "label": "কৃষি কার্ড / Agriculture Card"
  },
  {
    "id": 172,
    "label": "মৎস্যজীবী কার্ড / Fishermen Card"
  }
];
// (v4.9.524) Govt Card selected-state readers, shared by panel
// and injector. Selected IDs only: option availability, SSNP/DSS
// Yes, programme text and previous-family state never add a card.
// Empty/null facilities_ids never shadows a populated alias.
const FC_GOV_CARD_IDS524 = [162,163,164,165,166,167,168,169,170,171,172];
function fcGovCardDigits524(value) {
  return String(value ?? '')
    .replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
}
function fcGovCardBool524(value) {
  if (value === true) return 1;
  if (value === false) return 0;
  if (value === undefined || value === null) return null;
  const t = fcGovCardDigits524(value).trim().toLowerCase();
  if (t === '1' || t === 'true') return 1;
  if (t === '0' || t === 'false') return 0;
  return null;
}
function fcGovCardSelected524(person) {
  const ids = [], invalid = [];
  let present = false, noCard = false;
  const labelId = (raw) => {
    const key = String(raw || '').normalize('NFC').trim()
      .toLowerCase().replace(/\s+/g, ' ');
    if (!key) return 0;
    for (const opt of GOV_CARD_OPTIONS) {
      const labels = [opt.label,
        ...String(opt.label).split('/').map((x) => x.trim())];
      if (labels.some((label) => String(label).normalize('NFC')
          .trim().toLowerCase().replace(/\s+/g, ' ') === key)) {
        return Number(opt.id);
      }
    }
    return 0;
  };
  const push = (value) => {
    if (value === undefined || value === null || value === '') return;
    if (Array.isArray(value)) { value.forEach(push); return; }
    if (typeof value === 'object') {
      const inner = value.id ?? value.value ?? value.facility_id
        ?? value.card_id ?? value.lookup_id ?? value.gov_facility_id
        ?? value.name_en ?? value.name_bn ?? value.name ?? value.label;
      if (inner !== undefined && inner !== null && inner !== '') {
        push(inner); return;
      }
      for (const k of Object.keys(value)) {
        if (/^[0-9০-৯]+$/.test(k) && value[k]) {
          push(fcGovCardDigits524(k));
        }
      }
      return;
    }
    if (typeof value === 'string') {
      const t = fcGovCardDigits524(value).trim();
      if (!t) return;
      if (t.startsWith('[') || t.startsWith('{')) {
        try {
          const parsed = JSON.parse(t);
          if (Array.isArray(parsed)
              || (parsed && typeof parsed === 'object')) {
            push(parsed); return;
          }
        } catch (_) {}
      }
      if (/^\d+(?:\s*,\s*\d+)+$/.test(t)) {
        t.split(',').forEach(push); return;
      }
      if (!/^\d+$/.test(t)) {
        const byLabel = labelId(value);
        if (byLabel && !ids.includes(byLabel)) ids.push(byLabel);
        return;
      }
      value = t;
    }
    const n = Number(fcGovCardDigits524(value));
    if (!Number.isFinite(n) || n <= 0) return;
    if (n === 185) { noCard = true; return; }
    if (FC_GOV_CARD_IDS524.includes(n)) {
      if (!ids.includes(n)) ids.push(n);
    } else if (!invalid.includes(n)) invalid.push(n);
  };
  const carriers = ['facilities_ids','facilities','facility_ids',
    'gov_facility_ids','government_card_ids','benefit_card_ids'];
  const readCarrier = (src, key) => {
    if (!src || typeof src !== 'object'
        || !Object.prototype.hasOwnProperty.call(src, key)
        || src[key] === undefined) return;
    // benefit_card_ids is selected-only when it is a list carrier;
    // a scalar is the single derived-card alias, never selection.
    if (key === 'benefit_card_ids'
        && !(Array.isArray(src[key])
          || (src[key] && typeof src[key] === 'object')
          || (typeof src[key] === 'string'
            && /^\s*[\[{]/.test(src[key]))
          || (typeof src[key] === 'string'
            && /,/.test(src[key])))) return;
    present = true;
    push(src[key]);
  };
  if (person && typeof person === 'object' && !Array.isArray(person)
      && carriers.some((k) =>
        Object.prototype.hasOwnProperty.call(person, k))) {
    carriers.forEach((k) => readCarrier(person, k));
  } else if (person !== undefined) {
    present = true;
    push(person);
  }
  return { ids, invalid, noCard, present,
    explicitEmpty: present && !ids.length };
}
function fcGovCardProof524(person) {
  const raw = (person && person.facilities_card_proof
    && typeof person.facilities_card_proof === 'object'
    && !Array.isArray(person.facilities_card_proof))
    ? person.facilities_card_proof : {};
  const proof = {};
  for (const k of Object.keys(raw)) {
    const id = Number(fcGovCardDigits524(k));
    if (FC_GOV_CARD_IDS524.includes(id)
        && ['hand-v239','pulled-v239','website-pull-v524']
          .includes(raw[k])) proof[String(id)] = raw[k];
  }
  return proof;
}
function fcGovCardReconcile524(showRow, liveRow, liveMatched) {
  const show = fcGovCardSelected524(showRow || {});
  const live = liveMatched
    ? fcGovCardSelected524(liveRow || {})
    : { ids: [], invalid: [], present: false };
  const same = show.ids.length === live.ids.length
    && show.ids.every((id) => live.ids.includes(id));
  const conflict = !!(show.ids.length && live.ids.length && !same);
  const useLive = !conflict && !show.ids.length && live.ids.length > 0;
  const ids = useLive ? live.ids.slice() : show.ids.slice();
  const boolOf = (row, key, alt) => {
    const a = fcGovCardBool524(row && row[key]);
    return a !== null ? a : fcGovCardBool524(row && row[alt]);
  };
  const showSsnp = boolOf(showRow, 'is_ssnp_covered', 'ssnp_covered');
  const liveSsnp = liveMatched
    ? boolOf(liveRow, 'is_ssnp_covered', 'ssnp_covered') : null;
  const showDss = boolOf(showRow,
    'is_dss_training_or_financial_benefit', 'is_dss_training');
  const liveDss = liveMatched ? boolOf(liveRow,
    'is_dss_training_or_financial_benefit', 'is_dss_training') : null;
  return {
    ids, conflict,
    source: useLive ? 'halnagad-live-row' : 'halnagad-show',
    invalid: [...new Set([...(show.invalid || []),
      ...(live.invalid || [])])],
    is_ssnp_covered: ids.length ? 1
      : (liveSsnp !== null ? liveSsnp : showSsnp),
    is_dss_training_or_financial_benefit:
      liveDss !== null ? liveDss : showDss,
  };
}
function fcGovCardExactDiff524(want, got) {
  const w = fcGovCardSelected524(
    Array.isArray(want) ? { facilities_ids: want } : want).ids;
  const g = fcGovCardSelected524(got).ids;
  return {
    want: w, got: g,
    missing: w.filter((id) => !g.includes(id)),
    extra: g.filter((id) => !w.includes(id)),
  };
}
const DISABILITY_TYPE_OPTIONS = [
  {
    "id": 247,
    "label": "শারীরিক প্রতিবন্ধিতা (Physical)"
  },
  {
    "id": 248,
    "label": "দৃষ্টি প্রতিবন্ধিতা (Visual)"
  },
  {
    "id": 249,
    "label": "শ্রবণ প্রতিবন্ধিতা (Hearing)"
  },
  {
    "id": 250,
    "label": "বাক প্রতিবন্ধিতা (Speech)"
  },
  {
    "id": 251,
    "label": "বুদ্ধি প্রতিবন্ধিতা (Intellectual)"
  },
  {
    "id": 252,
    "label": "মানসিক প্রতিবন্ধিতা (Mental)"
  },
  {
    "id": 253,
    "label": "অটিজম (Autism)"
  },
  {
    "id": 254,
    "label": "শ্রবণ-দৃষ্টিপ্রতিবন্ধিতা (Deaf-blind)"
  },
  {
    "id": 255,
    "label": "মস্তিষ্কের ক্ষতিজনিত (Cerebral palsy)"
  },
  {
    "id": 256,
    "label": "বহুমাত্রিক (Multiple)"
  },
  {
    "id": 257,
    "label": "ডাউন সিনড্রোম (Down Syndrome)"
  },
  {
    "id": 258,
    "label": "অন্যান্য (Others)"
  }
];
const MFS_PROVIDER_OPTIONS = [
  {
    "id": 679,
    "label": "বিকাশ (Bkash)"
  },
  {
    "id": 680,
    "label": "নগদ (Nagad)"
  },
  {
    "id": 681,
    "label": "রকেট (Rocket)"
  },
  {
    "id": 682,
    "label": "উপায় (Upay)"
  },
  {
    "id": 683,
    "label": "এমক্যাশ (MCash)"
  },
  {
    "id": 684,
    "label": "কোন হিসাব খোলা নাই (No Account)"
  }
];
const HEALTH_OPTIONS = [
  {
    "id": 203,
    "label": "কর্মক্ষম (Able-bodied)"
  },
  {
    "id": 204,
    "label": "সম্পূর্ণ অক্ষম (Completely Disabled)"
  },
  {
    "id": 205,
    "label": "আংশিক কর্মক্ষম (Partially Able-bodied)"
  },
  {
    "id": 206,
    "label": "প্রতিবন্ধী (Person with Disability)"
  }
];
const ACCOUNT_TYPE_OPTIONS = [
  {
    "id": 1,
    "label": "ব্যাংক অ্যাকাউন্ট (Bank Account)"
  },
  {
    "id": 2,
    "label": "মোবাইল ব্যাংকিং (MFS)"
  }
];
const LOCATION_TYPE_OPTIONS = [
  {
    "id": 1,
    "label": "জেলা পৌরসভা (District Pouroshava)"
  },
  {
    "id": 2,
    "label": "উপজেলা (Upazila)"
  },
  {
    "id": 3,
    "label": "সিটি কর্পোরেশন (City Corporation)"
  }
];
const SUB_LOCATION_TYPE_OPTIONS = [
  {
    "id": 1,
    "label": "পৌরসভা (Pouroshava)"
  },
  {
    "id": 2,
    "label": "ইউনিয়ন (Union)"
  }
];
const LITERACY_LABELS = {
  "241": "পড়তে ও লিখতে পারেন (Read & write)",
  "242": "শুধু পড়তে পারেন (Read only)",
  "243": "কোনোটিই পারেন না (Cannot read or write)"
};
const CASH_USAGE_OPTIONS = [
  {
    "id": 266,
    "label": "খাদ্য ও পরিবারের ভরণপোষণ (Food and family subsistence)"
  },
  {
    "id": 267,
    "label": "চিকিৎসা (নিজের বা পরিবারের সদস্যদের) (Medical — self or family)"
  },
  {
    "id": 268,
    "label": "সন্তানের শিক্ষা (Children education)"
  },
  {
    "id": 269,
    "label": "বাসস্থান নির্মান/মেরামত (Housing construction/repair)"
  },
  {
    "id": 270,
    "label": "পোশাক/বস্ত্র/কাপড় ক্রয় (Clothing purchase)"
  },
  {
    "id": 271,
    "label": "আয়বর্ধক কর্মসূচি (ক্ষুদ্র ব্যবসা+ হাঁস-মুরগি/গবাদি পশু পালন + সবজি বাগান + কৃষি উপকরণ ক্রয় ইত্যাদি) (Income generating activities)"
  },
  {
    "id": 272,
    "label": "সঞ্চয় (Savings)"
  },
  {
    "id": 273,
    "label": "ঋণ পরিশোধ (Loan repayment)"
  },
  {
    "id": 274,
    "label": "অন্যান্য (উল্লেখ করুন) (Other — please specify)",
    "other": true
  }
];
const EDUCATION_OPTIONS = [
  {
    "id": 88,
    "label": "নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি / Illiterate"
  },
  {
    "id": 188,
    "label": "প্লে / নার্সারি / কেজি / প্রাক-প্রাথমিক / Pre-Primary"
  },
  {
    "id": 189,
    "label": "১ম শ্রেণির শিক্ষার্থী / Class 1"
  },
  {
    "id": 190,
    "label": "১ম–৪র্থ শ্রেণি পাশ / Class 1-4"
  },
  {
    "id": 191,
    "label": "৫ম/পিইসি/ইবতেদায়ী / Class 5/PSC/Ebtedayi"
  },
  {
    "id": 192,
    "label": "৬ষ্ঠ–৭ম / Class 6-7"
  },
  {
    "id": 89,
    "label": "অষ্টম শ্রেণি / জেএসসি / জেডিসি / JSC"
  },
  {
    "id": 193,
    "label": "৯ম / Class 9"
  },
  {
    "id": 90,
    "label": "এসএসসি / দাখিল / ও-লেভেল / SSC"
  },
  {
    "id": 91,
    "label": "এইচএসসি / আলিম / এ-লেভেল / HSC"
  },
  {
    "id": 92,
    "label": "স্নাতক (সম্মান) / Graduate"
  },
  {
    "id": 93,
    "label": "স্নাতকোত্তর / কামিল / Post Graduate"
  },
  {
    "id": 194,
    "label": "পিএইচডি / PHD"
  },
  {
    "id": 195,
    "label": "এমবিবিএস/বিডিএস / MBBS/BDS"
  },
  {
    "id": 196,
    "label": "নার্সিং/মিডওয়াইফারি / Nursing/Midwife"
  },
  {
    "id": 197,
    "label": "ইঞ্জিনিয়ারিং (বিএসসি+) / Engineering (BSc+)"
  },
  {
    "id": 198,
    "label": "ডিপ্লোমা / Diploma"
  },
  {
    "id": 199,
    "label": "উপানুষ্ঠানিক / Non-Formal"
  },
  {
    "id": 94,
    "label": "অন্যান্য / Others"
  }
];
const PROFESSION_ALIASES = {
  "mpo_teacher": {
    "value": "mpo_teacher",
    "label": "এমপিওভুক্ত শিক্ষক / MPO Teacher",
    "memberProfessionId": 212,
    "headProfessionId": 107,
    "govJobHolder": 1,
    "income": 260000
  },
  "government_teacher": {
    "value": "government_teacher",
    "label": "সরকারি শিক্ষক / Government Teacher",
    "memberProfessionId": 213,
    "headProfessionId": 107,
    "govJobHolder": 1,
    "income": 320000
  },
  "private_non_mpo_teacher": {
    "value": "private_non_mpo_teacher",
    "label": "বেসরকারি (নন-এমপিও) শিক্ষক / Private (Non-MPO) Teacher",
    "memberProfessionId": 212,
    "headProfessionId": 107,
    "govJobHolder": 0,
    "income": 180000
  }
};
const PROFESSION_INCOME = {
  "210": 75000,
  "211": 90000,
  "212": 130000,
  "213": 200000,
  "214": 80000,
  "215": 160000,
  "216": 80000,
  "217": 105000,
  "218": 80000,
  "219": 65000,
  "220": 0,
  "221": 30000,
  "222": 0,
  "223": 0,
  "224": 0,
  "225": 0,
  "226": 0,
  "275": 0
};
const HEAD_PROFESSION_INCOME = {
  "106": 0,
  "107": 80000,
  "108": 0,
  "109": 55000,
  "110": 0,
  "149": 65000,
  "150": 55000,
  "151": 50000,
  "181": 0
};
const RELIGION_ID_MAP = {
  "Islam": 96,
  "Hinduism": 97,
  "Buddhism": 98,
  "Christianity": 99,
  "Other": 100
};
const LIVELIHOOD_TO_HEAD_PROFESSION = {
  "210": 151,
  "211": 149,
  "212": 107,
  "213": 107,
  "214": 150,
  "215": 109,
  "216": 109,
  "217": 109,
  "218": 109,
  "219": 109,
  "220": 106,
  "221": 109,
  "222": 108,
  "223": 110,
  "224": 110,
  "225": 181,
  "226": 110,
  "275": 110
};
const HEAD_TO_LIVELIHOOD_PROFESSION = {
  "106": 220,
  "107": 212,
  "108": 222,
  "109": 214,
  "110": 226,
  "149": 211,
  "150": 214,
  "151": 210,
  "181": 225
};
const BENEFICIARY_STATUS_LABELS = {
  "1": "Active",
  "2": "Inactive",
  "3": "Waiting",
  "4": "Deleted"
};
const APPLICATION_STATUS_LABELS = {
  "0": "Not Selected",
  "1": "Forwarded",
  "2": "Approved",
  "3": "Waiting",
  "4": "Rejected",
  "5": "Recommendation"
};
const MARRIED_RELATIONS = [
  "Husband",
  "Wife",
  "Father",
  "Mother",
  "Father-in-law",
  "Mother-in-law",
  "Son-in-law",
  "Daughter-in-law"
];
const GENDER_ID_MAP = {
  "Male": 1,
  "Female": 2,
  "Other": 3
};
const MARRIED_RELATIONS_PANEL = MARRIED_RELATIONS;

const ABROAD_COUNTRY_INCOME = Object.fromEntries(
  ABROAD_COUNTRY_OPTIONS.map((o) => [o.value, o.income]));
const RELATION_ID_MAP = Object.fromEntries(RELATION_OPTIONS
  .filter((r) => r.id !== null).map((r) => [r.value, r.id]));
const ID_TO_RELATION_MAP = Object.fromEntries(RELATION_OPTIONS
  .filter((r) => r.id !== null).map((r) => [r.id, r.value]));
const RELATION_GENDER_MAP = Object.fromEntries(RELATION_OPTIONS
  .filter((r) => r.gender !== null).map((r) => [r.value, r.gender]));
const PMT_CALC_VALID = {
  576: [577, 578], 530: [531, 532, 533, 534, 535],
  571: PMT_OWNERSHIP_OPTIONS.map((o) => o.id),
  1: Object.values(PMT_COUNT_OPTION['1']),
  7: Object.values(PMT_COUNT_OPTION['7']),
  12: [439, 440, 441], 14: [382, 383, 384, 385],
  18: [409, 410, 411, 412, 604],
  500: PMT_ROOMS_OPTIONS.map((o) => o.id),
  36: PMT_KITCHEN_OPTIONS.map((o) => o.id),
  33: PMT_DINING_OPTIONS.map((o) => o.id),
  536: PMT_FLOOR_OPTIONS.map((o) => o.id),
  393: PMT_ROOF_OPTIONS.map((o) => o.id),
  30: PMT_WALL_OPTIONS.map((o) => o.id),
  40: PMT_WATER_OPTIONS.map((o) => o.id),
  548: PMT_FUEL_OPTIONS.map((o) => o.id),
  579: PMT_LPG_OPTIONS.map((o) => o.id),
  41: PMT_LATRINE_OPTIONS.map((o) => o.id),
  567: PMT_ELECTRICITY_OPTIONS.map((o) => o.id),
  25: PMT_LAND_OPTIONS.map((o) => o.id),
  29: PMT_REMITTANCE_OPTIONS.map((o) => o.id),
  22: PMT_OCCUPATION_OPTIONS.map((o) => o.id),
  595: PMT_DIESEL_OPTIONS.map((o) => o.id),
  47: PMT_ASSET_OPTIONS.map((o) => o.id)
};
function fcRecomputeDerivedTables461() {
  const refill461 = (target, value) => {
    for (const k of Object.keys(target)) delete target[k];
    Object.assign(target, value);
  };
  refill461(ABROAD_COUNTRY_INCOME, Object.fromEntries(
    ABROAD_COUNTRY_OPTIONS.map((o) => [o.value, o.income])));
  refill461(RELATION_ID_MAP, Object.fromEntries(RELATION_OPTIONS
    .filter((r) => r.id !== null).map((r) => [r.value, r.id])));
  refill461(ID_TO_RELATION_MAP, Object.fromEntries(RELATION_OPTIONS
    .filter((r) => r.id !== null).map((r) => [r.id, r.value])));
  refill461(RELATION_GENDER_MAP, Object.fromEntries(RELATION_OPTIONS
    .filter((r) => r.gender !== null).map((r) => [r.value, r.gender])));
  refill461(PMT_CALC_VALID, {
  576: [577, 578], 530: [531, 532, 533, 534, 535],
  571: PMT_OWNERSHIP_OPTIONS.map((o) => o.id),
  1: Object.values(PMT_COUNT_OPTION['1']),
  7: Object.values(PMT_COUNT_OPTION['7']),
  12: [439, 440, 441], 14: [382, 383, 384, 385],
  18: [409, 410, 411, 412, 604],
  500: PMT_ROOMS_OPTIONS.map((o) => o.id),
  36: PMT_KITCHEN_OPTIONS.map((o) => o.id),
  33: PMT_DINING_OPTIONS.map((o) => o.id),
  536: PMT_FLOOR_OPTIONS.map((o) => o.id),
  393: PMT_ROOF_OPTIONS.map((o) => o.id),
  30: PMT_WALL_OPTIONS.map((o) => o.id),
  40: PMT_WATER_OPTIONS.map((o) => o.id),
  548: PMT_FUEL_OPTIONS.map((o) => o.id),
  579: PMT_LPG_OPTIONS.map((o) => o.id),
  41: PMT_LATRINE_OPTIONS.map((o) => o.id),
  567: PMT_ELECTRICITY_OPTIONS.map((o) => o.id),
  25: PMT_LAND_OPTIONS.map((o) => o.id),
  29: PMT_REMITTANCE_OPTIONS.map((o) => o.id),
  22: PMT_OCCUPATION_OPTIONS.map((o) => o.id),
  595: PMT_DIESEL_OPTIONS.map((o) => o.id),
  47: PMT_ASSET_OPTIONS.map((o) => o.id)
});
}fcRecomputeDerivedTables461();
function fcApplyTables461(data) {
  const t = (data && data.tables) || {};
  // (v4.9.462) Explicit registry — string evaluation violated bhata CSP
  // (no unsafe-eval) and offline data never became ready.
  const targets462 = {
    RELATION_OPTIONS: RELATION_OPTIONS,
    DOC_TYPE_OPTIONS: DOC_TYPE_OPTIONS,
    GENDER_OPTIONS: GENDER_OPTIONS,
    RELIGION_OPTIONS: RELIGION_OPTIONS,
    AREA_TYPE_OPTIONS: AREA_TYPE_OPTIONS,
    ETHNIC_OPTIONS: ETHNIC_OPTIONS,
    PROFESSION_OPTIONS: PROFESSION_OPTIONS,
    LIVELIHOOD_OPTIONS: LIVELIHOOD_OPTIONS,
    ABROAD_COUNTRY_OPTIONS: ABROAD_COUNTRY_OPTIONS,
    MARITAL_OPTIONS: MARITAL_OPTIONS,
    HOME_COMBOS: HOME_COMBOS,
    WALL_ROOF_COMBOS: WALL_ROOF_COMBOS,
    PMT_KITCHEN_OPTIONS: PMT_KITCHEN_OPTIONS,
    PMT_DINING_OPTIONS: PMT_DINING_OPTIONS,
    PMT_LAND_OPTIONS: PMT_LAND_OPTIONS,
    PMT_OWNERSHIP_OPTIONS: PMT_OWNERSHIP_OPTIONS,
    PMT_WATER_OPTIONS: PMT_WATER_OPTIONS,
    PMT_LATRINE_OPTIONS: PMT_LATRINE_OPTIONS,
    PMT_ELECTRICITY_OPTIONS: PMT_ELECTRICITY_OPTIONS,
    PMT_FUEL_OPTIONS: PMT_FUEL_OPTIONS,
    PMT_OCCUPATION_OPTIONS: PMT_OCCUPATION_OPTIONS,
    PMT_LPG_OPTIONS: PMT_LPG_OPTIONS,
    PMT_DIESEL_OPTIONS: PMT_DIESEL_OPTIONS,
    PMT_REMITTANCE_OPTIONS: PMT_REMITTANCE_OPTIONS,
    PMT_ABROAD_COUNT_OPTIONS: PMT_ABROAD_COUNT_OPTIONS,
    PMT_FLOOR_OPTIONS: PMT_FLOOR_OPTIONS,
    PMT_WALL_OPTIONS: PMT_WALL_OPTIONS,
    PMT_ROOF_OPTIONS: PMT_ROOF_OPTIONS,
    PMT_ASSET_OPTIONS: PMT_ASSET_OPTIONS,
    PMT_ROOMS_OPTIONS: PMT_ROOMS_OPTIONS,
    PMT_ASSET_DEFAULT_IDS: PMT_ASSET_DEFAULT_IDS,
    PMT_PICK_DEFAULTS: PMT_PICK_DEFAULTS,
    PMT_SCORE_BY_OPTION: PMT_SCORE_BY_OPTION,
    PMT_COUNT_OPTION: PMT_COUNT_OPTION,
    PMT_FIELD_QID: PMT_FIELD_QID,
    PMT_EDU_SCORE: PMT_EDU_SCORE,
    PMT_OCCUPATION_AGRICULTURE_IDS: PMT_OCCUPATION_AGRICULTURE_IDS,
    PMT_OCCUPATION_LABOUR_IDS: PMT_OCCUPATION_LABOUR_IDS,
    PMT_CALC_LABELS: PMT_CALC_LABELS,
    PMT_CALC_REQUIRED: PMT_CALC_REQUIRED,
    GOV_CARD_OPTIONS: GOV_CARD_OPTIONS,
    DISABILITY_TYPE_OPTIONS: DISABILITY_TYPE_OPTIONS,
    MFS_PROVIDER_OPTIONS: MFS_PROVIDER_OPTIONS,
    HEALTH_OPTIONS: HEALTH_OPTIONS,
    ACCOUNT_TYPE_OPTIONS: ACCOUNT_TYPE_OPTIONS,
    LOCATION_TYPE_OPTIONS: LOCATION_TYPE_OPTIONS,
    SUB_LOCATION_TYPE_OPTIONS: SUB_LOCATION_TYPE_OPTIONS,
    LITERACY_LABELS: LITERACY_LABELS,
    CASH_USAGE_OPTIONS: CASH_USAGE_OPTIONS,
    EDUCATION_OPTIONS: EDUCATION_OPTIONS,
    PROFESSION_ALIASES: PROFESSION_ALIASES,
    PROFESSION_INCOME: PROFESSION_INCOME,
    HEAD_PROFESSION_INCOME: HEAD_PROFESSION_INCOME,
    RELIGION_ID_MAP: RELIGION_ID_MAP,
    LIVELIHOOD_TO_HEAD_PROFESSION: LIVELIHOOD_TO_HEAD_PROFESSION,
    HEAD_TO_LIVELIHOOD_PROFESSION: HEAD_TO_LIVELIHOOD_PROFESSION,
    BENEFICIARY_STATUS_LABELS: BENEFICIARY_STATUS_LABELS,
    APPLICATION_STATUS_LABELS: APPLICATION_STATUS_LABELS,
    MARRIED_RELATIONS: MARRIED_RELATIONS,
    GENDER_ID_MAP: GENDER_ID_MAP,
  };
  for (const name of Object.keys(targets462)) {
    if (!(name in t)) continue;
    const target = targets462[name];
    const value = t[name];
    if (Array.isArray(target) && Array.isArray(value)) {
      target.splice(0, target.length, ...value);
    } else if (target && value && typeof target === 'object'
        && typeof value === 'object') {
      for (const k of Object.keys(target)) delete target[k];
      Object.assign(target, value);
    }
  }
  const c = (data && data.constants) || {};
  if (c.bank_default) Object.assign(FC_BANK_DEFAULT, c.bank_default);
  if (c.chapra_wards) Object.assign(FC_CHAPRA_WARDS, c.chapra_wards);
  if (c.urls) Object.assign(FC_URLS, c.urls);
  if (c.chapra_post_code) FC_CHAPRA_POST_CODE = String(c.chapra_post_code);
  if (Number(c.cash_usage_cap)) CASH_USAGE_CAP = Number(c.cash_usage_cap);
  if (Number(c.cash_usage_other_id)) {
    CASH_USAGE_OTHER_ID = Number(c.cash_usage_other_id);
  }
  if (Number(c.income_range_pct)) INCOME_RANGE_PCT = Number(c.income_range_pct);
  if (Number(c.head_domestic_income)) {
    HEAD_DOMESTIC_INCOME = Number(c.head_domestic_income);
  }
  fcRecomputeDerivedTables461();
}

// ---- identity helpers (unified panel/injector) ----
function fcDobKeyValue(value) {
  const text = String(value || '').replace(/[০-৯]/g,
      (c) => '০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/\[.*?\]/g, '').trim();
  let m = text.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
  m = text.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  const digits = text.replace(/\D+/g, '');
  if (/^\d{8}$/.test(digits) && /^(19|20)/.test(digits)) {
    return digits.slice(0, 4) + '-' + digits.slice(4, 6) + '-' + digits.slice(6, 8);
  }
  return '';
}
function fcRecordIdValue(rec, isHead) {
  if (!rec || typeof rec !== 'object') return '';
  const isBrn = fcRecordDocIsBrn(rec, isHead);
  const hasType = [1, 2].includes(Number(rec.verification_type
      ?? rec.verificationType))
    || ['NID', 'BRN'].includes(String(rec.doc_type
      || rec.document_type || '').trim().toUpperCase());
  // (v406 A H3) verification_type selects the carrier:
  // dual NID+BRN same person is not a conflict; the
  // unselected carrier is separate. Without a type, a
  // head is NID and a member keeps legacy key order.
  const keys = hasType
    ? (isBrn ? ['brn_id', 'brn', 'verification_number', 'nid_or_brn']
        : ['nid', 'verification_number', 'nid_or_brn'])
    : isBrn ? ['brn_id', 'brn', 'verification_number', 'nid_or_brn']
      : ['nid_or_brn', 'nid', 'verification_number', 'brn_id', 'brn'];
  if (isHead && !hasType) {
    const brn407 = String(rec.brn_id || rec.brn || '').replace(/\D+/g, '');
    for (const k of keys) {
      const v = String(rec[k] || '').replace(/\D+/g, '');
      if (!v) continue;
      if (brn407 && v === brn407 && k !== 'nid') continue;
      return v;
    }
    return '';
  }
  {
    const sel408 = isBrn
      ? String(rec.brn_id || rec.brn || '').replace(/\D+/g, '')
      : String(rec.nid || '').replace(/\D+/g, '');
    const unsel408 = isBrn
      ? String(rec.nid || '').replace(/\D+/g, '')
      : String(rec.brn_id || rec.brn || '').replace(/\D+/g, '');
    for (const k of keys) {
      const v = String(rec[k] || '').replace(/\D+/g, '');
      if (!v) continue;
      if (hasType && sel408 && unsel408 && v === unsel408
          && k !== (isBrn ? 'brn_id' : 'nid')) continue;
      return v;
    }
  }
  return '';
}
function fcCanonicalIdentityId(id, dob, docType) {
  const digits = String(id || '').replace(/\D+/g, '');
  const isBrn = String(docType || '').toUpperCase() === 'BRN'
    || Number(docType) === 2;
  if (!isBrn && digits.length === 13) {
    const iso = fcDobKeyValue(dob);
    if (/^\d{4}-/.test(iso)) return iso.slice(0, 4) + digits;
  }
  return digits;
}
function fcRecordDocIsBrn(rec, isHead) {
  if (!rec) return false;
  // (v4.9.522) Head is NID-only; BRN remains for members only.
  if (isHead) return false;
  const vt = Number(rec.verification_type
    ?? rec.verificationType);
  if (vt === 1 || vt === 2) return vt === 2;
  const dt = String(rec.doc_type || rec.document_type || '')
    .trim().toUpperCase();
  if (dt === 'BRN' || dt === 'NID') return dt === 'BRN';
  return false;
}
function fcRecordAliasValues(rec, isHead) {
  if (!rec || typeof rec !== 'object') return [];
  const isBrn = fcRecordDocIsBrn(rec, isHead);
  const hasType = [1, 2].includes(Number(rec.verification_type
      ?? rec.verificationType))
    || ['NID', 'BRN'].includes(String(rec.doc_type
      || rec.document_type || '').trim().toUpperCase());
  const keys = hasType
    ? (isBrn ? ['brn_id', 'brn', 'verification_number', 'nid_or_brn']
        : ['nid', 'verification_number', 'nid_or_brn'])
    : isBrn ? ['brn_id', 'brn', 'verification_number', 'nid_or_brn']
      : ['nid', 'nid_or_brn', 'verification_number'];
  const dob = rec.dob || rec.date_of_birth;
  let vals407 = keys.map((k) => [k, String(rec[k] || '').replace(/\D+/g, '')])
    .filter(([, v]) => v);
  if (isHead && !isBrn) {
    const nid407 = String(rec.nid || '').replace(/\D+/g, '');
    const brn407 = String(rec.brn_id || rec.brn || '').replace(/\D+/g, '');
    if (nid407 && brn407) {
      vals407 = vals407.filter(([k, v]) =>
        !(k !== 'nid' && v === brn407 && v !== nid407));
    }
    if (!nid407 && brn407) {
      vals407 = vals407.filter(([k, v]) => v !== brn407
        || k === 'nid');
    }
  }
  if (hasType) {
    const sel408 = isBrn
      ? String(rec.brn_id || rec.brn || '').replace(/\D+/g, '')
      : String(rec.nid || '').replace(/\D+/g, '');
    const unsel408 = isBrn
      ? String(rec.nid || '').replace(/\D+/g, '')
      : String(rec.brn_id || rec.brn || '').replace(/\D+/g, '');
    if (sel408 && unsel408 && sel408 !== unsel408) {
      vals407 = vals407.filter(([k, v]) =>
        !(k !== (isBrn ? 'brn_id' : 'nid') && v === unsel408));
    }
  }
  return vals407.map(([, v]) => v)
    .map((v) => fcCanonicalIdentityId(v, dob,
      isBrn ? 'BRN' : 'NID'));
}
function fcRecordAliasConflict(rec, isHead) {
  const vals = fcRecordAliasValues(rec, isHead);
  return vals.length > 1 && vals.some((v) => v !== vals[0]);
}
function fcHeadBrnAttempted522(rec) {
  if (!rec || typeof rec !== 'object') return false;
  return Number(rec.verification_type ?? rec.verificationType) === 2
    || String(rec.doc_type || rec.document_type || '')
      .trim().toUpperCase() === 'BRN';
}
function fcSyncRecordAliases(rec, isHead) {
  if (!rec || typeof rec !== 'object'
      || fcRecordAliasConflict(rec, isHead)) return false;
  const id = fcRecordCanonicalId(rec, isHead);
  if (!id) return false;
  if (isHead && fcHeadBrnAttempted522(rec)) return false;
  if (isHead) {
    rec.verification_type = 1;
    if ('doc_type' in rec) rec.doc_type = 'NID';
    if ('document_type' in rec) rec.document_type = 'NID';
    if ('verificationType' in rec) rec.verificationType = 1;
    rec.nid = id;
    if ('nid_or_brn' in rec
        && !String(rec.brn_id || rec.brn || '').replace(/\D+/g, '')) {
      rec.nid_or_brn = id;
    }
    if ('verification_number' in rec) {
      rec.verification_number = id;
    }
    return true;
  }
  if (fcRecordDocIsBrn(rec, false)) {
    rec.brn_id = id;
    rec.verification_number = id;
    if (!String(rec.nid || '').replace(/\D+/g, '')) {
      rec.nid_or_brn = id;
    }
    if ('brn' in rec) rec.brn = id;
    // Separate under-18 NID carrier stands exact.
  } else {
    rec.nid_or_brn = id;
    rec.verification_number = id;
    if ('nid' in rec) rec.nid = id;
  }
  return true;
}

// (v4.9.509) Provenance: a panel hand edit is the newest
// source and wins over every imported carrier of the same
// field; a hand-clear is a value. Identity/DOB alias groups
// sync together so no stale alias can resurrect the old
// imported value on sync/session/export/Auto-Fill/Request.
function fcDigits509(v) {
  return String(v ?? '')
    .replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d))
    .replace(/\D+/g, '');
}
function fcSyncDobAliases509(person) {
  if (!person || typeof person !== 'object') return false;
  const v = person.dob || person.date_of_birth
    || person.birth_date || '';
  let changed = false;
  for (const k of ['dob', 'date_of_birth', 'birth_date']) {
    if (k === 'birth_date'
        && !Object.prototype.hasOwnProperty.call(person, k)
        && !v) continue;
    if (person[k] !== v) { person[k] = v; changed = true; }
  }
  return changed;
}
function fcApplyHandIdentity509(person, isHead, value, oldValue) {
  if (!person || typeof person !== 'object') return false;
  const v = fcDigits509(value);
  const old = fcDigits509(oldValue);
  if (isHead) {
    if (!fcHeadBrnAttempted522(person)) {
      person.doc_type = 'NID';
      if ('document_type' in person) person.document_type = 'NID';
      person.verification_type = 1;
      if ('verificationType' in person) person.verificationType = 1;
    }
    person.nid = v;
    person.verification_number = v;
    // A separate head BRN carrier stands; nid_or_brn mirrors
    // the NID unless it currently holds that separate BRN.
    const brn = fcDigits509(person.brn_id || person.brn);
    if (!brn || brn === old || brn === v) person.nid_or_brn = v;
    return true;
  }
  if (fcRecordDocIsBrn(person, false)) {
    person.doc_type = 'BRN';
    if ('document_type' in person) person.document_type = 'BRN';
    person.verification_type = 2;
    if ('verificationType' in person) person.verificationType = 2;
    person.brn_id = v;
    if ('brn' in person) person.brn = v;
    person.verification_number = v;
    person.nid_or_brn = v;
    // Separate NID carrier stands unless it was the old card
    // value being corrected (same number, wrong carrier).
    if (fcDigits509(person.nid) && fcDigits509(person.nid) === old
        && old !== v) delete person.nid;
    else if (fcDigits509(person.nid) === v && v) delete person.nid;
  } else {
    person.doc_type = 'NID';
    if ('document_type' in person) person.document_type = 'NID';
    person.verification_type = 1;
    if ('verificationType' in person) person.verificationType = 1;
    person.nid_or_brn = v;
    person.verification_number = v;
    if ('nid' in person || v) person.nid = v;
    // Stale BRN alias that merely mirrored the old card value
    // clears; a genuinely separate dual BRN stands.
    if (fcDigits509(person.brn_id || person.brn)
        && fcDigits509(person.brn_id || person.brn) === old) {
      person.brn_id = '';
      if ('brn' in person) person.brn = '';
    }
  }
  return true;
}
function fcApplyHandDocType509(person, isHead, type) {
  if (!person || typeof person !== 'object') return false;
  const t = String(type || '').trim().toUpperCase() === 'BRN'
    ? 'BRN' : 'NID';
  if (isHead) {
    person.doc_type = t;
    if ('document_type' in person) person.document_type = t;
    person.verification_type = t === 'BRN' ? 2 : 1;
    return true;
  }
  const card = fcDigits509(person.nid_or_brn);
  const nid = fcDigits509(person.nid);
  const brn = fcDigits509(person.brn_id || person.brn);
  person.doc_type = t;
  if ('document_type' in person) person.document_type = t;
  person.verification_type = t === 'BRN' ? 2 : 1;
  if ('verificationType' in person) {
    person.verificationType = person.verification_type;
  }
  if (t === 'BRN') {
    const v = (brn && brn !== nid) ? brn : card;
    const outB = fcApplyHandIdentity509(person, false, v, card);
    // Separate dual NID stands.
    if (nid && nid !== brn && nid !== v) person.nid = nid;
    return outB;
  }
  const v = (nid && nid !== brn) ? nid : card;
  const out = fcApplyHandIdentity509(person, false, v, card);
  // Separate dual BRN stands (card mirrored it, NID distinct).
  if (brn && nid && nid !== brn) person.brn_id = brn;
  // Single-number relabel BRN->NID: the BRN alias was the
  // same number, not a separate dual carrier.
  if (brn && brn === card && (!nid || nid === brn)) {
    person.brn_id = '';
    if ('brn' in person) person.brn = '';
  }
  return out;
}
// Apply a corrections bag onto its person so the visible
// record equals the Auto-Fill/Request payload (v509 P1).
// Blank '' is an explicit hand-clear sentinel. Alias keys
// sync together; §4 invariants run after this in
// canonicalize and still override where they apply.
function fcApplyCorrectionBag509(person, bag, isHead) {
  if (!person || !bag || typeof bag !== 'object') return false;
  let changed = false;
  const aliasGroups = [
    ['marital_status', 'maritial_status_id',
      'marital_status_id', 'maritial_status'],
    ['spouse_name_bn', 'husband_name_bn'],
    ['spouse_name_en', 'husband_name_en'],
    ['gender', 'gender_id'],
    ['religion', 'religion_id'],
    ['dob', 'date_of_birth', 'birth_date'],
    ['is_disabled', 'is_member_disabled'],
  ];
  const groupOf = (k) => aliasGroups.find((g) => g.includes(k));
  for (const k of Object.keys(bag)) {
    if (/_at$/.test(k) || k === 'cash_usages'
        || k === 'permanent_mobile') continue;
    const v = bag[k];
    if (v === undefined) continue;
    if (['nid', 'nid_or_brn', 'brn_id', 'brn',
        'verification_number'].includes(k)) {
      if (fcApplyHandIdentity509(person, isHead, v,
          person.nid_or_brn || person.nid)) changed = true;
      continue;
    }
    if (k === 'doc_type' || k === 'document_type') {
      if (fcApplyHandDocType509(person, isHead, v)) changed = true;
      continue;
    }
    const group = groupOf(k);
    if (group) {
      for (const gk of group) {
        let gv = v;
        if (gk === 'gender_id' && typeof v === 'string') {
          gv = (typeof GENDER_ID_MAP !== 'undefined'
            && GENDER_ID_MAP[v]) || person.gender_id || '';
        } else if (gk === 'gender' && typeof v === 'number') {
          gv = v === 2 ? 'Female' : v === 1 ? 'Male' : person.gender;
        } else if (gk === 'religion_id' && typeof v === 'string') {
          gv = (typeof RELIGION_ID_MAP !== 'undefined'
            && RELIGION_ID_MAP[v]) || person.religion_id || '';
        } else if (gk === 'religion' && typeof v === 'number') {
          const hit = (typeof RELIGION_ID_MAP !== 'undefined')
            ? Object.keys(RELIGION_ID_MAP)
              .find((n) => RELIGION_ID_MAP[n] === v) : '';
          gv = hit || person.religion;
        }
        if (person[gk] !== gv) { person[gk] = gv; changed = true; }
        if (gk in bag && bag[gk] !== gv) bag[gk] = gv;
      }
      if (group.includes('gender') && v !== '') {
        person.gender_explicit = true;
      }
      if (group.includes('religion') && v !== '') {
        person.religion_explicit = true;
      }
      continue;
    }
    if (person[k] !== v) { person[k] = v; changed = true; }
  }
  if (fcSyncDobAliases509(person)) changed = true;
  return changed;
}
function fcApplyCorrectionsToRecord509(record) {
  if (!record || !record.corrections) return false;
  let changed = false;
  if (record.head && record.corrections.head) {
    if (fcApplyCorrectionBag509(record.head,
        record.corrections.head, true)) changed = true;
  }
  const bags = record.corrections.members;
  if (bags && typeof bags === 'object') {
    for (const m of (Array.isArray(record.family_members)
        ? record.family_members : [])) {
      const key = (typeof fcPersonIdentityKey === 'function')
        ? fcPersonIdentityKey(m, false) : '';
      const idOnly = fcRecordCanonicalId(m, false);
      const bag = (key && bags[key]) || (idOnly && bags[idOnly]);
      if (bag && fcApplyCorrectionBag509(m, bag, false)) {
        changed = true;
      }
    }
  }
  return changed;
}
function fcCanonicalIdValue(value, dob, docType) {
  return fcCanonicalIdentityId(value, dob, docType);
}
function fcRecordRawId(rec, isHead) {
  return fcRecordIdValue(rec, isHead);
}
function fcRecordDobKey(rec) {
  return fcDobKeyValue(rec
    && (rec.dob || rec.date_of_birth || rec.birth_date));
}
function fcRecordCanonicalId(rec, isHead) {
  if (!rec || typeof rec !== 'object') return '';
  return fcCanonicalIdentityId(fcRecordIdValue(rec, isHead),
    rec.dob || rec.date_of_birth || rec.birth_date,
    fcRecordDocIsBrn(rec, isHead) ? 'BRN' : 'NID');
}
function fcHeadIdentityKey(record) {
  const head = record && record.head ? record.head : record;
  if (!head) return '';
  // Head reuse proof is NID + DOB exact only; stale BRN doc_type
  // does not override the selected head NID, BRN-only head no key.
  if (fcRecordAliasConflict(head, true)) return '';
  const id = fcRecordCanonicalId(head, true);
  const dob = fcRecordDobKey(head);
  return id && dob ? 'NID|' + id + '|' + dob : '';
}
function fcPersonIdentityKey(rec, isHead) {
  if (!rec) return '';
  if (isHead) return fcHeadIdentityKey(rec);
  if (fcRecordAliasConflict(rec, false)) {
    return 'conflict|' + fcRecordAliasValues(rec, false).join('/')
      + '|' + fcRecordDobKey(rec);
  }
  const id = fcRecordCanonicalId(rec, false);
  const dob = fcRecordDobKey(rec);
  return id && dob ? id + '|' + dob : '';
}

// ---- shared rules (one copy; drift unified stricter) ----
function fcMaskIdentityId(id) {
  const v = String(id || '').replace(/\D+/g, '');
  return v.length > 4 ? '…' + v.slice(-4) : (v || 'blank');
}
function fcMergeDuplicatePerson(dst, src) {
  // (v402) Disability as a unit (see injector).
  try {
    const dDis = fcDisabilityState(dst || {});
    const sDis = fcDisabilityState(src || {});
    const dstExplicitNo = dst && (dst.disabled_explicit === true
      || dst._fcDisabilityExplicit === true) && !dDis.disabled;
    if (dst && src && sDis.disabled && !dDis.disabled && !dstExplicitNo) {
      dst.is_member_disabled = 1;
      dst.is_disabled = 1;
      if (sDis.typeId) dst.disability_type_id = sDis.typeId;
      if (src.disabled_explicit === true) {
        dst.disabled_explicit = true;
      }
    }
  } catch (_) {}
  if (!dst || !src) return dst;
  for (const k of Object.keys(src || {})) {
    const v = src[k];
    if (k === 'source_images' && Array.isArray(v)) {
      dst.source_images = Array.from(new Set([...(dst.source_images || []), ...v]));
    } else if ((dst[k] === undefined || dst[k] === null || dst[k] === ''
        || (Array.isArray(dst[k]) && !dst[k].length))
        && v !== undefined && v !== null && v !== ''
        && !(Array.isArray(v) && !v.length)) {
      dst[k] = Array.isArray(v) ? v.slice() : v;
    }
  }
  return dst;
}
function fcMobileDigits(v) {
  const d = String(v ?? '').replace(/[০-৯]/g,
    (c) => '০১২৩৪৫৬৭৮৯'.indexOf(c)).replace(/\D+/g, '');
  const n = /^8801\d{9}$/.test(d) ? d.slice(2) : d;
  // (v4.9.418) Valid mobile only: 0/short/invalid is blank,
  // never a head/Self/panel/session/export/Request number.
  return /^01\d{9}$/.test(n) ? n : '';
}
function fcPermanentMobileState(record) {
  const head = (record && record.head) || {};
  const corr = (record && record.corrections
    && record.corrections.head) || {};
  // (v4.9.418) Explicit null/blank permanent stands; a
  // non-blank invalid value (0/short) is absent/preserve,
  // never an explicit null clear, and never erases a valid
  // lower-priority carrier.
  const stateOf = (obj, key) => {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) return null;
    const raw = obj[key];
    if (raw === null || String(raw).trim() === '')
      return { has: true, value: null };
    const v = fcMobileDigits(raw);
    return v ? { has: true, value: v } : null;
  };
  return stateOf(corr, 'permanent_mobile')
    || stateOf(head, 'permanent_mobile')
    || stateOf(head, 'permanent_address_mobile')
    || { has: false, value: null };
}
function fcEnforceMobileMapping(record, opts) {
  if (!record || !record.head || typeof record.head !== 'object') return false;
  const head = record.head;
  const corr = (record.corrections && record.corrections.head
    && typeof record.corrections.head === 'object')
    ? record.corrections.head : null;
  let changed = false;
  const isSelfRow418 = (m) => !!m && (m.is_self === true
    || Number(m.relationship_id || m.relation_id) === 260
    || m.relation === 'Head/Self' || m.relation === 'Self');
  const corrMobile = corr ? fcMobileDigits(corr.mobile_number) : '';
  // (v4.9.418) Restore order: valid correction, valid head,
  // then a valid same-head Self-row carrier. A different
  // member number is never adopted as applicant mobile.
  const headKey418 = (typeof fcHeadIdentityKey === 'function')
    ? (() => { try { return fcHeadIdentityKey(record); } catch (_) { return ''; } })() : '';
  const selfIdentityOk418 = (m) => {
    if (!headKey418
        || typeof fcHeadIdentityKey !== 'function') return true;
    let k = ''; try { k = fcHeadIdentityKey({ head: m }); } catch (_) {}
    return !k || k === headKey418;
  };
  let selfMobile418 = '';
  for (const m of (Array.isArray(record.family_members)
      ? record.family_members : [])) {
    if (isSelfRow418(m) && selfIdentityOk418(m)) {
      selfMobile418 = fcMobileDigits(
        m.mobile_number || m.mobile || m.phone);
      if (selfMobile418) break;
    }
  }
  if (!selfMobile418 && record.full_form_dump
      && Array.isArray(record.full_form_dump.family_members_raw)) {
    for (const row of record.full_form_dump.family_members_raw) {
      if (isSelfRow418(row) && selfIdentityOk418(row)) {
        selfMobile418 = fcMobileDigits(
          row.mobile_number || row.mobile || row.phone);
        if (selfMobile418) break;
      }
    }
  }
  // (v4.9.509) Blank correction is a hand-clear sentinel:
  // applicant stays blank, Self/dump never refills it.
  const corrBlank509 = !!(corr && 'mobile_number' in corr
    && String(corr.mobile_number ?? '').trim() === '');
  const applicant = corrBlank509 ? ''
    : corrMobile
    || fcMobileDigits(head.mobile_number || head.mobile || head.phone)
    || selfMobile418;
  if (corr && 'mobile_number' in corr) {
    if (corrMobile && corr.mobile_number !== corrMobile) {
      corr.mobile_number = corrMobile; changed = true;
    } else if (!corrMobile && !corrBlank509) {
      delete corr.mobile_number; changed = true;
    }
  }
  if (applicant) {
    if (head.mobile_number !== applicant) {
      head.mobile_number = applicant; changed = true;
    }
  } else if ('mobile_number' in head) {
    delete head.mobile_number; changed = true;
  }
  for (const k of ['mobile', 'phone', 'address_mobile']) {
    if (k in head) { delete head[k]; changed = true; }
  }
  const perm = fcPermanentMobileState(record);
  if (perm.has) {
    if (!Object.prototype.hasOwnProperty.call(head, 'permanent_mobile')
        || head.permanent_mobile !== perm.value) {
      head.permanent_mobile = perm.value; changed = true;
    }
    if (corr && Object.prototype.hasOwnProperty.call(corr, 'permanent_mobile')
        && corr.permanent_mobile !== perm.value) {
      corr.permanent_mobile = perm.value; changed = true;
    }
  }
  if (!perm.has) {
    for (const obj of [head, corr]) {
      if (obj && 'permanent_mobile' in obj) {
        delete obj.permanent_mobile; changed = true;
      }
    }
  }
  if ('permanent_address_mobile' in head) {
    delete head.permanent_address_mobile; changed = true;
  }
  const isSelf = (m) => !!m && (m.is_self === true
    || Number(m.relationship_id || m.relation_id) === 260
    || false
    || m.relation === 'Head/Self' || m.relation === 'Self');
  for (const m of (Array.isArray(record.family_members)
      ? record.family_members : [])) {
    if (!m || typeof m !== 'object') continue;
    const own = fcMobileDigits(m.mobile_number || m.mobile || m.phone);
    for (const k of ['mobile', 'phone', 'address_mobile',
        'permanent_mobile', 'permanent_address_mobile']) {
      if (k in m) { delete m[k]; changed = true; }
    }
    const explicitBlankMob = Object.prototype.hasOwnProperty.call(m, 'mobile_number')
      && (m.mobile_number === null || m.mobile_number === '')
      && (m.mobile_explicit || m._fcMobileExplicit || m.mobile_hand
        || opts && opts.explicitBlankMobile);
    if (explicitBlankMob) {
      if (m.mobile_number !== null) { m.mobile_number = null; changed = true; }
    } else if (isSelf(m)) {
      if (applicant && m.mobile_number !== applicant) {
        m.mobile_number = applicant; changed = true;
      } else if (!applicant && 'mobile_number' in m) {
        delete m.mobile_number; changed = true;
      }
    } else if (!own || (applicant && own === applicant
        && !(m.mobile_explicit || m._fcMobileExplicit
          || m.mobile_hand))) {
      // (v405 C M5) Genuine explicit shared mobile preserved;
      // derived applicant copy cleared.
      if ('mobile_number' in m) { delete m.mobile_number; changed = true; }
    } else if (m.mobile_number !== own) {
      m.mobile_number = own; changed = true;
    }
  }
  const memberCorr = record.corrections && record.corrections.members;
  if (memberCorr && typeof memberCorr === 'object') {
    for (const bag of Object.values(memberCorr)) {
      if (!bag || typeof bag !== 'object') continue;
      const own = fcMobileDigits(bag.mobile_number || bag.mobile || bag.phone);
      for (const k of ['mobile', 'phone', 'address_mobile',
          'permanent_mobile', 'permanent_address_mobile']) {
        if (k in bag) { delete bag[k]; changed = true; }
      }
      if (!own) {
        if ('mobile_number' in bag) { delete bag.mobile_number; changed = true; }
      } else if (applicant && own === applicant) {
        // Correction bag is hand proof: genuine shared mobile.
        if (bag.mobile_number !== own) { bag.mobile_number = own; changed = true; }
      } else if (bag.mobile_number !== own) {
        bag.mobile_number = own; changed = true;
      }
    }
  }
  for (const obj of [head, corr]) {
    if (!obj || typeof obj !== 'object') continue;
    for (const k of ['account_name','account_number','mfs_name']) {
      if (k in obj) { delete obj[k]; changed = true; }
    }
  }
  const dump = record.full_form_dump;
  if (dump && typeof dump === 'object') {
    const dh = dump.head_data;
    if (dh && typeof dh === 'object') {
      for (const k of ['mobile', 'phone', 'address_mobile',
          'permanent_address_mobile']) {
        if (k in dh) { delete dh[k]; changed = true; }
      }
      if ('mobile_number' in dh) {
        const mv = fcMobileDigits(dh.mobile_number);
        if (mv && dh.mobile_number !== mv) {
          dh.mobile_number = mv; changed = true;
        } else if (!mv) { delete dh.mobile_number; changed = true; }
      }
      if (Object.prototype.hasOwnProperty.call(dh, 'permanent_mobile')) {
        const rawPerm418 = dh.permanent_mobile;
        const v = (rawPerm418 === null
          || String(rawPerm418).trim() === '')
          ? null : fcMobileDigits(rawPerm418);
        if (v === '') {
          delete dh.permanent_mobile; changed = true;
        } else if (dh.permanent_mobile !== v) {
          dh.permanent_mobile = v; changed = true;
        }
        // Owner-proven dump only (canonicalize passes trustDump
        // after identity validation): adopt preserved permanent
        // state only when the panel head has none of its own.
        if (v !== '' && opts && opts.trustDump && !perm.has
            && !Object.prototype.hasOwnProperty.call(head, 'permanent_mobile')) {
          head.permanent_mobile = v; changed = true;
        }
      }
      for (const k of ['account_name', 'account_number', 'mfs_name']) {
        // Dump bank account fields are never a mobile/account
        // source; explicit panel bank data lives on head.
        if (k in dh) { delete dh[k]; changed = true; }
      }
    }
    if (Array.isArray(dump.family_members_raw)) {
      for (const row of dump.family_members_raw) {
        if (!row || typeof row !== 'object') continue;
        const own = fcMobileDigits(row.mobile_number || row.mobile || row.phone);
        for (const k of ['mobile', 'phone', 'address_mobile',
            'permanent_mobile', 'permanent_address_mobile']) {
          if (k in row) { delete row[k]; changed = true; }
        }
        if (isSelf(row)) {
          // Preserve the server/self-source row exact; never
          // overwrite it with the applicant/panel number here.
          if (own && row.mobile_number !== own) {
            row.mobile_number = own; changed = true;
          } else if (!own && 'mobile_number' in row
              && row.mobile_number !== null
              && String(row.mobile_number).trim() !== '') {
            delete row.mobile_number; changed = true;
          }
        } else if (!own || (applicant && own === applicant)) {
          if ('mobile_number' in row) { delete row.mobile_number; changed = true; }
        } else if (row.mobile_number !== own) {
          row.mobile_number = own; changed = true;
        }
      }
    }
  }
  return changed;
}
function fcFirstValidMaritalId(...vals) {
  const text407 = { married:101, unmarried:102, widow:103,
    widowed:103, separated:104, divorced:244,
    maritally_separated:245, marital_separated:245,
    widower:276, 'বিবাহিত':101, 'অবিবাহিত':102,
    'বিধবা':103, 'বিপত্নীক':276, 'তালাকপ্রাপ্ত':244 ,
    single:102, divorcee:244, divorced_female:244,
    'স্বামী_নিগৃহীতা':104, 'দাম্পত্য_বিচ্ছিন্ন':245,
    'বিবাহ_বিচ্ছিন্ন':245 };
  for (const raw of vals) {
    if (raw === undefined || raw === null || String(raw).trim() === '') continue;
    const v = raw && typeof raw === 'object'
      ? (raw.id ?? raw.value ?? raw.marital_status
        ?? raw.maritial_status_id ?? raw.marital_status_id
        ?? raw.maritial_status ?? raw.name_en ?? raw.name_bn
        ?? raw.name ?? raw.label) : raw;
    const n = Number(v);
    if ([101,102,103,104,244,245,276].includes(n)) return n;
    const t407 = String(v || '').trim().toLowerCase()
      .replace(/[\s-]+/g, '_');
    if (text407[t407]) return text407[t407];
    for (const part of String(v || '').split('/')) {
      const p407 = part.trim().toLowerCase().replace(/[\s-]+/g, '_');
      if (text407[p407]) return text407[p407];
    }
  }
  return 0;
}
function fcDisabilityState(person) {
  const p = person || {};
  const has = (k) => Object.prototype.hasOwnProperty.call(p, k)
    && p[k] !== undefined && p[k] !== null && String(p[k]).trim() !== '';
  const explicit = p.disabled_explicit === true
    || p._fcDisabilityExplicit === true;
  // (v408 B3) Tri-state aliases: explicit No in EITHER alias
  // wins over Yes in the other and over a stale type.
  const tri = (v) => {
    if (v === true || Number(v) === 1
        || (typeof v === 'string'
          && ['1','true','yes'].includes(v.trim().toLowerCase()))) return 1;
    if (v === false || Number(v) === 0 || Number(v) === 2
        || (typeof v === 'string'
          && ['0','2','false','no'].includes(v.trim().toLowerCase()))) return 0;
    return null;
  };
  const aliasVals = ['is_member_disabled','is_disabled']
    .filter(has).map((k) => tri(p[k]));
  const rawType = has('disability_type_id')
    ? Number(p.disability_type_id) : null;
  const typeId = rawType > 0 ? rawType : null;
  let disabled;
  if (aliasVals.includes(0)) disabled = false;
  else if (aliasVals.includes(1)) disabled = true;
  else if (typeId && !explicit) disabled = true;
  else disabled = false;
  return { explicit, disabled, typeId: disabled ? (typeId || null) : null };
}
function fcSyncDisabilityKeys(row, person, opts) {
  if (!row || typeof row !== 'object') return row;
  const dis = fcDisabilityState(person || row);
  { const src410 = person || row;
    const vals410 = ['is_member_disabled','is_disabled']
      .map((k) => src410[k]).filter((v) => v !== undefined
        && v !== null && String(v).trim() !== '');
    if (!dis.disabled && vals410.some((v) => Number(v) === 0 || Number(v) === 2 || /^(no|false)$/i.test(String(v).trim()))
        && (vals410.some((v) => Number(v) === 1 || /^(yes|true)$/i.test(String(v).trim()))
          || Number(src410.disability_type_id) > 0)) {
      row.disabled_explicit = true;
    } }
  row.is_member_disabled = dis.disabled ? 1 : 0;
  if (!dis.disabled && Number(row.health_condition_id) === 206) row.health_condition_id = 203;
  if (dis.disabled && Number(row.health_condition_id) === 203) row.health_condition_id = 206;
  // Live site rows carry is_member_disabled only; panel rows
  // keep both aliases in sync.
  if (opts && opts.siteOnly) delete row.is_disabled;
  else row.is_disabled = dis.disabled ? 1 : 0;
  row.disability_type_id = dis.disabled ? (dis.typeId || null) : null;
  return row;
}
function fcTimestampMs(v) {
  if (v === undefined || v === null || v === '') return 0;
  let t = 0;
  if (typeof v === 'number') t = Number.isFinite(v) ? v : 0;
  else {
    const raw = String(v).trim();
    if (!raw) return 0;
    t = /^\d+(\.\d+)?$/.test(raw) ? Number(raw) || 0
      : Date.parse(raw);
    if (Number.isNaN(t)) return 0;
  }
  if (t > 0 && t < 100000000000) t = t * 1000;
  if (t > Date.now() + 60000) return 0;
  return t > 0 ? t : 0;
}
// (v4.9.508) Relation-pair marital decision — one shared
// decision for panel graph/AI/select, canonicalize,
// injector Auto-Fill/watcher and Request payload. A
// recognised spouse pair present in the member list is
// বিবাহিত 101 on both rows, never বিধবা/বিপত্নীক/অবিবাহিত,
// regardless of age gap or missing DOB (age gap stays a
// separate advisory). Explicit divorced/separated
// (104/244/245) stands. Hand widow/unmarried on a paired
// row is forced back. Multiple same-relation rows pair
// only by spouse-name / parent-name-chain match; nobody
// is auto-widowed while a counterpart exists. Unsupported
// relations (ভাবী/দুলাভাই/দেবর-ননদ spouse/নাতি spouse)
// get no pair inference. Benefit programme/SSNP/DSS/card/
// status values are never touched here.
function fcRelationKey508(m) {
  if (!m || typeof m !== 'object') return '';
  if (m.is_self === true) return 'Self';
  const rawObj = m.relation || m.relationship || m.relation_name
    || m.relationship_name || m.relation_bn || m.relation_en || '';
  const raw = String(rawObj && typeof rawObj === 'object'
    ? (rawObj.value || rawObj.name || rawObj.label
      || rawObj.name_bn || rawObj.name_en || '') : rawObj)
    .normalize('NFC').trim();
  const bn508 = { 'পিতা': 'Father', 'মাতা': 'Mother',
    'স্বামী': 'Husband', 'স্ত্রী': 'Wife', 'পুত্র': 'Son',
    'কন্যা': 'Daughter', 'দাদা': 'Grandfather',
    'দাদী': 'Grandmother', 'ভাই': 'Brother', 'বোন': 'Sister',
    'শ্বশুর': 'Father-in-law', 'শাশুড়ি': 'Mother-in-law',
    'শ্বাশুড়ি': 'Mother-in-law', 'দেবর': 'Brother-in-law',
    'ননদ': 'Sister-in-law', 'জামাতা': 'Son-in-law',
    'পুত্রবধূ': 'Daughter-in-law', 'পুত্রবধু': 'Daughter-in-law',
    'ছেলের বউ': 'Daughter-in-law', 'নাতি': 'Grandson',
    'নাতনি': 'Granddaughter', 'নাতিন': 'Granddaughter',
    'শ্যালক/শ্যালিকা': 'Brother/Sister-in-law',
    'শ্যালক': 'Brother/Sister-in-law',
    'শ্যালিকা': 'Brother/Sister-in-law',
    'অন্যান্য আত্মীয়': 'Other Relative',
    'অন্যান্য': 'Other Relative', 'অনাত্মীয়': 'Non-Relative',
    'বেতনভুক্ত গৃহকর্মী': 'Paid Domestic Worker' };
  if (bn508[raw]) return bn508[raw];
  const key508 = raw.toLowerCase().replace(/[_-]+/g, ' ')
    .replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim();
  if (key508.includes('পুত্রবধূ') || key508.includes('পুত্রবধু')
      || key508.includes('ছেলের বউ')
      || key508.includes('putro bondhu')
      || key508.includes('putrobodhu')
      || key508.includes('putro bodhu')) return 'Daughter-in-law';
  const en508 = [['daughter in law', 'Daughter-in-law'],
    ['son in law', 'Son-in-law'],
    ['father in law', 'Father-in-law'],
    ['mother in law', 'Mother-in-law'],
    ['brother sister in law', 'Brother/Sister-in-law'],
    ['brother in law', 'Brother-in-law'],
    ['sister in law', 'Sister-in-law'],
    ['grandfather', 'Grandfather'],
    ['grandmother', 'Grandmother'],
    ['granddaughter', 'Granddaughter'],
    ['grandson', 'Grandson'],
    ['paid domestic worker', 'Paid Domestic Worker'],
    ['other relative', 'Other Relative'],
    ['non relative', 'Non-Relative'],
    ['head self', 'Self'], ['father', 'Father'],
    ['mother', 'Mother'], ['husband', 'Husband'],
    ['wife', 'Wife'], ['daughter', 'Daughter'],
    ['son', 'Son'], ['brother', 'Brother'],
    ['sister', 'Sister'], ['self', 'Self']];
  for (const [k, v] of en508) {
    if (key508 === k || key508.startsWith(k + ' ')) return v;
  }
  for (const bnKey of Object.keys(bn508)
      .sort((a, b) => b.length - a.length)) {
    if (raw.includes(bnKey)) return bn508[bnKey];
  }
  const id508 = Number(m.relationship_id || m.relation_id
    || (rawObj && typeof rawObj === 'object'
      ? (rawObj.id || rawObj.value) : 0)
    || (/^\d+$/.test(raw) ? raw : 0) || 0);
  const byId508 = { 157: 'Father', 158: 'Mother', 159: 'Husband',
    160: 'Son', 161: 'Daughter', 173: 'Grandfather',
    174: 'Grandmother', 175: 'Brother', 176: 'Sister',
    177: 'Father-in-law', 178: 'Mother-in-law',
    179: 'Brother-in-law', 180: 'Sister-in-law',
    182: 'Daughter-in-law', 183: 'Grandson',
    184: 'Granddaughter', 186: 'Wife', 187: 'Son-in-law',
    260: 'Self', 262: 'Paid Domestic Worker',
    263: 'Other Relative', 264: 'Non-Relative',
    265: 'Brother/Sister-in-law' };
  if (byId508[id508]) return byId508[id508];
  return raw;
}
function fcPairNameKey508(v) {
  return String(v || '').normalize('NFC').toLowerCase()
    .replace(/মোঃ|মোছাঃ|মোছা|শ্রী|শ্রীমতী|হাজী|md\.?|mst\.?|mr\.?|mrs\.?|haji/g, '')
    .replace(/(.+?)[\s.\-]*(খাতুনি|খাতুন|বেগম|বিবি|khatuni|khatun|begum|bibi)\s*$/, '$1')
    .replace(/ী/g, 'ি').replace(/ূ/g, 'ু').replace(/ণ/g, 'ন')
    .replace(/[শষ]/g, 'স').replace(/য/g, 'জ').replace(/ড়/g, 'র')
    .replace(/ঢ়/g, 'র').replace(/ং/g, 'ঙ').replace(/ঃ/g, '')
    .replace(/ph/g, 'f').replace(/v/g, 'b').replace(/z/g, 'j')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
}
function fcPairNameMatch508(a, b) {
  const x = fcPairNameKey508(a), y = fcPairNameKey508(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const dp = Array.from({ length: x.length + 1 },
    (_, i) => [i, ...Array(y.length).fill(0)]);
  for (let j = 1; j <= y.length; j++) dp[0][j] = j;
  for (let i = 1; i <= x.length; i++) {
    for (let j = 1; j <= y.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    }
  }
  return 1 - dp[x.length][y.length]
    / Math.max(x.length, y.length) >= 0.80;
}
function fcMaritalPairPlan508(members, head) {
  const list = Array.isArray(members) ? members : [];
  const rels = list.map((m) => fcRelationKey508(m));
  const idxOf = (rel) => rels.map((r, i) => (r === rel ? i : -1))
    .filter((i) => i >= 0);
  const pairs = [], ambiguous = [];
  const paired = new Set(), counterpart = new Set();
  const namesOf = (p) => [p && p.name_bn, p && p.name_en,
    p && p.name].filter(Boolean);
  const spouseNamesOf = (p) => [p && p.spouse_name_bn,
    p && p.spouse_name_en, p && p.husband_name_bn,
    p && p.husband_name_en].filter(Boolean);
  const anyMatch = (vals, targets) => (vals || []).some((v) =>
    (targets || []).some((t) => fcPairNameMatch508(v, t)));
  const spouseRow = rels.findIndex((r) =>
    r === 'Husband' || r === 'Wife');
  const edge508 = (a, b, kind) => {
    const A = list[a], B = list[b];
    if (anyMatch(spouseNamesOf(A), namesOf(B))
        || anyMatch(spouseNamesOf(B), namesOf(A))) return true;
    if (kind === 'inlaw' && spouseRow >= 0) {
      const s = list[spouseRow];
      if (anyMatch(namesOf(A), [s.father_name_bn, s.father_name_en])
          || anyMatch(namesOf(B),
            [s.mother_name_bn, s.mother_name_en])) return true;
    }
    if (kind === 'parent' && head) {
      if (anyMatch(namesOf(A),
            [head.father_name_bn, head.father_name_en])
          || anyMatch(namesOf(B),
            [head.mother_name_bn, head.mother_name_en])) return true;
    }
    if (kind === 'grandparent') {
      for (let i = 0; i < list.length; i++) {
        if (!['Father', 'Mother', 'Father-in-law',
            'Mother-in-law'].includes(rels[i])) continue;
        const p = list[i];
        if (anyMatch(namesOf(A), [p.father_name_bn, p.father_name_en])
            || anyMatch(namesOf(B),
              [p.mother_name_bn, p.mother_name_en])) return true;
      }
    }
    return false;
  };
  const consider508 = (relA, relB, kind) => {
    const as = idxOf(relA), bs = idxOf(relB);
    if (!as.length || !bs.length) return;
    as.concat(bs).forEach((i) => counterpart.add(i));
    if (as.length === 1 && bs.length === 1) {
      pairs.push({ a: as[0], b: bs[0], kind, relA, relB });
      paired.add(as[0]); paired.add(bs[0]);
      return;
    }
    const edges = [];
    as.forEach((a) => bs.forEach((b) => {
      if (edge508(a, b, kind)) edges.push([a, b]);
    }));
    let progress = true;
    while (progress) {
      progress = false;
      for (const [a, b] of edges) {
        if (paired.has(a) || paired.has(b)) continue;
        const aEdges = edges.filter((e) =>
          e[0] === a && !paired.has(e[1]));
        const bEdges = edges.filter((e) =>
          e[1] === b && !paired.has(e[0]));
        if (aEdges.length === 1 && bEdges.length === 1) {
          pairs.push({ a, b, kind, relA, relB });
          paired.add(a); paired.add(b);
          progress = true;
        }
      }
    }
    const unmatched = as.concat(bs).filter((i) => !paired.has(i));
    if (unmatched.length) {
      ambiguous.push({ kind, relA, relB,
        indices: as.concat(bs), unmatched });
    }
  };
  consider508('Father', 'Mother', 'parent');
  consider508('Father-in-law', 'Mother-in-law', 'inlaw');
  consider508('Grandfather', 'Grandmother', 'grandparent');
  consider508('Son', 'Daughter-in-law', 'son');
  consider508('Daughter', 'Son-in-law', 'daughter');
  return { pairs, paired, ambiguous, counterpart, rels };
}
function fcAgeYears508(m) {
  const iso = (typeof fcRecordDobKey === 'function')
    ? fcRecordDobKey(m || {}) : '';
  if (!iso) return null;
  const t = Date.parse(iso + 'T00:00:00Z');
  if (!Number.isFinite(t)) return null;
  return (Date.now() - t) / 31557600000;
}
function fcEnforceMemberPairMarital508(record) {
  if (!record || !Array.isArray(record.family_members)) return false;
  const members = record.family_members;
  const plan = fcMaritalPairPlan508(members, record.head);
  const partner = new Map();
  plan.pairs.forEach((p) => {
    partner.set(p.a, p.b); partner.set(p.b, p.a);
  });
  const corrMembers = (record.corrections
    && record.corrections.members) || {};
  const bagFor508 = (m) => {
    const ids = [m.nid_or_brn, m.nid, m.brn_id, m.brn,
      m.verification_number]
      .map((v) => String(v || '').replace(/\D+/g, ''))
      .filter(Boolean);
    if (!ids.length) return null;
    for (const [k, v] of Object.entries(corrMembers)) {
      if (!v || typeof v !== 'object') continue;
      const idPart = String(k).split('|')[0].replace(/\D+/g, '');
      if (ids.includes(idPart)) return v;
    }
    return null;
  };
  let changed = false;
  const divorced508 = [104, 244, 245];
  const spouseKeys508 = ['spouse_name_bn', 'spouse_name_en',
    'husband_name_bn', 'husband_name_en'];
  members.forEach((m, i) => {
    if (!m || typeof m !== 'object') return;
    const rel = plan.rels[i];
    if (rel === 'Self') return;
    const bag = bagFor508(m);
    const cur = fcFirstValidMaritalId(
      bag && bag.marital_status, bag && bag.maritial_status_id,
      bag && bag.marital_status_id,
      m.marital_status, m.maritial_status_id, m.marital_status_id,
      m.marital_status_text, m.marital_status_name,
      m.marital_status_label, m.maritial_status);
    const age = fcAgeYears508(m);
    const under18 = age !== null && age < 18;
    // ছেলের বউ/পুত্রবধূ herself বিবাহিত, never বিধবা, when
    // her son-husband is present (exactly one পুত্র, or the
    // spouse-name-identified son among many; with several
    // sons she is still one son's wife). Son absent: no
    // son invented and an explicit/hand বিধবা is NOT
    // flipped by the পুত্রবধূ label alone (husband may be
    // dead/not a member); blank still derives বিবাহিত.
    // Mirror কন্যা+জামাতা. স্বামী/স্ত্রী pair with the head,
    // who is always present.
    const marriedRel = rel === 'Husband' || rel === 'Wife'
      || (rel === 'Daughter-in-law' && plan.rels.includes('Son'))
      || (rel === 'Son-in-law' && plan.rels.includes('Daughter'));
    const isPaired = partner.has(i);
    if (!under18 && (isPaired || marriedRel)
        && !divorced508.includes(cur)) {
      if (cur !== 101 || m.marital_status !== 101
          || m.maritial_status_id !== 101) changed = true;
      m.marital_status = 101;
      m.maritial_status_id = 101;
      m.marital_status_id = 101;
      for (const k of ['marital_status_text', 'marital_status_name',
          'marital_status_label', 'maritial_status']) {
        if (Object.prototype.hasOwnProperty.call(m, k)
            && fcFirstValidMaritalId(m[k]) !== 101) {
          m[k] = 'বিবাহিত'; changed = true;
        }
      }
      if (cur !== 101) {
        if (m.marital_hand_pick === true) {
          delete m.marital_hand_pick; changed = true;
        }
        m.marital_source = 'relation_pair';
      }
      if (bag) {
        for (const k of ['marital_status', 'maritial_status_id',
            'marital_status_id']) {
          if (Object.prototype.hasOwnProperty.call(bag, k)
              && Number(bag[k]) !== 101) {
            bag[k] = 101; changed = true;
          }
        }
        for (const k of ['marital_status_text',
            'marital_status_name', 'marital_status_label',
            'maritial_status']) {
          if (Object.prototype.hasOwnProperty.call(bag, k)
              && fcFirstValidMaritalId(bag[k]) !== 101) {
            bag[k] = 'বিবাহিত'; changed = true;
          }
        }
      }
      if (isPaired) {
        const p = members[partner.get(i)] || {};
        const fill508 = [['spouse_name_bn', p.name_bn],
          ['spouse_name_en', p.name_en]];
        for (const [k, v] of fill508) {
          if (String(v || '').trim() && m[k] !== v) {
            m[k] = v; changed = true;
          }
          const alias = 'husband_name_' + k.slice(-2);
          if (Object.prototype.hasOwnProperty.call(m, alias)
              && String(v || '').trim() && m[alias] !== v) {
            m[alias] = v; changed = true;
          }
          if (bag && Object.prototype.hasOwnProperty.call(bag, k)
              && String(v || '').trim() && bag[k] !== v) {
            bag[k] = v; changed = true;
          }
        }
      }
    } else if (cur && cur !== 101 && cur !== 102) {
      // Divorced/separated or single widow/widower: spouse
      // names blank. Unmarried keeps any spouse-name
      // evidence (graph spouse assignment reads it); a
      // married row with no pair row keeps its hand name.
      for (const k of spouseKeys508) {
        if (m[k]) { m[k] = ''; changed = true; }
        if (bag && bag[k]) { bag[k] = ''; changed = true; }
      }
      if (divorced508.includes(cur)) {
        // Divorced/separated stands on every carrier.
        for (const k of ['marital_status', 'maritial_status_id',
            'marital_status_id']) {
          if (Number(m[k]) !== cur) { m[k] = cur; changed = true; }
          if (bag && Object.prototype.hasOwnProperty.call(bag, k)
              && Number(bag[k]) !== cur) {
            bag[k] = cur; changed = true;
          }
        }
      }
    }
  });
  const raw508 = record.full_form_dump
    && record.full_form_dump.family_members_raw;
  if (Array.isArray(raw508) && raw508.length) {
    if (fcEnforceMemberPairMarital508(
        { head: record.head, family_members: raw508 })) {
      changed = true;
    }
  }
  return changed;
}
// Blank-marital fallback identical to the panel decision:
// married relations + paired grandparents + identified/
// only son/daughter => 101; under-18 => 102; else 0
// (caller keeps its existing blank handling).
function fcBlankMarital508(members, head, index) {
  const list = Array.isArray(members) ? members : [];
  const m = list[index];
  if (!m) return 0;
  const age = fcAgeYears508(m);
  if (age !== null && age < 18) return 102;
  const plan = fcMaritalPairPlan508(list, head);
  const rel = plan.rels[index];
  if (plan.paired.has(index)) return 101;
  if (['Husband', 'Wife', 'Father', 'Mother',
      'Father-in-law', 'Mother-in-law', 'Son-in-law',
      'Daughter-in-law'].includes(rel)) return 101;
  return 0;
}
function fcEnforceHeadSpouseInvariant(record) {
  if (!record || !record.head || typeof record.head !== 'object') return false;
  const head = record.head;
  const corrHead = (record.corrections && record.corrections.head) || {};
  const marital = fcFirstValidMaritalId(corrHead.marital_status,
    corrHead.maritial_status_id, corrHead.marital_status_id,
    corrHead.maritial_status, corrHead.marital_status_text,
    corrHead.marital_status_name, corrHead.marital_status_label,
    head.marital_status, head.maritial_status_id,
    head.marital_status_id, head.maritial_status,
    head.marital_status_text, head.marital_status_name,
    head.marital_status_label);
  const spouseRows407 = (Array.isArray(record.family_members)
    ? record.family_members : []).filter((m) => {
      if (!m) return false;
      const rel = String(m.relation || m.relationship
        || m.relation_name || m.relationship_name || '').trim().toLowerCase();
      if (m.is_self === true || rel === 'self' || rel === 'head/self'
          || Number(m.relationship_id || m.relation_id) === 260) return false;
      return rel === 'husband' || rel === 'wife' || rel === 'স্বামী' || rel === 'স্ত্রী'
        || Number(m.relationship_id || m.relation_id) === 159
        || Number(m.relationship_id || m.relation_id) === 186;
    });
  const spouseMemberRow407 = spouseRows407[0] || null;
  const spouseMember = spouseRows407.length > 0;
  const spouseConflicts407 = [];
  if (spouseRows407.length > 1) spouseConflicts407.push('Multiple spouse members — stopped exact');
  // (v4.9.507) স্বামী/স্ত্রী relation exists => head marital is
  // বিবাহিত 101, never বিধবা/বিপত্নীক or any non-Married value,
  // whatever Pull/import/session/AI/correction/hand value said.
  // Forced on every carrier below; no conflict stop for this.
  let forcedMarried507 = false;
  if (spouseMember && marital !== 101) {
    forcedMarried507 = true;
    const dumpHead507 = record.full_form_dump
      && record.full_form_dump.head_data;
    for (const obj of [head, corrHead, dumpHead507]) {
      if (!obj || typeof obj !== 'object') continue;
      const isHead507 = obj === head;
      for (const k of ['marital_status', 'maritial_status_id',
          'marital_status_id']) {
        if (isHead507 || Object.prototype.hasOwnProperty.call(obj, k)) {
          obj[k] = 101;
        }
      }
      for (const k of ['marital_status_text', 'marital_status_name',
          'marital_status_label', 'maritial_status']) {
        if (Object.prototype.hasOwnProperty.call(obj, k)
            && fcFirstValidMaritalId(obj[k]) !== 101) obj[k] = 'বিবাহিত';
      }
    }
    if (head.marital_hand_pick === true) delete head.marital_hand_pick;
    if (head.benefit_marital_auto === true) {
      head.benefit_marital_auto = false;
      delete head.benefit_marital_prev;
    }
    head.marital_inference = 'explicit';
    head.marital_inference_reason = 'Husband/Wife member present — Married';
  }
  // (v408 D H4) Canonicalise: stale spouse conflicts removed,
  // unrelated preserved, one current spouse conflict kept.
  {
    const kept408 = (Array.isArray(record.identity_conflicts)
      ? record.identity_conflicts : []).filter((x) =>
      !/spouse members|conflicts with Husband\/Wife member|Duplicate ID|identity aliases conflict|Head document type is BRN/i.test(String(x)));
    record.identity_conflicts = Array.from(new Set([
      ...kept408, ...spouseConflicts407]));
    if (!record.identity_conflicts.length) delete record.identity_conflicts;
  }
  let changed = forcedMarried507;
  const effectiveMarital = spouseMember ? 101 : marital;
  if (!marital && spouseMember) {
    head.marital_status = 101; changed = true;
  }
  if (effectiveMarital === 101 && spouseMember) {
    let dumpHead0 = record.full_form_dump
      && record.full_form_dump.head_data;
    if (dumpHead0) {
      const dumpIdS = String(dumpHead0.nid || dumpHead0.nid_or_brn
        || dumpHead0.verification_number || '').replace(/\D+/g, '');
      const headIdS = String(head.nid || head.nid_or_brn
        || head.verification_number || '').replace(/\D+/g, '');
      const stampedS = record.full_form_dump._fcOwner
        && record.full_form_dump._fcOwner.headKey;
      const ownKeyS = (typeof fcHeadIdentityKey === 'function')
        ? (() => { try { return fcHeadIdentityKey(record); } catch (_) { return ''; } })() : '';
      const dumpDobS = fcRecordDobKey(dumpHead0);
      const headDobS = fcRecordDobKey(head);
      // Stricter injector proof: exact canonical NID+DOB, or owner
      // stamp with no conflicting dump identity/DOB.
      const dumpExactS = !!(dumpIdS && headIdS
        && !fcRecordAliasConflict(dumpHead0, true)
        && fcRecordCanonicalId(dumpHead0, true)
          === fcRecordCanonicalId(head, true)
        && dumpDobS && headDobS && dumpDobS === headDobS);
      const stampExactS = !!(stampedS && ownKeyS
        && stampedS === ownKeyS
        && !fcRecordAliasConflict(dumpHead0, true)
        && (!fcRecordCanonicalId(dumpHead0, true)
          || fcRecordCanonicalId(dumpHead0, true)
            === fcRecordCanonicalId(head, true))
        && (!dumpDobS || dumpDobS === headDobS));
      if (!dumpExactS && !stampExactS) dumpHead0 = null;
    }
    const clampSpouseAt = (v) => {
      const n = (typeof fcTimestampMs === 'function'
        ? fcTimestampMs(v) : (Number(v) || Date.parse(String(v || '')) || 0));
      return (n && n <= Date.now() + 60000) ? n : 0;
    };
    const dumpAt = clampSpouseAt(record.full_form_dump
      && (record.full_form_dump.pulled_at
        || record.full_form_dump._fcPulledAt));
    for (const k of ['spouse_name_bn', 'spouse_name_en']) {
      const corrAt = Math.max((typeof fcTimestampMs === 'function' ? fcTimestampMs : ((v) => { const n = Number(v); return Number.isFinite(n) && n ? n : (Date.parse(String(v || '')) || 0); }))(corrHead[k + '_at']),
        (typeof fcTimestampMs === 'function' ? fcTimestampMs : ((v) => { const n = Number(v); return Number.isFinite(n) && n ? n : (Date.parse(String(v || '')) || 0); }))(corrHead.spouse_at),
        (typeof fcTimestampMs === 'function' ? fcTimestampMs : ((v) => { const n = Number(v); return Number.isFinite(n) && n ? n : (Date.parse(String(v || '')) || 0); }))(corrHead._at), (typeof fcTimestampMs === 'function' ? fcTimestampMs : ((v) => { const n = Number(v); return Number.isFinite(n) && n ? n : (Date.parse(String(v || '')) || 0); }))(corrHead.at),
        (typeof fcTimestampMs === 'function' ? fcTimestampMs : ((v) => { const n = Number(v); return Number.isFinite(n) && n ? n : (Date.parse(String(v || '')) || 0); }))(record.corrections && record.corrections._at),
        (typeof fcTimestampMs === 'function' ? fcTimestampMs : ((v) => { const n = Number(v); return Number.isFinite(n) && n ? n : (Date.parse(String(v || '')) || 0); }))(record.corrections && record.corrections.at));
      const headAt = Math.max((typeof fcTimestampMs === 'function' ? fcTimestampMs : ((v) => { const n = Number(v); return Number.isFinite(n) && n ? n : (Date.parse(String(v || '')) || 0); }))(head[k + '_at']),
        (typeof fcTimestampMs === 'function' ? fcTimestampMs : ((v) => { const n = Number(v); return Number.isFinite(n) && n ? n : (Date.parse(String(v || '')) || 0); }))(head.spouse_at),
        (typeof fcTimestampMs === 'function' ? fcTimestampMs : ((v) => { const n = Number(v); return Number.isFinite(n) && n ? n : (Date.parse(String(v || '')) || 0); }))(head._at), (typeof fcTimestampMs === 'function' ? fcTimestampMs : ((v) => { const n = Number(v); return Number.isFinite(n) && n ? n : (Date.parse(String(v || '')) || 0); }))(head.at));
      const corrAtC = (corrAt && corrAt <= Date.now() + 60000) ? corrAt : 0;
      const headAtC = (headAt && headAt <= Date.now() + 60000) ? headAt : 0;
      const corrPresent = Object.prototype.hasOwnProperty.call(corrHead, k)
        || Object.prototype.hasOwnProperty.call(corrHead,
          'husband_name_' + k.slice(-2));
      const rawMs407 = (v) => { const n = Number(v);
        if (Number.isFinite(n) && n > 0) return n < 100000000000 ? n * 1000 : n;
        const t = Date.parse(String(v || '')); return Number.isNaN(t) ? 0 : t; };
      const corrFuture = [corrHead[k + '_at'], corrHead.spouse_at,
        corrHead._at, corrHead.at].some((v) => rawMs407(v) > Date.now() + 60000);
      const headFuture407 = [head[k + '_at'], head.spouse_at,
        head._at, head.at].some((v) => rawMs407(v) > Date.now() + 60000);
      const dumpFuture407 = ((v) => { const n = Number(v); if (Number.isFinite(n) && n > 0) return n < 100000000000 ? n * 1000 : n; const t = Date.parse(String(v || '')); return Number.isNaN(t) ? 0 : t; })(record.full_form_dump
        && (record.full_form_dump.pulled_at
          || record.full_form_dump._fcPulledAt)) > Date.now() + 60000;
      const pullNewer = !dumpFuture407 && dumpAt > 0 && (headFuture407 || dumpAt >= headAtC)
        && (!corrPresent || corrFuture
          || (corrAtC > 0 && dumpAt >= corrAtC));
      const alias = 'husband_name_' + k.slice(-2);
      let v;
      if (pullNewer && dumpHead0
          && Object.prototype.hasOwnProperty.call(dumpHead0, k)) v = dumpHead0[k] || '';
      else if (pullNewer && dumpHead0
          && Object.prototype.hasOwnProperty.call(dumpHead0, alias)) v = dumpHead0[alias] || '';
      else if (!corrFuture && Object.prototype.hasOwnProperty.call(corrHead, k)) v = corrHead[k] || '';
      else if (!corrFuture && Object.prototype.hasOwnProperty.call(corrHead, alias)) v = corrHead[alias] || '';
      else if (Object.prototype.hasOwnProperty.call(head, alias)
          && !String(head[alias] || '').trim()
          && !Object.prototype.hasOwnProperty.call(head, k)) v = '';
      else if (spouseMemberRow407
          && String(spouseMemberRow407[k === 'spouse_name_bn' ? 'name_bn' : 'name_en'] || '').trim()
          && (!corrPresent || corrFuture)
          && (!String(head[k] || '').trim()
            || [159,186].includes(Number(spouseMemberRow407.relationship_id || spouseMemberRow407.relation_id))
            || !!(spouseMemberRow407.nid_or_brn || spouseMemberRow407.nid || spouseMemberRow407.brn_id))) {
        v = spouseMemberRow407[k === 'spouse_name_bn' ? 'name_bn' : 'name_en'];
        if (!Object.prototype.hasOwnProperty.call(head, k)) head[k] = v;
      }
      else if (!headFuture407 && Object.prototype.hasOwnProperty.call(head, k)
          && String(head[k] || '').trim()) v = head[k];
      else if (!headFuture407 && !Object.prototype.hasOwnProperty.call(head, k)
          && String(head[alias] || '').trim()) v = head[alias];
      else v = headFuture407 ? '' : (head[k] || '');
      for (const obj of [head, dumpHead0, corrHead]) {
        if (!obj || typeof obj !== 'object') continue;
        if (Object.prototype.hasOwnProperty.call(obj, k)
            && obj[k] !== v) { obj[k] = v; changed = true; }
        if (Object.prototype.hasOwnProperty.call(obj, alias)
            && obj[alias] !== v) { obj[alias] = v; changed = true; }
      }
    }
    return changed;
  }
  for (const k of ['spouse_name_bn', 'spouse_name_en',
      'husband_name_bn', 'husband_name_en', 'spouse_bn', 'spouse_en']) {
    if (head[k]) { head[k] = ''; changed = true; }
  }
  if (head.spouse && typeof head.spouse === 'object') {
    for (const k of ['name_bn', 'name_en', 'spouse_name_bn',
        'spouse_name_en', 'husband_name_bn', 'husband_name_en']) {
      if (head.spouse[k]) { head.spouse[k] = ''; changed = true; }
    }
  }
  const corr = record.corrections && record.corrections.head;
  if (corr && typeof corr === 'object') {
    for (const k of ['spouse_name_bn', 'spouse_name_en',
        'husband_name_bn', 'husband_name_en']) {
      if (corr[k]) { corr[k] = ''; changed = true; }
    }
  }
  const dumpHead = record.full_form_dump
    && record.full_form_dump.head_data;
  if (dumpHead && typeof dumpHead === 'object') {
    for (const k of ['spouse_name_bn', 'spouse_name_en',
        'husband_name_bn', 'husband_name_en', 'spouse_bn', 'spouse_en']) {
      if (dumpHead[k]) { dumpHead[k] = ''; changed = true; }
    }
  }
  return changed;
}
function fcOrderMembers445(record) {
  if (!record || !Array.isArray(record.family_members)) return;
  const isSpouse445 = (m) => {
    const rel = String((m && (m.relation || m.relationship
      || m.relation_name || m.relationship_name)) || '')
      .trim().toLowerCase();
    return rel === 'husband' || rel === 'wife'
      || rel === 'স্বামী' || rel === 'স্ত্রী'
      || [159, 186].includes(Number(m
        && (m.relationship_id || m.relation_id)));
  };
  const dob445 = (m) => fcRecordDobKey(m) || '9999-12-31';
  record.family_members = record.family_members
    .map((m, i) => ({ m, i }))
    .sort((a, b) => {
      const sa = isSpouse445(a.m) ? 0 : 1;
      const sb = isSpouse445(b.m) ? 0 : 1;
      if (sa !== sb) return sa - sb;
      if (sa === 0) return a.i - b.i;
      const da = dob445(a.m), db = dob445(b.m);
      if (da !== db) return da < db ? -1 : 1;
      return a.i - b.i;
    }).map((x) => x.m);
}
function fcBenefitNotReceiving423(payloadOrHead) {
  const p = payloadOrHead || {};
  const req = p._fcRequestBenefit || null;
  if (req && String(req.source || '').toLowerCase() === 'beneficiary'
      && req.receiving === false) return true;
  const hg = p.halnagad || null;
  if (hg && String(hg.source || '').toLowerCase() === 'beneficiary'
      && Number(hg.statusCode) !== 1) return true;
  const head = p.head || p;
  return String((head && head.benefit_status_source) || '')
      .trim().toLowerCase() === 'beneficiary'
    && Number(head && head.benefit_status_code) !== 1;
}
function fcEnglishNameValid(str) {
  // (v403 D M2) Site Family Card english rule exact: letters,
  // dot, space, comma, colon, slash, parentheses, hyphen,
  // at least 3 letters; apostrophe invalid.
  const t = String(str || '').trim();
  if (!t) return true;
  return /^[a-zA-Z. ,:()/-]*[a-zA-Z][a-zA-Z. ,:()/-]*[a-zA-Z][a-zA-Z. ,:()/-]*[a-zA-Z][a-zA-Z. ,:()/-]*$/.test(t);
}
function fcEnglishNameGateErrors(record) {
  const errors = [];
  const head = (record && record.head) || {};
  const corr = (record && record.corrections
    && record.corrections.head) || {};
  const check = (value, label, required) => {
    const t = String(value ?? '').trim();
    if (!t) {
      if (required) errors.push(label + ' missing');
      return;
    }
    if (!fcEnglishNameValid(t)) {
      errors.push(label + ' invalid English name (minimum 3 letters)');
    }
  };
  const pickEn = (key, headVal) =>
    Object.prototype.hasOwnProperty.call(corr, key)
      ? corr[key] : headVal;
  check(pickEn('name_en', head.name_en), 'Head name (English)', true);
  check(pickEn('father_name_en', head.father_name_en),
    'Head father name (English)', true);
  check(pickEn('mother_name_en', head.mother_name_en),
    'Head mother name (English)', true);
  const maritalEn = Number(corr.marital_status
    || head.marital_status || head.maritial_status_id || 0);
  const spouseAliasEn = Object.prototype.hasOwnProperty.call(corr, 'husband_name_en')
    ? corr.husband_name_en : head.husband_name_en;
  check(pickEn('spouse_name_en',
      head.spouse_name_en || spouseAliasEn),
    'Head spouse name (English)', maritalEn === 101);
  const corrMembers = (record && record.corrections
    && record.corrections.members) || {};
  (Array.isArray(record && record.family_members)
    ? record.family_members : []).forEach((m, i) => {
      const headIdEn = String(head.nid || head.nid_or_brn || '')
        .replace(/\D+/g, '');
      const mIdEn = String(m && (m.nid_or_brn || m.nid
        || m.brn_id || '')).replace(/\D+/g, '');
      const provenSelf = m && (m.is_self === true
          || [260].includes(Number(m.relationship_id
            || m.relation_id)))
        && headIdEn && mIdEn
        && (typeof fcCanonicalIdValue === 'function'
          ? fcCanonicalIdValue(mIdEn, m.dob, m.doc_type)
            === fcCanonicalIdValue(headIdEn, head.dob, 'NID')
          : mIdEn === headIdEn);
      if (!m || provenSelf) return;
      const id = String(m.nid_or_brn || m.nid || m.brn_id || '')
        .replace(/\D+/g, '');
      const dobRaw = String(m.dob || m.date_of_birth || '');
      const dobIso = fcDobKeyValue(dobRaw);
      const canonId = fcCanonicalIdValue(id, m.dob
        || m.date_of_birth, m.doc_type);
      let bag = (canonId && dobIso
        && corrMembers[canonId + '|' + dobIso]) || null;
      if (!bag && canonId && dobIso) {
        for (const [k, v] of Object.entries(corrMembers)) {
          const [kid, kdob] = String(k).split('|');
          if (fcCanonicalIdValue(kid, dobIso, m.doc_type) === canonId
              && kdob === dobIso) { bag = v; break; }
        }
      }
      check(bag && Object.prototype.hasOwnProperty.call(bag, 'name_en')
        ? bag.name_en : m.name_en,
        'Member ' + (i + 1) + ' name (English)', true);
    });
  return errors;
}

 // ---- offline data loader + parsers (one copy) ----
const FC_OFFLINE_BASE459 = (() => {
  try {
    const src = (typeof document !== 'undefined'
      && document.currentScript && document.currentScript.src) || '';
    if (src) return new URL('.', src.split('?')[0]).href;
  } catch (_) {}
  try { return new URL('.', location.href).href; } catch (_) {}
  return FC_URLS.pages;
})();
let FC_LOC_ROWS = null;
let FC_REF_DATA = null;
let FC_BANK_BRANCH_ROWS = null;
let FC_CHAPRA_PAYMENT_PROCESSORS = null;
let fcOfflinePromise459 = null;
let fcOfflineState459 = { ready: false, error: '', source: '',
  groups: {}, files: {}, statusText: '', stale: false,
  manifestCheckedAt: 0, manifestError: '' };
let fcBdLocCache = null;
let fcRefCache = null;
let fcBankBranchCache = null;
// (v4.9.522) Fast-and-steady offline readiness: core reference
// first; full locations / bank branches only when the run needs
// them. Per-file state, manifest background refresh, exact stale
// status. Citizen/auth data never enters this cache.
const FC_OFFLINE_FILES522 = {
  'fc-locations-v2.json': 'locations',
  'fc-reference-v2.json': 'core',
  'fc-bank-branches-v2.json': 'bankBranches',
  'fc-chapra-payment-v1.json': 'core',
  'fc-tables-v1.json': 'core',
};
const FC_OFFLINE_GROUPS522 = {
  core: ['fc-reference-v2.json', 'fc-chapra-payment-v1.json',
    'fc-tables-v1.json'],
  locations: ['fc-locations-v2.json'],
  bankBranches: ['fc-bank-branches-v2.json'],
};
const fcOfflineFilePromises522 = {};
const fcOfflineGroupPromises522 = {};
let fcOfflineManifestPromise522 = null;
function fcOfflineGroupState522(group) {
  if (!fcOfflineState459.groups[group]) {
    fcOfflineState459.groups[group] = { ready: false, error: '',
      source: '', stale: false, statusText: '' };
  }
  return fcOfflineState459.groups[group];
}
function fcOfflineFileState522(file) {
  if (!fcOfflineState459.files[file]) {
    fcOfflineState459.files[file] = { state: 'idle', source: '',
      error: '', fetchedAt: 0, stale: false };
  }
  return fcOfflineState459.files[file];
}
function fcOfflineStatusText522() {
  const parts = [];
  for (const g of ['core', 'locations', 'bankBranches']) {
    const s = fcOfflineGroupState522(g);
    parts.push(g + (s.ready ? ' ready' : ' not ready')
      + (s.source ? ' (' + s.source + ')' : '')
      + (s.stale ? ' stale' : ''));
  }
  let text = 'Offline data: ' + parts.join(', ') + '.';
  if (fcOfflineState459.manifestCheckedAt) {
    const mins = Math.max(0, Math.round(
      (Date.now() - fcOfflineState459.manifestCheckedAt) / 60000));
    text += ' Manifest checked ' + mins + ' min ago.';
  }
  if (fcOfflineState459.manifestError) {
    text += ' Offline reference stale — background refresh failed ('
      + fcOfflineState459.manifestError
      + '), using cached copy.';
  }
  fcOfflineState459.statusText = text;
  return text;
}
function fcOfflineValidate522(file, data) {
  const L = data, R = data, B = data, C = data, T = data;
  if (file === 'fc-locations-v2.json') {
    if (!L || L.version !== 2 || !L.counts
        || L.counts.ward !== 45223 || L.counts.union !== 4635
        || L.counts.total !== 50858
        || !Array.isArray(L.rows) || L.rows.length !== 50858
        || !Array.isArray(L.columns)
        || L.columns.join(',') !== 'id,parent_id,type,location_type,name_bn,name_en,display_order') {
      throw new Error('fc-locations-v2.json exact check failed');
    }
  } else if (file === 'fc-reference-v2.json') {
    if (!R || R.version !== 2 || !R.data
        || !Array.isArray(R.data.programmes)
        || R.data.programmes.length !== 16
        || !Array.isArray(R.data.pmt) || R.data.pmt.length !== 24
        || !Array.isArray(R.data.banks) || R.data.banks.length !== 23) {
      throw new Error('fc-reference-v2.json exact check failed');
    }
  } else if (file === 'fc-bank-branches-v2.json') {
    if (!B || B.version !== 2 || !Array.isArray(B.rows)
        || B.rows.length !== 6053
        || !B.default || B.default.branch_id !== 7815
        || !B.rows.some((r) => r[0] === 7815)) {
      throw new Error('fc-bank-branches-v2.json exact check failed');
    }
  } else if (file === 'fc-chapra-payment-v1.json') {
    if (!C || C.version !== 1 || !C.wards
        || C.wards['7'] !== FC_CHAPRA_WARDS['7']
        || C.wards['8'] !== FC_CHAPRA_WARDS['8']
        || C.wards['9'] !== FC_CHAPRA_WARDS['9']
        || !Array.isArray(C.bank) || C.bank.length !== 7) {
      throw new Error('fc-chapra-payment-v1.json exact check failed');
    }
  } else if (file === 'fc-tables-v1.json') {
    if (!T || T.version !== 1 || !T.tables || !T.constants
        || !T.constants.bank_default
        || T.constants.bank_default.branch_id !== 7815
        || !Array.isArray(T.tables.RELATION_OPTIONS)
        || T.tables.RELATION_OPTIONS.length !== 23
        || !Array.isArray(T.tables.EDUCATION_OPTIONS)
        || T.tables.EDUCATION_OPTIONS.length !== 19
        || !Array.isArray(T.tables.LIVELIHOOD_OPTIONS)
        || T.tables.LIVELIHOOD_OPTIONS.length !== 18) {
      throw new Error('fc-tables-v1.json exact check failed');
    }
  }
  return true;
}
function fcOfflineApply522(file, data) {
  if (file === 'fc-locations-v2.json') {
    FC_LOC_ROWS = data.rows; fcBdLocCache = null;
  } else if (file === 'fc-reference-v2.json') {
    FC_REF_DATA = data.data; fcRefCache = null;
  } else if (file === 'fc-bank-branches-v2.json') {
    FC_BANK_BRANCH_ROWS = data.rows; fcBankBranchCache = null;
  } else if (file === 'fc-chapra-payment-v1.json') {
    FC_CHAPRA_PAYMENT_PROCESSORS = data;
  } else if (file === 'fc-tables-v1.json') {
    fcApplyTables461(data);
  }
}
async function fcOfflineFetch459(file, opts) {
  const forceNetwork = !!(opts && opts.forceNetwork);
  const url = new URL('data/' + file, FC_OFFLINE_BASE459).href;
  let cache = null;
  try {
    if (typeof caches !== 'undefined') {
      cache = await caches.open('fc-offline-data');
    }
  } catch (_) { cache = null; }
  if (cache && !forceNetwork) {
    try {
      const hit = await cache.match(url);
      if (hit) {
        const data = JSON.parse(await hit.text());
        fcOfflineValidate522(file, data);
        return { data, source: 'offline cache' };
      }
    } catch (_) {
      try { await cache.delete(url); } catch (_) {}
    }
  }
  let res;
  const ctrl477 = (typeof AbortController !== 'undefined')
    ? new AbortController() : null;
  const timer477 = ctrl477
    ? setTimeout(() => ctrl477.abort(), 30000) : null;
  try {
    res = await fetch(url, { cache: forceNetwork ? 'no-cache' : 'default',
      signal: ctrl477 ? ctrl477.signal : undefined });
  } catch (e477) {
    throw new Error(file + (e477 && e477.name === 'AbortError'
      ? ' download timed out after 30s (slow network)'
      : ' download failed — offline and no cached copy'));
  } finally {
    if (timer477) clearTimeout(timer477);
  }
  if (!res.ok) {
    throw new Error(file + ' HTTP ' + res.status + ' — no cached copy');
  }
  const text = await res.text();
  let data462;
  try { data462 = JSON.parse(text); }
  catch (_) { throw new Error(file + ' JSON.parse failed exact'); }
  // Validate before caching/swapping: a corrupt download never
  // replaces the ready copy.
  fcOfflineValidate522(file, data462);
  if (cache) {
    try {
      await cache.put(url, new Response(text,
        { headers: { 'Content-Type': 'application/json' } }));
    } catch (_) {}
  }
  return { data: data462,
    source: cache ? 'downloaded + cached' : 'downloaded' };
}
function fcOfflineLoadFile522(file, opts) {
  const force = !!(opts && opts.forceNetwork);
  const st = fcOfflineFileState522(file);
  if (st.state === 'ready' && !force) return Promise.resolve(true);
  if (fcOfflineFilePromises522[file] && !force) {
    return fcOfflineFilePromises522[file];
  }
  st.state = 'downloading'; st.error = '';
  const p = (async () => {
    try {
      const out = await fcOfflineFetch459(file, opts);
      fcOfflineApply522(file, out.data);
      st.state = 'ready'; st.source = out.source;
      st.fetchedAt = Date.now(); st.stale = false; st.error = '';
      return true;
    } catch (err) {
      // Old ready copy stays usable; only a never-ready file fails.
      if (st.state === 'ready' || st.fetchedAt) {
        st.state = 'ready'; st.stale = true;
        st.error = String((err && err.message) || err);
        return true;
      }
      st.state = 'failed';
      st.error = String((err && err.message) || err);
      return false;
    } finally {
      if (fcOfflineFilePromises522[file] === p) {
        delete fcOfflineFilePromises522[file];
      }
      fcOfflineStatusText522();
    }
  })();
  fcOfflineFilePromises522[file] = p;
  return p;
}
function fcOfflineLoadGroup522(group) {
  const files = FC_OFFLINE_GROUPS522[group] || [];
  const gs = fcOfflineGroupState522(group);
  if (gs.ready) return Promise.resolve(true);
  if (fcOfflineGroupPromises522[group]) {
    return fcOfflineGroupPromises522[group];
  }
  const p = (async () => {
    const results = await Promise.all(files.map(
      (f) => fcOfflineLoadFile522(f)));
    const ok = results.every(Boolean);
    gs.ready = ok;
    gs.source = files.map((f) => fcOfflineFileState522(f).source)
      .filter(Boolean)[0] || '';
    gs.stale = files.some((f) => fcOfflineFileState522(f).stale);
    gs.error = ok ? '' : files.map(
      (f) => fcOfflineFileState522(f).error).filter(Boolean).join('; ');
    gs.statusText = 'Offline ' + group + (ok ? ' ready' : ' not ready')
      + (gs.source ? ' (' + gs.source + ')' : '')
      + (gs.error ? ' — ' + gs.error : '');
    delete fcOfflineGroupPromises522[group];
    fcOfflineRefreshReady522();
    return ok;
  })();
  fcOfflineGroupPromises522[group] = p;
  return p;
}
function fcOfflineRefreshReady522() {
  const all = ['core', 'locations', 'bankBranches'].every(
    (g) => fcOfflineGroupState522(g).ready);
  fcOfflineState459.ready = all;
  fcOfflineState459.stale = ['core', 'locations', 'bankBranches']
    .some((g) => fcOfflineGroupState522(g).stale);
  const sources = Object.values(fcOfflineState459.files)
    .map((f) => f.source).filter(Boolean);
  fcOfflineState459.source = sources.length
    && sources.every((s) => s === 'offline cache')
    ? 'offline cache' : (sources[0] || '');
  fcOfflineStatusText522();
  return all;
}
async function fcOfflineManifestRefresh522() {
  if (fcOfflineManifestPromise522) return fcOfflineManifestPromise522;
  fcOfflineManifestPromise522 = (async () => {
    try {
      const url = new URL('data/fc-offline-manifest-v1.json',
        FC_OFFLINE_BASE459).href;
      const ctrl = (typeof AbortController !== 'undefined')
        ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
      let res;
      try {
        res = await fetch(url, { cache: 'no-cache',
          signal: ctrl ? ctrl.signal : undefined });
      } finally { if (timer) clearTimeout(timer); }
      if (!res.ok) throw new Error('manifest HTTP ' + res.status);
      const manifest = await res.json();
      if (!manifest || manifest.version !== 1
          || !manifest.files || typeof manifest.files !== 'object') {
        throw new Error('manifest exact check failed');
      }
      fcOfflineState459.manifestCheckedAt = Date.now();
      fcOfflineState459.manifestError = '';
      let known = {};
      try {
        known = JSON.parse((typeof localStorage !== 'undefined'
          && localStorage.getItem('fc_offline_manifest522')) || '{}');
      } catch (_) { known = {}; }
      const changed = Object.keys(FC_OFFLINE_FILES522).filter((f) => {
        const m = manifest.files[f];
        return m && m.sha256 && known[f] && known[f] !== m.sha256;
      });
      // Download only changed files in background; old ready copy
      // stays usable until the new copy validates.
      for (const f of changed) {
        await fcOfflineLoadFile522(f, { forceNetwork: true });
      }
      try {
        if (typeof localStorage !== 'undefined') {
          const next = {};
          for (const f of Object.keys(FC_OFFLINE_FILES522)) {
            if (manifest.files[f] && manifest.files[f].sha256) {
              next[f] = manifest.files[f].sha256;
            }
          }
          localStorage.setItem('fc_offline_manifest522',
            JSON.stringify(next));
        }
      } catch (_) {}
      fcOfflineRefreshReady522();
      return true;
    } catch (err) {
      fcOfflineState459.manifestError =
        String((err && err.message) || err);
      fcOfflineState459.stale = true;
      fcOfflineStatusText522();
      return false;
    } finally {
      fcOfflineManifestPromise522 = null;
    }
  })();
  return fcOfflineManifestPromise522;
}
function fcOfflineGroupsNeeded522(payload) {
  const groups = ['core'];
  const head = (payload && payload.head) || {};
  const dump = (payload && payload.full_form_dump
    && payload.full_form_dump.head_data) || {};
  const h = { ...dump, ...head };
  const unionIds = [h.address_union_id, h.permanent_address_union_id,
    h.union_id, h.permanent_union_id].map(Number);
  const chapra = unionIds.includes(4019)
    || (!unionIds.some((n) => n > 0)
      && !h.address_union_name && !h.permanent_address_union_name
      && !h.address_district_name && !h.permanent_address_district_name);
  if (!chapra) groups.push('locations');
  const bankId = Number(h.bank_name_id || h.bank_id
    || (typeof h.bank_name === 'number' ? h.bank_name : 0)) || 0;
  const branchId = Number(h.branch_name_id
    || (typeof h.branch_name === 'number' ? h.branch_name : 0)) || 0;
  const defaultBank = (!bankId || bankId === 1)
    && (!branchId || branchId === 7815);
  if (!defaultBank) groups.push('bankBranches');
  return groups;
}
function fcLoadOffline459(groups) {
  const wanted = Array.isArray(groups) && groups.length
    ? groups.filter((g) => FC_OFFLINE_GROUPS522[g])
    : (typeof groups === 'string' && FC_OFFLINE_GROUPS522[groups]
      ? [groups] : ['core', 'locations', 'bankBranches']);
  const p = (async () => {
    const results = await Promise.all(wanted.map(
      (g) => fcOfflineLoadGroup522(g)));
    const ok = results.every(Boolean);
    if (!ok) {
      const errs = wanted.map((g) => fcOfflineGroupState522(g).error)
        .filter(Boolean).join('; ');
      fcOfflineState459.error = 'Offline data not ready — ' + errs
        + '. Connect once to download the versioned data files; '
        + 'after that the exact cached copy works offline.';
    } else if (fcOfflineRefreshReady522()) {
      fcOfflineState459.error = '';
    }
    // Background manifest refresh never blocks the run.
    void fcOfflineManifestRefresh522();
    // Background-load remaining groups so later runs are ready.
    for (const g of ['core', 'locations', 'bankBranches']) {
      if (!wanted.includes(g)) void fcOfflineLoadGroup522(g);
    }
    return ok;
  })();
  fcOfflinePromise459 = p;
  return p;
}
// (v4.9.522) Reference drift: live page-data wins; fingerprint
// programme flags / PMT IDs+scores / cash type-46 IDs+keywords
// against offline reference and name changed sections exact.
function fcReferenceFingerprint522(root, programmeId) {
  const r = (root && (root.data || root)) || {};
  const programs = Array.isArray(r.programs) ? r.programs
    : (Array.isArray(r.programmes) ? r.programmes : []);
  const prog = programs.find((x) => Number(x && x.id)
    === Number(programmeId || 24)) || null;
  const flagKeys = ['is_nid_id_registration_enabled',
    'is_birth_id_registration_enabled', 'is_nominee_enabled',
    'is_family_member_enabled', 'is_cash_usage_enabled',
    'is_bank_enabled', 'is_mfs_enabled', 'pmt_status',
    'is_active', 'genders', 'marital_status'];
  const flags = {};
  if (prog) for (const k of flagKeys) {
    if (prog[k] !== undefined) flags[k] = prog[k];
  }
  const pmtRows = Array.isArray(r.pmt) ? r.pmt
    : (Array.isArray(r.PMTVariables) ? r.PMTVariables : []);
  const pmt = pmtRows.filter((q) => Number(q.id) !== 500).map((q) => [Number(q.id),
    (q.children || []).map((c) => [Number(c.id),
      c.score === undefined ? null : Number(c.score)])])
    .sort((a, b) => a[0] - b[0]);
  const lookups = Array.isArray(r.lookups) ? r.lookups
    : Object.entries(r.lookups || {}).flatMap(([t, rows]) =>
      (rows || []).map((x) => ({ ...x, type: Number(t) })));
  const cash = lookups.filter((x) => Number(x.type) === 46)
    .map((x) => [Number(x.id), String(x.keyword || '')])
    .sort((a, b) => a[0] - b[0]);
  return { flags, pmt, cash,
    text: JSON.stringify({ flags, pmt, cash }) };
}
function fcReferenceDrift522(root, programmeId) {
  const live = fcReferenceFingerprint522(root, programmeId);
  const ref = (typeof fcReference === 'function') ? fcReference() : null;
  const changed = [];
  if (!ref || !ref.programmes || !ref.programmes.length) {
    return { changed, live, statusText:
      'Reference drift not checked — offline core not ready.' };
  }
  const offProg = ref.programmes.find((x) => Number(x.id)
    === Number(programmeId || 24)) || null;
  if (offProg) {
    for (const k of ['is_nominee_enabled', 'is_family_member_enabled',
      'is_cash_usage_enabled', 'is_bank_enabled', 'is_mfs_enabled',
      'pmt_status', 'is_active']) {
      if (live.flags[k] !== undefined
          && Number(live.flags[k]) !== Number(offProg[k])) {
        changed.push('programme flags');
        break;
      }
    }
  }
  const offPmt = (ref.pmt || []).filter((q) => Number(q.id) !== 500).map((q) => [Number(q.id),
    (q.children || []).map((c) => [Number(c.id),
      c.score === undefined ? null : Number(c.score)])])
    .sort((a, b) => a[0] - b[0]);
  if (live.pmt.length && JSON.stringify(live.pmt)
      !== JSON.stringify(offPmt)) changed.push('PMT options/scores');
  const offCash = ((ref.lookups && ref.lookups['46']) || [])
    .map((x) => [Number(x.id), String(x.keyword || '')])
    .sort((a, b) => a[0] - b[0]);
  if (live.cash.length && JSON.stringify(live.cash)
      !== JSON.stringify(offCash)) changed.push('cash categories');
  const uniq = [...new Set(changed)];
  return { changed: uniq, live,
    statusText: uniq.length
      ? 'Reference updated from website: ' + uniq.join(', ')
        + ' changed — offline copy stale; live website data wins.'
      : 'Reference matches offline copy (programme/PMT/cash).' };
}
function fcSanitizePageData522(root) {
  const r = (root && (root.data || root)) || {};
  const pick = {};
  for (const k of ['programs', 'divisions', 'pmt', 'lookups']) {
    if (r[k] !== undefined) pick[k] = r[k];
  }
  let text = '';
  try { text = JSON.stringify(pick); } catch (_) { return null; }
  // Strip any user/auth/citizen carrier that rode inside sections.
  text = text.replace(/"(current_user|currentUser|user|authorization|cookie|token|access_token|refresh_token|password|secret|mobile|nid|brn|verification_number|date_of_birth)"\s*:\s*("(?:[^"\\]|\\.)*"|\{[^}]*\}|\[[^\]]*\]|[^,}\]]+)/gi,
    '"$1":null');
  try { return JSON.parse(text); } catch (_) { return null; }
}
// FC_BD_LOCATIONS_BEGIN
function fcBdLocations() {
  if (fcBdLocCache) return fcBdLocCache;
  if (!FC_LOC_ROWS) return { rows: [], byId: new Map(), children: new Map() };
  const rows = [], byId = new Map(), children = new Map();
  for (const a of FC_LOC_ROWS) {
    const r = { id: a[0], parent_id: a[1], type: a[2],
      location_type: a[3], name_bn: a[4], name_en: a[5],
      display_order: a[6] };
    rows.push(r); byId.set(r.id, r);
    const k = (r.parent_id || 0) + '|' + r.type;
    if (!children.has(k)) children.set(k, []);
    children.get(k).push(r);
  }
  for (const list of children.values()) {
    list.sort((a, b) => (a.display_order || 0) - (b.display_order || 0)
      || a.id - b.id);
  }
  fcBdLocCache = { rows, byId, children };
  return fcBdLocCache;
}
function fcBdLocById(id) {
  return fcBdLocations().byId.get(Number(id)) || null;
}
function fcBdLocChildren(parentId, type, locationType) {
  const list = fcBdLocations().children
    .get((Number(parentId) || 0) + '|' + type) || [];
  return locationType === undefined || locationType === null
    ? list.slice()
    : list.filter((r) => r.location_type === Number(locationType));
}
function fcBdLocNormName(v) {
  let s = String(v || '').normalize('NFC').trim().toLowerCase();
  s = s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));
  // Nukta variants: ড়/ঢ়/য় composed vs decomposed, য় vs য.
  s = s.replace(/ড়/g, 'ড\u09bc').replace(/ঢ়/g, 'ঢ\u09bc')
    .replace(/য়/g, 'য\u09bc');
  s = s.replace(/[\u200c\u200d]/g, '');
  s = s.replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim();
  // Address suffixes on NID back / hand text.
  s = s.replace(/ (বিভাগ|জেলা|উপজেলা|থানা|ইউনিয়ন|ইউনিয়ন|পৌরসভা|সিটি কর্পোরেশন|division|district|upazila|thana|union|pouroshava|paurashava|pourashava|municipality)$/u, '');
  if (s === 'nondolalpur' || s === 'nondolpur') s = 'nandalalpur';
  if (s === 'chattogram') s = 'chittagong';
  if (s === 'barisal') s = 'barishal';
  return s;
}
function fcBdLocResolve(parentId, type, name, locationType) {
  const want = fcBdLocNormName(name);
  if (!want) return null;
  const scoped = parentId
    ? fcBdLocChildren(parentId, type, locationType) : [];
  // Parent chosen: children of that parent only. A global
  // fallback refilled cleared descendants (Kushtia under
  // Dhaka) and made the division pick look unchanged.
  const pool = parentId ? scoped
    : fcBdLocations().rows.filter((r) => r.type === type
      && (locationType === undefined || locationType === null
        || r.location_type === Number(locationType)));
  const hits = pool.filter((r) => fcBdLocNormName(r.name_bn) === want
    || fcBdLocNormName(r.name_en) === want);
  if (hits.length === 1) return hits[0];
  if (hits.length > 1) {
    // Parent-scoped duplicates stay ambiguous; never guess.
    return scoped.length ? null : null;
  }
  if (type === 'ward' && parentId) {
    const m = want.match(/\d+/);
    if (m) {
      const n = Number(m[0]);
      const byNum = scoped.filter((r) => {
        const en = String(r.name_en || '').match(/\d+/);
        return (en && Number(en[0]) === n) || r.display_order === n;
      });
      if (byNum.length === 1) return byNum[0];
    }
  }
  return null;
}
// FC_BD_LOCATIONS_END
// FC_BHATA_REFERENCE_BEGIN
function fcReference() {
  if (fcRefCache) return fcRefCache;
  if (!FC_REF_DATA) return { version: FC_REF_VERSION, counts: FC_REF_COUNTS,
    programmes: [], applicationProgrammeIds: [], programmeFields: {},
    divisions: [], lookups: {}, pmt: [], mobileOperators: [],
    banks: [], mfs: [] };
  const d = FC_REF_DATA;
  const programmes = d.programmes.map(a => ({ id: a[0], name_en: a[1],
    name_bn: a[2], payment_cycle: a[3], is_active: a[4], genders: a[5],
    marital_status: a[6], scheme_code: a[7], is_nominee_enabled: a[8],
    is_family_member_enabled: a[9], is_cash_usage_enabled: a[10],
    is_bank_enabled: a[11], is_mfs_enabled: a[12], pmt_status: a[13] }));
  const programmeFields = {};
  for (const [pid, fields] of Object.entries(d.programmeFields)) {
    programmeFields[pid] = fields.map(a => ({ id: a[0], name_en: a[1],
      name_bn: a[2], type: a[3], display_order: a[4],
      values: a[5].map(v => ({ id: v[0], value_en: v[1], value_bn: v[2], value: v[3] })) }));
  }
  const lookups = {};
  for (const [t, rows] of Object.entries(d.lookups)) {
    lookups[t] = rows.map(a => ({ id: a[0], type: Number(t), value_en: a[1],
      value_bn: a[2], keyword: a[3], default: a[4] }));
  }
  const pmt = d.pmt.map(a => ({ id: a[0], name_en: a[1], name_bn: a[2],
    field_type: a[3], order_by: a[4],
    children: a[5].map(c => ({ id: c[0], parent_id: a[0], name_en: c[1],
      name_bn: c[2], score: c[3], order_by: c[4] })) }));
  fcRefCache = { version: FC_REF_VERSION, counts: FC_REF_COUNTS,
    programmes, applicationProgrammeIds: d.applicationProgrammeIds,
    programmeFields,
    divisions: d.divisions.map(a => ({ id: a[0], name_en: a[1], name_bn: a[2],
      code: a[3], children_count: a[4] })),
    lookups, pmt,
    mobileOperators: d.mobileOperators.map(a => ({ id: a[0], operator: a[1] })),
    banks: d.banks.map(a => ({ id: a[0], name_en: a[1], name_bn: a[2] })),
    mfs: d.mfs.map(a => ({ id: a[0], name_en: a[1], name_bn: a[2] })) };
  return fcRefCache;
}
function fcRefLookup(type) { return fcReference().lookups[String(type)] || []; }
function fcRefLookupById(type, id) {
  return fcRefLookup(type).find(x => x.id === Number(id)) || null;
}
function fcRefProgramme(id) {
  return fcReference().programmes.find(x => x.id === Number(id)) || null;
}
function fcRefProgrammeByName(name) {
  const want = String(name || '').trim().toLowerCase();
  if (!want) return null;
  return fcReference().programmes.find(x =>
    String(x.name_en || '').trim().toLowerCase() === want
    || String(x.name_bn || '').trim() === String(name || '').trim()) || null;
}
function fcRefProgrammeFields(id) {
  return fcReference().programmeFields[String(id)] || [];
}
function fcRefPmtQuestion(id) {
  return fcReference().pmt.find(x => x.id === Number(id)) || null;
}
function fcRefPmtOption(questionId, optionId) {
  const q = fcRefPmtQuestion(questionId);
  return q ? (q.children.find(x => x.id === Number(optionId)) || null) : null;
}
function fcRefBank(id) {
  return fcReference().banks.find(x => x.id === Number(id)) || null;
}
function fcRefMfs(id) {
  return fcReference().mfs.find(x => x.id === Number(id)) || null;
}
function fcRefMobileOperator(id) {
  return fcReference().mobileOperators.find(x => x.id === Number(id)) || null;
}

// FC_BHATA_REFERENCE_END
// FC_BHATA_BANK_BRANCHES_BEGIN
function fcBankBranches() {
  if (fcBankBranchCache) return fcBankBranchCache;
  if (!FC_BANK_BRANCH_ROWS) {
    return { rows: [], byId: new Map(), byBank: new Map() };
  }
  const rows = [], byId = new Map(), byBank = new Map();
  for (const a of FC_BANK_BRANCH_ROWS) {
    const row = { id: a[0], bank_id: a[1],
      district_id: a[2] || null, name_en: a[3], name_bn: a[4],
      name: a[4] || a[3] };
    rows.push(row); byId.set(row.id, row);
    if (!byBank.has(row.bank_id)) byBank.set(row.bank_id, []);
    byBank.get(row.bank_id).push(row);
  }
  fcBankBranchCache = { rows, byId, byBank };
  return fcBankBranchCache;
}
function fcBankBranchById(id) {
  return fcBankBranches().byId.get(Number(id)) || null;
}
function fcBankBranchesFor(bankId, districtId) {
  const list = fcBankBranches().byBank.get(Number(bankId)) || [];
  const dist = Number(districtId) || 0;
  if (!dist) return list.slice();
  const scoped = list.filter((r) => r.district_id === dist);
  return scoped.length ? scoped : list.slice();
}
function fcBankBranchDistricts(bankId) {
  const seen = new Set(), out = [];
  for (const r of fcBankBranchesFor(bankId)) {
    if (r.district_id && !seen.has(r.district_id)) {
      seen.add(r.district_id); out.push(r.district_id);
    }
  }
  return out.sort((a, b) => a - b);
}
function fcBankBranchNormName(v) {
  let s = String(v || '').normalize('NFC').toLowerCase()
    .replace(/branch|শাখা|bank|ব্যাংক|[-–—_.,()]/g, ' ')
    .replace(/\s+/g, ' ').trim();
  if (s === 'nondolalpur' || s === 'nondolpur') s = 'nandalalpur';
  if (s === 'নন্দলপুর') s = 'নন্দলালপুর';
  return s;
}
function fcBankBranchResolve(opts) {
  const o = opts || {};
  const bankId = Number(o.bankId) || 0;
  const branchId = Number(o.branchId) || 0;
  const districtId = Number(o.districtId) || 0;
  if (branchId) {
    const row = fcBankBranchById(branchId);
    if (!row) return null;
    if (bankId && row.bank_id !== bankId) return null;
    if (districtId && row.district_id && row.district_id !== districtId) {
      return null;
    }
    return row;
  }
  const names = (Array.isArray(o.names) ? o.names : [o.name])
    .map(fcBankBranchNormName).filter(Boolean);
  if (!names.length) return null;
  let pool = bankId ? fcBankBranchesFor(bankId)
    : fcBankBranches().rows;
  if (districtId) {
    const scoped = pool.filter((r) => r.district_id === districtId);
    if (scoped.length) pool = scoped;
  }
  for (const want of names) {
    const hits = pool.filter((r) =>
      fcBankBranchNormName(r.name_en) === want
      || fcBankBranchNormName(r.name_bn) === want);
    if (hits.length === 1) return hits[0];
    if (hits.length > 1) return null;
  }
  return null;
}
function fcBankSelectionForHead(head, opts) {
  const h = head || {}, o = opts || {};
  const bankId = Number(h.bank_name_id || h.bank_id
    || (typeof h.bank_name === 'number' ? h.bank_name : 0)) || 0;
  const branchId = Number(h.branch_name_id
    || (typeof h.branch_name === 'number' ? h.branch_name : 0)) || 0;
  const districtId = Number(h.bank_district_id) || 0;
  let row = fcBankBranchResolve({ bankId, branchId, districtId,
    names: [h.branch_name] });
  let defaulted = false;
  if (!row && !branchId && (!bankId || bankId === FC_BANK_DEFAULT.bank_id)
      && o.allowDefault !== false) {
    row = fcBankBranchById(FC_BANK_DEFAULT.branch_id);
    defaulted = true;
  }
  if (!row) return null;
  const bank = typeof fcRefBank === 'function'
    ? fcRefBank(row.bank_id) : null;
  return { bank_id: row.bank_id,
    bank_name: bank ? (bank.name_bn || bank.name_en) : '',
    bank_name_en: bank ? bank.name_en : '',
    bank_name_bn: bank ? bank.name_bn : '',
    branch_id: row.id, branch_name: row.name_bn || row.name_en,
    branch_name_en: row.name_en, branch_name_bn: row.name_bn,
    district_id: row.district_id || districtId || null,
    defaulted: defaulted || h.bank_defaulted === true };
}
function fcApplyBankSelectionToHead(head, opts) {
  if (!head || typeof head !== 'object') return null;
  const sel = fcBankSelectionForHead(head, opts);
  if (!sel) return null;
  head.account_type = 1;
  head.bank_name_id = sel.bank_id;
  if (sel.bank_name) head.bank_name = sel.bank_name;
  head.branch_name_id = sel.branch_id;
  head.branch_name = sel.branch_name;
  if (sel.district_id) {
    head.bank_district_id = sel.district_id;
    if (typeof fcBdLocById === 'function') {
      const dist = fcBdLocById(sel.district_id);
      if (dist && dist.type === 'district') {
        head.bank_district_name = dist.name_bn || dist.name_en || '';
        if (dist.parent_id) head.bank_division_id = dist.parent_id;
      }
    }
  }
  if (!Number(head.account_owner_id)) {
    head.account_owner_id = 142; // Myself / Self
    if (!head.account_owner) head.account_owner = 'নিজ';
  }
  if (sel.defaulted) head.bank_defaulted = true;
  return sel;
}
// FC_BHATA_BANK_BRANCHES_END
// FC_CHAPRA_PAYMENT_PROCESSORS_BEGIN
function fcChapraPaymentProcessors(locationIds) {
  if (!FC_CHAPRA_PAYMENT_PROCESSORS) return null;
  const ids = (Array.isArray(locationIds) ? locationIds : [locationIds])
    .map((v) => Number(v && typeof v === 'object'
      ? (v.id ?? v.location_id ?? v.value) : v))
    .filter((n) => Number.isFinite(n) && n > 0);
  for (const [ward, locationId] of Object.entries(
      FC_CHAPRA_PAYMENT_PROCESSORS.wards)) {
    if (!ids.includes(Number(locationId))) continue;
    return {
      area: FC_CHAPRA_PAYMENT_PROCESSORS.area,
      ward: Number(ward),
      location_id: Number(locationId),
      bank: FC_CHAPRA_PAYMENT_PROCESSORS.bank.map((r) => ({ ...r })),
      mfs: FC_CHAPRA_PAYMENT_PROCESSORS.mfs.map((r) => ({ ...r })),
    };
  }
  return null;
}
function fcChapraPaymentBanks(locationIds) {
  const hit = fcChapraPaymentProcessors(locationIds);
  return hit ? hit.bank.map((r) => ({
    id: r.id, name_bn: r.name_bn, name_en: r.name_en,
    name: r.name_bn || r.name_en, status: r.status,
    category: r.category, charge: r.charge,
  })) : null;
}
// FC_CHAPRA_PAYMENT_PROCESSORS_END

// (v4.9.464) Field-by-field compare (Atik: same website/panel
// value skip, blank/changed fill overwrite only changed, all
// fields not only name). Normalization is semantic only: trim +
// collapse spaces, Bangla digits, numeric string = number
// (short ids/amounts; 16+ digit NID/BRN stays exact string so
// precision can never merge two ids), true=1 / false=0, date
// formats YYYY-MM-DD = DD/MM/YYYY = DD-MM-YYYY = ISO date part,
// mobile 8801... = 01... . Empty = null/undefined/blank string;
// 0 is a real value, never empty. Name case is NOT folded: a
// corrected name case still overwrites.
function fcFieldEmpty464(v) {
  return v === undefined || v === null
    || (typeof v === 'string' && v.trim() === '');
}
function fcNormField464(v) {
  if (fcFieldEmpty464(v)) return '';
  if (typeof v === 'boolean') return v ? 'num:1' : 'num:0';
  if (Array.isArray(v)) return v.map(fcNormField464).join(',');
  if (typeof v === 'object') {
    return '{' + Object.keys(v).sort()
      .map((k) => k + ':' + fcNormField464(v[k])).join(',') + '}';
  }
  let s = String(v).trim().replace(/\s+/g, ' ')
    .replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
  const dm = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ].*)?$/)
    || (() => { const m = s.match(/^(\d{2})[\/-](\d{2})[\/-](\d{4})$/);
      return m ? [m[0], m[3], m[2], m[1]] : null; })();
  if (dm) return 'date:' + dm[1] + '-' + dm[2] + '-' + dm[3];
  const digits = s.replace(/[\s-]/g, '');
  if (/^\+?8801\d{9}$/.test(digits)) return 'mobile:0' + digits.slice(-10);
  if (/^01\d{9}$/.test(digits)) return 'mobile:' + digits;
  if (/^-?\d{1,15}(\.\d+)?$/.test(s)) return 'num:' + Number(s);
  return s;
}
function fcFieldSame464(a, b) {
  if (fcFieldEmpty464(a) && fcFieldEmpty464(b)) return true;
  if (fcFieldEmpty464(a) || fcFieldEmpty464(b)) return false;
  return fcNormField464(a) === fcNormField464(b);
}
// Compare every wanted field against the website object.
// same = skip, missing = website blank (fill), changed = both
// present but different (overwrite only that field).
function fcCompareFields464(want, got) {
  const out = { same: [], missing: [], changed: [] };
  for (const k of Object.keys(want || {})) {
    if (fcFieldEmpty464(want[k])) continue;
    if (!got || fcFieldEmpty464(got[k])) out.missing.push(k);
    else if (fcFieldSame464(want[k], got[k])) out.same.push(k);
    else out.changed.push(k);
  }
  return out;
}
// (v4.9.533, core-v12) Unified income, abroad-country, profession-alias,
// and gendered widow/widower helpers shared by sidepanel.js and inject.js.
const INCOME_ROLL_STEP = 5000;

function normalizeProfessionAlias(value) {
  const raw = value && typeof value === 'object'
    ? (value.value ?? value.id ?? value.label ?? value.name ?? '') : value;
  const text = String(raw ?? '').normalize('NFC').trim();
  if (!text) return '';
  const key = text.toLowerCase().replace(/[\s-]+/g, '_');
  if (PROFESSION_ALIASES[key]) return key;
  for (const def of Object.values(PROFESSION_ALIASES)) {
    if (text === def.label || text === def.label.split('/')[0].trim()
        || text.toLowerCase() === def.label.split('/')[1].trim().toLowerCase()) return def.value;
  }
  if (/non[-\s]?mpo|নন[-\s]?এমপিও|বেসরকারি.*শিক্ষক|private.*teacher|teacher.*private/i.test(text)) return 'private_non_mpo_teacher';
  if (/এমপিওভুক্ত|এমপিও.*শিক্ষক|\bmpo\b.*teacher|teacher.*\bmpo\b/i.test(text)) return 'mpo_teacher';
  if (/সরকারি.*শিক্ষক|government.*teacher|govt\.?.*teacher|teacher.*government/i.test(text)) return 'government_teacher';
  return '';
}
function professionAliasDef(value) {
  const alias = normalizeProfessionAlias(value);
  return alias ? PROFESSION_ALIASES[alias] : null;
}
function professionAliasIncomeMid(rec) {
  const def = rec ? professionAliasDef(rec.profession_alias) : null;
  return def ? def.income : 0;
}
function incomeForProfession(professionId) {
  const v = PROFESSION_INCOME[Number(professionId)];
  return v === undefined ? 0 : v;
}
function incomeRollStepFor(mid) {
  const m = Number(mid) || 0;
  if (m >= 1000000) return 50000;
  if (m >= 340000) return 20000;
  return INCOME_ROLL_STEP;
}
function incomeRangeFor(mid) {
  const m = Number(mid) || 0;
  if (m === 0) return { low: 0, high: 0 };
  const step = incomeRollStepFor(m);
  return {
    low: Math.round(m * (1 - INCOME_RANGE_PCT) / step) * step,
    high: Math.round(m * (1 + INCOME_RANGE_PCT) / step) * step
  };
}
function rollIncome(mid) {
  const r = incomeRangeFor(mid);
  if (r.low === r.high) return r.low;
  const step = incomeRollStepFor(mid);
  const steps = Math.round((r.high - r.low) / step);
  return r.low + Math.floor(Math.random() * (steps + 1)) * step;
}
function incomeGuessForProfession(professionId) {
  return rollIncome(incomeForProfession(professionId));
}
function isGuessedIncome(value, mid) {
  const r = incomeRangeFor(mid);
  if (!(Number(value) >= r.low && Number(value) <= r.high)) return false;
  if (Number(mid) >= 340000) return Number(value) % incomeRollStepFor(mid) === 0;
  return true;
}
function incomeForHeadProfession(professionId) {
  const v = HEAD_PROFESSION_INCOME[Number(professionId)];
  return v === undefined ? 0 : v;
}
function incomeGuessForHeadProfession(professionId) {
  return rollIncome(incomeForHeadProfession(professionId));
}
function incomeGuessForHeadDomestic() {
  return rollIncome(HEAD_DOMESTIC_INCOME);
}
function normalizeAbroadCountry(v) {
  if (v === undefined || v === null) return 'other';
  const raw = String(v).normalize('NFC').trim();
  if (!raw) return 'other';
  if (ABROAD_COUNTRY_INCOME[raw] !== undefined) return raw;
  const lower = raw.toLowerCase();
  const slug = lower.replace(/[\s-]+/g, '_');
  if (ABROAD_COUNTRY_INCOME[slug] !== undefined) return slug;
  for (const opt of ABROAD_COUNTRY_OPTIONS) {
    if (!opt || !opt.label) continue;
    const parts = opt.label.split('/').map((p) => p.trim());
    if (raw === opt.label || parts.some((p) => p === raw || p.toLowerCase() === lower)) {
      return opt.value;
    }
  }
  return 'other';
}
function abroadCountryIncomeMid(member) {
  if (!member || Number(member.is_abroad) !== 1) return 0;
  let ageYears = member.age;
  if (ageYears === null || ageYears === undefined || ageYears === '') {
    const y = String(member.dob || '').match(/(\d{4})/);
    ageYears = y ? new Date().getFullYear() - Number(y[1]) : null;
  }
  if (ageYears !== null && ageYears !== undefined && Number(ageYears) < 18) return 0;
  const key = normalizeAbroadCountry(member.abroad_country);
  const mid = ABROAD_COUNTRY_INCOME[key];
  return mid === undefined ? ABROAD_COUNTRY_INCOME.other : mid;
}
function maritalIdForGender(id, gender) {
  const n = Number(id);
  const s = String(gender ?? '').trim().toLowerCase();
  const female = s === 'female' || Number(gender) === 2 || Number(gender) === 24;
  const male = s === 'male' || Number(gender) === 1 || Number(gender) === 23;
  if (n === 103 && male) return 276;
  if (n === 276 && female) return 103;
  return id;
}

void fcLoadOffline459(['core']);

// (v4.9.535, core-v13) Expose shared core on globalThis/window without
// top-level const/let redeclaration errors when hot-reloaded over core-v11/v12.
const __fcCoreExports = {
  FC_CORE_VERSION, fcRealFamilyApplicationId469, FC_BANK_DEFAULT, FC_CHAPRA_WARDS, FC_URLS,
  FC_BD_LOC_VERSION, FC_BD_LOC_COUNTS, FC_REF_VERSION, FC_REF_COUNTS, FC_BANK_BRANCH_VERSION,
  FC_BANK_BRANCH_COUNTS, RELATION_OPTIONS, DOC_TYPE_OPTIONS, GENDER_OPTIONS, RELIGION_OPTIONS,
  AREA_TYPE_OPTIONS, ETHNIC_OPTIONS, PROFESSION_OPTIONS, LIVELIHOOD_OPTIONS, ABROAD_COUNTRY_OPTIONS,
  MARITAL_OPTIONS, HOME_COMBOS, WALL_ROOF_COMBOS, PMT_KITCHEN_OPTIONS, PMT_DINING_OPTIONS,
  PMT_LAND_OPTIONS, PMT_OWNERSHIP_OPTIONS, PMT_WATER_OPTIONS, PMT_LATRINE_OPTIONS, PMT_ELECTRICITY_OPTIONS,
  PMT_FUEL_OPTIONS, PMT_OCCUPATION_OPTIONS, PMT_LPG_OPTIONS, PMT_DIESEL_OPTIONS, PMT_REMITTANCE_OPTIONS,
  PMT_ABROAD_COUNT_OPTIONS, PMT_FLOOR_OPTIONS, PMT_WALL_OPTIONS, PMT_ROOF_OPTIONS, PMT_ASSET_OPTIONS,
  PMT_ROOMS_OPTIONS, PMT_ASSET_DEFAULT_IDS, PMT_PICK_DEFAULTS, PMT_SCORE_BY_OPTION, PMT_COUNT_OPTION,
  PMT_FIELD_QID, PMT_EDU_SCORE, PMT_OCCUPATION_AGRICULTURE_IDS, PMT_OCCUPATION_LABOUR_IDS, PMT_CALC_LABELS,
  PMT_CALC_REQUIRED, GOV_CARD_OPTIONS, FC_GOV_CARD_IDS524, fcGovCardDigits524, fcGovCardBool524,
  fcGovCardSelected524, fcGovCardProof524, fcGovCardReconcile524, fcGovCardExactDiff524, DISABILITY_TYPE_OPTIONS,
  MFS_PROVIDER_OPTIONS, HEALTH_OPTIONS, ACCOUNT_TYPE_OPTIONS, LOCATION_TYPE_OPTIONS, SUB_LOCATION_TYPE_OPTIONS,
  LITERACY_LABELS, CASH_USAGE_OPTIONS, EDUCATION_OPTIONS, PROFESSION_ALIASES, PROFESSION_INCOME,
  HEAD_PROFESSION_INCOME, RELIGION_ID_MAP, LIVELIHOOD_TO_HEAD_PROFESSION, HEAD_TO_LIVELIHOOD_PROFESSION, BENEFICIARY_STATUS_LABELS,
  APPLICATION_STATUS_LABELS, MARRIED_RELATIONS, GENDER_ID_MAP, MARRIED_RELATIONS_PANEL, ABROAD_COUNTRY_INCOME,
  RELATION_ID_MAP, ID_TO_RELATION_MAP, RELATION_GENDER_MAP, PMT_CALC_VALID, fcRecomputeDerivedTables461,
  fcApplyTables461, fcDobKeyValue, fcRecordIdValue, fcCanonicalIdentityId, fcRecordDocIsBrn,
  fcRecordAliasValues, fcRecordAliasConflict, fcHeadBrnAttempted522, fcSyncRecordAliases, fcDigits509,
  fcSyncDobAliases509, fcApplyHandIdentity509, fcApplyHandDocType509, fcApplyCorrectionBag509, fcApplyCorrectionsToRecord509,
  fcCanonicalIdValue, fcRecordRawId, fcRecordDobKey, fcRecordCanonicalId, fcHeadIdentityKey,
  fcPersonIdentityKey, fcMaskIdentityId, fcMergeDuplicatePerson, fcMobileDigits, fcPermanentMobileState,
  fcEnforceMobileMapping, fcFirstValidMaritalId, fcDisabilityState, fcSyncDisabilityKeys, fcTimestampMs,
  fcRelationKey508, fcPairNameKey508, fcPairNameMatch508, fcMaritalPairPlan508, fcAgeYears508,
  fcEnforceMemberPairMarital508, fcBlankMarital508, fcEnforceHeadSpouseInvariant, fcOrderMembers445, fcBenefitNotReceiving423,
  fcEnglishNameValid, fcEnglishNameGateErrors, FC_OFFLINE_BASE459, FC_OFFLINE_FILES522, FC_OFFLINE_GROUPS522,
  fcOfflineFilePromises522, fcOfflineGroupPromises522, fcOfflineGroupState522, fcOfflineFileState522, fcOfflineStatusText522,
  fcOfflineValidate522, fcOfflineApply522, fcOfflineLoadFile522, fcOfflineLoadGroup522, fcOfflineRefreshReady522,
  fcOfflineGroupsNeeded522, fcLoadOffline459, fcReferenceFingerprint522, fcReferenceDrift522, fcSanitizePageData522,
  fcBdLocations, fcBdLocById, fcBdLocChildren, fcBdLocNormName, fcBdLocResolve,
  fcReference, fcRefLookup, fcRefLookupById, fcRefProgramme, fcRefProgrammeByName,
  fcRefProgrammeFields, fcRefPmtQuestion, fcRefPmtOption, fcRefBank, fcRefMfs,
  fcRefMobileOperator, fcBankBranches, fcBankBranchById, fcBankBranchesFor, fcBankBranchDistricts,
  fcBankBranchNormName, fcBankBranchResolve, fcBankSelectionForHead, fcApplyBankSelectionToHead, fcChapraPaymentProcessors,
  fcChapraPaymentBanks, fcFieldEmpty464, fcNormField464, fcFieldSame464, fcCompareFields464,
  INCOME_ROLL_STEP, normalizeProfessionAlias, professionAliasDef, professionAliasIncomeMid, incomeForProfession,
  incomeRollStepFor, incomeRangeFor, rollIncome, incomeGuessForProfession, isGuessedIncome,
  incomeForHeadProfession, incomeGuessForHeadProfession, incomeGuessForHeadDomestic, normalizeAbroadCountry, abroadCountryIncomeMid,
  maritalIdForGender,
};
for (const __k of Object.keys(__fcCoreExports)) {
  try { G[__k] = __fcCoreExports[__k]; } catch (_) {}
}
try { Object.defineProperty(G, 'FC_CHAPRA_POST_CODE', { configurable: true, enumerable: true, get: () => FC_CHAPRA_POST_CODE, set: (val) => { FC_CHAPRA_POST_CODE = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'CASH_USAGE_CAP', { configurable: true, enumerable: true, get: () => CASH_USAGE_CAP, set: (val) => { CASH_USAGE_CAP = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'CASH_USAGE_OTHER_ID', { configurable: true, enumerable: true, get: () => CASH_USAGE_OTHER_ID, set: (val) => { CASH_USAGE_OTHER_ID = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'INCOME_RANGE_PCT', { configurable: true, enumerable: true, get: () => INCOME_RANGE_PCT, set: (val) => { INCOME_RANGE_PCT = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'HEAD_DOMESTIC_INCOME', { configurable: true, enumerable: true, get: () => HEAD_DOMESTIC_INCOME, set: (val) => { HEAD_DOMESTIC_INCOME = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'FC_LOC_ROWS', { configurable: true, enumerable: true, get: () => FC_LOC_ROWS, set: (val) => { FC_LOC_ROWS = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'FC_REF_DATA', { configurable: true, enumerable: true, get: () => FC_REF_DATA, set: (val) => { FC_REF_DATA = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'FC_BANK_BRANCH_ROWS', { configurable: true, enumerable: true, get: () => FC_BANK_BRANCH_ROWS, set: (val) => { FC_BANK_BRANCH_ROWS = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'FC_CHAPRA_PAYMENT_PROCESSORS', { configurable: true, enumerable: true, get: () => FC_CHAPRA_PAYMENT_PROCESSORS, set: (val) => { FC_CHAPRA_PAYMENT_PROCESSORS = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'fcOfflinePromise459', { configurable: true, enumerable: true, get: () => fcOfflinePromise459, set: (val) => { fcOfflinePromise459 = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'fcOfflineState459', { configurable: true, enumerable: true, get: () => fcOfflineState459, set: (val) => { fcOfflineState459 = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'fcBdLocCache', { configurable: true, enumerable: true, get: () => fcBdLocCache, set: (val) => { fcBdLocCache = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'fcRefCache', { configurable: true, enumerable: true, get: () => fcRefCache, set: (val) => { fcRefCache = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'fcBankBranchCache', { configurable: true, enumerable: true, get: () => fcBankBranchCache, set: (val) => { fcBankBranchCache = val; } }); } catch (_) {}
try { Object.defineProperty(G, 'fcOfflineManifestPromise522', { configurable: true, enumerable: true, get: () => fcOfflineManifestPromise522, set: (val) => { fcOfflineManifestPromise522 = val; } }); } catch (_) {}
})(typeof globalThis !== 'undefined' ? globalThis : window);

