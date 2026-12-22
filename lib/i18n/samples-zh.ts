import type { Locale } from "@/lib/i18n/config";
import { localizedText } from "@/lib/localized-text";
import type { SampleCook, SampleReview } from "@/lib/sample-cooks";

export function localizeCook(cook: SampleCook, locale: Locale): SampleCook {
  return {
    ...cook,
    specialty: localizedText(locale, cook.specialty, cook.specialtyZh),
    bio: localizedText(locale, cook.bio, cook.bioZh),
    dishes: cook.dishes.map((dish) => ({
      ...dish,
      name: localizedText(locale, dish.name, dish.nameZh),
    })),
  };
}

export function localizeReview(review: SampleReview, locale: Locale): SampleReview {
  return {
    ...review,
    comment: localizedText(locale, review.comment, review.commentZh),
  };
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
    Mediterranean: "地中海菜",
    "Middle Eastern": "中东菜",
    American: "美式菜",
    Other: "其他",
  };

  return labels[cuisine] ?? "";
}
