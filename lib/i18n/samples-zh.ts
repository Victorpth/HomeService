import type { Locale } from "@/lib/i18n/config";
import type { SampleCook, SampleReview } from "@/lib/sample-cooks";

type CookZh = {
  specialty: string;
  bio: string;
  dishes: Record<string, string>;
};

const cooksZh: Record<string, CookZh> = {
  "demo-anika": {
    specialty: "小桌黄油鸡",
    bio: "这是演示厨师。我做真实资料里的印度菜，方便主人在展示时预约。",
    dishes: { "Butter chicken": "黄油鸡", "Lamb biryani": "羊肉比尔亚尼", "Palak paneer": "菠菜奶酪" },
  },
  camille: {
    specialty: "时令法国菜",
    bio: "我教了三十年历史，去年春天退休。从十二岁起就为家人做饭，现在又喜欢满桌的人。",
    dishes: {
      "Herb roast chicken": "香草烤鸡",
      "Sole meunière": "黄油煎鳎鱼",
      "Ratatouille tart": "普罗旺斯炖菜挞",
    },
  },
  marco: {
    specialty: "手工意面",
    bio: "我是建筑系学生。从小周日在家做意面，不在工作室的晚上会为主人做饭。",
    dishes: {
      "Tagliatelle al ragù": "肉酱宽面",
      "Osso buco": "炖小牛膝",
      "Lemon ricotta ravioli": "柠檬乳清饺",
    },
  },
  aiko: {
    specialty: "家常日本菜",
    bio: "白天我在书店工作。离开东京八年后，我一直在家做日本菜，多半是留给留下来吃饭的朋友。",
    dishes: {
      "Miso glazed salmon": "味噌三文鱼",
      "Chicken karaage": "日式炸鸡",
      "Vegetable donburi": "蔬菜盖饭",
    },
  },
  sofia: {
    specialty: "家庭墨西哥菜",
    bio: "我是护士，休息日做饭。祖母在墨西哥城教会我，我仍按她的菜谱来。",
    dishes: {
      "Slow-cooked pork tacos": "慢炖猪肉塔可",
      "Chicken mole": "巧克力酱鸡",
      "Street-style elote": "街头玉米",
    },
  },
  rami: {
    specialty: "家庭黎巴嫩菜",
    bio: "我是工程系学生。父母每个周日都做饭，我够得着台面就开始帮忙。课余时间我做饭。",
    dishes: {
      "Grilled lamb kofta": "烤羊肉丸",
      "Fish sayadieh": "香料鱼饭",
      "Mezze and fattoush": "小菜与 fattoush 沙拉",
    },
  },
  linh: {
    specialty: "家常越南菜",
    bio: "我学平面设计。十六岁起认真做饭，那时放学后开始给弟弟做晚饭。",
    dishes: {
      "Caramel pork": "焦糖猪肉",
      "Beef pho": "牛肉河粉",
      "Fresh summer rolls": "鲜春卷",
    },
  },
  priya: {
    specialty: "北印度家常菜",
    bio: "我两年前从药房退休。大半辈子每天做饭，后来想念有人可以喂。",
    dishes: { "Butter chicken": "黄油鸡", "Lamb biryani": "羊肉比尔亚尼", "Palak paneer": "菠菜奶酪" },
  },
  niran: {
    specialty: "曼谷家常菜",
    bio: "我一周有四晚在餐厅端盘子。其余日子我上门为主人做饭。我在曼谷母亲的厨房学会，一直没有停。",
    dishes: {
      "Green curry": "绿咖喱",
      "Pad thai": "泰式炒河粉",
      "Mango and sticky rice": "芒果糯米饭",
    },
  },
  helene: {
    specialty: "经典小馆菜",
    bio: "我在餐厅厨房待了十五年，后来改去别人家里做饭。我喜欢更安静的节奏，也能见到吃饭的人。",
    dishes: {
      "Duck confit": "油封鸭",
      "Onion soup": "洋葱汤",
      "Beef bourguignon": "勃艮第牛肉",
    },
  },
  giulia: {
    specialty: "罗马家常菜",
    bio: "我在读文学。小时候在罗马，做饭是我专心的方式，现在空闲的晚上仍是这样。",
    dishes: {
      "Cacio e pepe": "奶酪黑胡椒面",
      Saltimbocca: "意式煎小牛肉",
      "Seafood risotto": "海鲜烩饭",
    },
  },
  yuna: {
    specialty: "首尔家常菜",
    bio: "我是音乐学生。到这里后开始为自己做饭，后来成了一周里最期待的部分。",
    dishes: { Bibimbap: "石锅拌饭", Bulgogi: "韩式烤牛肉", "Kimchi stew": "泡菜汤" },
  },
  elena: {
    specialty: "海岛希腊菜",
    bio: "我以前开过小咖啡馆。关掉之后，我改去家里为家庭做饭。希腊菜是我最熟的。",
    dishes: {
      Moussaka: "慕沙卡",
      "Chicken souvlaki": "鸡肉串",
      "Grilled sea bream": "烤鲷鱼",
    },
  },
  diego: {
    specialty: "西班牙家庭菜",
    bio: "我在葡萄酒商店工作。十几岁起周日帮父亲做西班牙菜，现在仍用同样的做法。",
    dishes: {
      "Seafood paella": "海鲜饭",
      "Tortilla española": "西班牙土豆饼",
      "Gambas al ajillo": "蒜香虾",
    },
  },
  amira: {
    specialty: "摩洛哥家常菜",
    bio: "我快读完生物学位。从小和母亲一起做饭，课余时间接预约。",
    dishes: {
      "Chicken tagine": "鸡肉塔吉锅",
      "Couscous royal": "皇家库斯库斯",
      "Vegetable pastilla": "蔬菜馅饼",
    },
  },
  mei: {
    specialty: "四川家常菜",
    bio: "我是翻译，在家工作。一天结束后我就做饭。跟父亲学会，已经做了二十年。",
    dishes: {
      "Mapo tofu": "麻婆豆腐",
      "Pork dumplings": "猪肉饺子",
      "Soy-braised pork": "红烧肉",
    },
  },
  emre: {
    specialty: "安纳托利亚菜",
    bio: "早上我开货车送货，晚上做饭。从小围着烤架长大，大约五年前开始为别人做饭。",
    dishes: {
      "Adana kebab": "阿达纳烤肉",
      Manti: "土耳其饺子",
      "Grilled sea bass": "烤鲈鱼",
    },
  },
  ines: {
    specialty: "秘鲁家常菜",
    bio: "我在读酒店管理。从能站在姨妈厨房的椅子上就开始做饭，现在想继续在别人家里做。",
    dishes: {
      "Lomo saltado": "秘鲁炒牛肉",
      Ceviche: "酸橘汁腌鱼",
      "Ají de gallina": "黄辣椒鸡",
    },
  },
  sara: {
    specialty: "埃塞俄比亚家常菜",
    bio: "我从小学教师岗位退休。多年来为朋友做埃塞俄比亚菜，现在终于有时间好好做。",
    dishes: { "Doro wat": "辣炖鸡", "Misir wat": "红扁豆炖菜", Kitfo: "埃塞俄比亚牛肉末" },
  },
};

const reviewsZh: Record<string, string> = {
  "emma-camille": "Camille 为我父母的结婚纪念日做饭。鸡肉正好，厨房也收拾干净了。",
  "noah-camille": "安静又准确。香草的味道像那天早上的市场。",
  "james-marco": "意面像他家里的周日午餐。客人还问了菜谱。",
  "claire-marco": "分量足，晚上也轻松。工作日我还会再约他。",
  "priya-aiko": "三文鱼很细，桌子也布置得用心。安静而漂亮的一餐。",
  "hugo-aiko": "Aiko 在我们的小厨房里做事不慌。每一盘都平衡。",
  "lucas-sofia": "塔可是整晚的中心。Sofia 让房间像在庆祝。",
  "maya-sofia": "明亮的家常菜，人也温暖。适合在家和朋友分享。",
  "lea-rami": "烤肉丸有炭火味，小菜让整桌人都在说话。",
  "omar-linh": "焦糖猪肉亮泽又平衡。Linh 在我们厨房里安静地做事。",
  "chloe-priya": "黄油鸡分量足，米饭也真的像家里做的。",
  "theo-niran": "绿咖喱香而不重。我们为朋友订了这一晚。",
  "julien-helene": "勃艮第牛肉像慢炖出来的，Hélène 让晚上很轻松。",
  "nina-giulia": "奶酪黑胡椒面正是我们想在家吃的。简单又大方。",
  "adam-yuna": "烤牛肉甜咸刚好，桌子也被照顾到了。",
  "marc-elena": "慕沙卡很暖胃。Elena 在小厨房里做事很稳。",
  "paul-diego": "海鲜饭让公寓充满藏红花香。客人一直坐在桌边。",
  "lina-amira": "塔吉锅很香，库斯库斯够一顿长晚餐。",
  "antoine-mei": "麻婆豆腐有辣，但没有盖住味道。是家常，不是餐厅那种张扬。",
  "sophie-emre": "烤肉焦香多汁。Emre 把厨房恢复成原来的样子。",
  "david-ines": "酸橘汁腌鱼很清亮，炒牛肉让晚上像过节。",
  "louise-sara": "我们用英吉拉饼吃饭，一直聊着。Sara 的辣炖鸡是中心。",
  "hugo-camille": "她先问了过敏。鸡肉和香草是当晚最好的部分。",
  "ines-marco": "意面简单，调味正好。Marco 离开时厨房比来时更干净。",
  "lucas-aiko": "米饭亮泽，鱼的火候也对。做事安静，盘子大方。",
  "maya-sofia-2": "塔可明亮，也不腻。Sofia 让晚上一直往前走。",
  "yanis-rami": "小菜一波波上来。我们在桌边坐得比计划更久。",
  "claire-linh": "猪肉亮泽，香草新鲜。Linh 上菜时会讲每一盘。",
  "mehdi-priya": "黄油鸡对孩子够温和，味道仍然足。",
  "alice-niran": "咖喱很香，米饭够六个人。Niran 在忙乱的厨房里很稳。",
  "oscar-helene": "牛肉炖了好几个小时。Hélène 让家庭晚餐被好好照顾。",
  "jade-giulia": "意面胡椒味足，分量也够。Giulia 一边等水开一边聊天。",
  "kenji-yuna": "烤牛肉边缘带甜。我们还没注意，Yuna 已经摆好桌子。",
  "fatima-elena": "慕沙卡温暖，香草味重。Elena 做事不催我们。",
  "tom-diego": "海鲜饭有海边的味道。Diego 盯着米饭，而不是时钟。",
  "nora-amira": "塔吉锅很香，库斯库斯够大家吃两次。",
  "leo-mei": "麻婆豆腐辣得干净。Mei 开火前先问我们要多辣。",
  "camille-emre": "烤痕均匀，面包是热的。没人开口，Emre 已经把剩菜装好。",
  "hugo-ines": "酸橘汁腌鱼又利又凉。Inès 把工作日晚上变成了小聚会。",
  "amina-sara": "辣炖鸡深而慢。Sara 教我们怎么配英吉拉饼吃。",
  "lea-anika": "黄油鸡就是家里的味道。Anika 把厨房收拾干净了。",
  "samir-anika": "米饭分量足，酱也不太甜。四个人很好分。",
};

export function localizeCook(cook: SampleCook, locale: Locale): SampleCook {
  if (locale !== "zh") {
    return cook;
  }

  const translated = cooksZh[cook.id];
  if (!translated) {
    return cook;
  }

  return {
    ...cook,
    specialty: translated.specialty,
    bio: translated.bio,
    dishes: cook.dishes.map((dish) => ({
      ...dish,
      name: translated.dishes[dish.name] ?? dish.name,
    })),
  };
}

export function localizeReview(review: SampleReview, locale: Locale): SampleReview {
  if (locale !== "zh") {
    return review;
  }

  return { ...review, comment: reviewsZh[review.id] ?? review.comment };
}

export function cuisineSearchText(cuisine: string) {
  const labels: Record<string, string> = {
    Indian: "印度菜",
    French: "法国菜",
    Italian: "意大利菜",
    Japanese: "日本菜",
    Mexican: "墨西哥菜",
    Lebanese: "黎巴嫩菜",
    Vietnamese: "越南菜",
    Thai: "泰国菜",
    Korean: "韩国菜",
    Greek: "希腊菜",
    Spanish: "西班牙菜",
    Moroccan: "摩洛哥菜",
    Chinese: "中国菜",
    Turkish: "土耳其菜",
    Peruvian: "秘鲁菜",
    Ethiopian: "埃塞俄比亚菜",
  };

  return labels[cuisine] ?? "";
}
