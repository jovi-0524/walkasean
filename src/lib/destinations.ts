import { enc } from "./site";

/** Destination cards, with the cover image each had on the old home page. */
export const DESTINATIONS: { name: string; image?: string; blurb?: string }[] = [
	{ name: "胡志明", image: "eaf8a1b8-0910-4759-baf5-9dfcf1131ca1.jpg", blurb: "南越最熱鬧的城市" },
	{ name: "河內", image: "c320610a-d2ba-4cd6-89cb-573515382fc2.jpg", blurb: "千年古都與三十六古街" },
	{ name: "峴港", image: "994d9cfa-90bc-4fc7-b27e-99943e3849af.jpg", blurb: "海灘與巴拿山" },
	{ name: "會安", image: "5dee5c7a-5c2e-4c8e-9533-11d2080f16d2.jpg", blurb: "燈籠古鎮" },
	{ name: "沙壩", image: "808357e5-b416-4db8-9f3c-f3a0552b4b62.jpg", blurb: "梯田與高山民族" },
	{ name: "富國島", image: "67f699b4-974f-4f03-ad71-760416e8e8f3.jpg", blurb: "南方度假海島" },
	{ name: "芽莊", image: "49165b9c-89d5-4636-912f-2f50ccd01185.jpg", blurb: "海岸度假勝地" },
	{ name: "下龍灣", image: "17658556-b039-49db-a6b4-e7a783d97c10.jpg", blurb: "世界自然遺產" },
	{ name: "頭頓", image: "dia-diem-du-lich-vung-tau-1.jpg", blurb: "胡志明近郊海灘" },
	{ name: "大叻", image: "103239935_1014938312279356_7954245788622820357_n.jpg", blurb: "山城咖啡與花園" },
	{ name: "美奈", image: "vne-phanthietmuine3-leonov-o-1-7477-4444-1590571527.jpg", blurb: "沙丘與海風" },
	{ name: "肯特", image: "dia-diem-du-lich-can-tho-2020-cho-noi-cai-rang.jpg", blurb: "湄公河水上市場" },
];

export const HERO_IMAGE = "vietnam-7427068_1920.jpg";
export const DISCOVER_IMAGE = "person-5843476_1280.jpg";

export const destinationUrl = (name: string) => `/listing-locations/${enc(name)}/`;

export const LISTING_CATEGORIES: { label: string; slug: string; blurb: string }[] = [
	{ label: "美食", slug: "restaurant", blurb: "在地小吃、咖啡廳與餐廳" },
	{ label: "旅館", slug: "hotels", blurb: "飯店、渡假村與住宿" },
	{ label: "行程", slug: "real-estate", blurb: "交通、包車與行程安排" },
	{ label: "生活", slug: "life", blurb: "換匯、電話卡與生活資訊" },
	{ label: "活動", slug: "support-service", blurb: "體驗活動與在地服務" },
];
