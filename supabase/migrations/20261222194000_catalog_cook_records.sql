-- Homepage example cooks, dishes, and reviews now live in the database.
-- Calendar availability for these example cooks stays in the app.

alter table public.catalog_cooks
  add column if not exists cuisine text,
  add column if not exists zone text,
  add column if not exists specialty text,
  add column if not exists specialty_zh text,
  add column if not exists bio text,
  add column if not exists bio_zh text,
  add column if not exists rating numeric(2, 1),
  add column if not exists completed_orders integer,
  add column if not exists sort_order smallint;

update public.catalog_cooks
set
  cuisine = 'Indian',
  zone = 'Paris',
  specialty = 'Butter chicken for a small table',
  specialty_zh = '小桌黄油鸡',
  bio = 'This is the demo cook. I cook the Indian dishes from my real profile, so a host can book me during the presentation.',
  bio_zh = '这是演示厨师。我做真实资料里的印度菜，方便主人在展示时预约。',
  rating = 4.5,
  completed_orders = 18,
  sort_order = 1
where sample_key = 'demo-anika';

update public.catalog_cooks
set
  cuisine = 'French',
  zone = 'Paris',
  specialty = 'Seasonal French cooking',
  specialty_zh = '时令法国菜',
  bio = 'I taught history for thirty years and retired last spring. I have cooked for my family since I was twelve, and I like having a full table again.',
  bio_zh = '我教了三十年历史，去年春天退休。从十二岁起就为家人做饭，现在又喜欢满桌的人。',
  rating = 4.8,
  completed_orders = 62,
  sort_order = 2
where sample_key = 'camille';

update public.catalog_cooks
set
  cuisine = 'Italian',
  zone = 'Paris',
  specialty = 'Handmade pasta',
  specialty_zh = '手工意面',
  bio = 'I am a student in architecture. I grew up making pasta on Sundays, and I cook for hosts on the evenings I am not in the studio.',
  bio_zh = '我是建筑系学生。从小周日在家做意面，不在工作室的晚上会为主人做饭。',
  rating = 4.6,
  completed_orders = 51,
  sort_order = 3
where sample_key = 'marco';

update public.catalog_cooks
set
  cuisine = 'Japanese',
  zone = 'Paris',
  specialty = 'Home-style Japanese',
  specialty_zh = '家常日本菜',
  bio = 'I work in a bookshop during the day. I have cooked Japanese food at home since I left Tokyo eight years ago, mostly for friends who ask to stay for dinner.',
  bio_zh = '白天我在书店工作。离开东京八年后，我一直在家做日本菜，多半是留给留下来吃饭的朋友。',
  rating = 4.7,
  completed_orders = 34,
  sort_order = 4
where sample_key = 'aiko';

update public.catalog_cooks
set
  cuisine = 'Mexican',
  zone = 'Paris',
  specialty = 'Family Mexican cooking',
  specialty_zh = '家庭墨西哥菜',
  bio = 'I am a nurse, and I cook on my days off. My grandmother taught me in Mexico City, and I still follow her recipes.',
  bio_zh = '我是护士，休息日做饭。祖母在墨西哥城教会我，我仍按她的菜谱来。',
  rating = 4.4,
  completed_orders = 44,
  sort_order = 5
where sample_key = 'sofia';

update public.catalog_cooks
set
  cuisine = 'Lebanese',
  zone = 'Lyon',
  specialty = 'Family Lebanese cooking',
  specialty_zh = '家庭黎巴嫩菜',
  bio = 'I am an engineering student. My parents cooked every Sunday, and I started helping as soon as I could reach the counter. I cook between classes.',
  bio_zh = '我是工程系学生。父母每个周日都做饭，我够得着台面就开始帮忙。课余时间我做饭。',
  rating = 4.6,
  completed_orders = 41,
  sort_order = 6
where sample_key = 'rami';

update public.catalog_cooks
set
  cuisine = 'Vietnamese',
  zone = 'Lyon',
  specialty = 'Home-style Vietnamese',
  specialty_zh = '家常越南菜',
  bio = 'I study graphic design. I have been serious about cooking since I was sixteen, when I started making dinner for my brother after school.',
  bio_zh = '我学平面设计。十六岁起认真做饭，那时放学后开始给弟弟做晚饭。',
  rating = 4.8,
  completed_orders = 27,
  sort_order = 7
where sample_key = 'linh';

update public.catalog_cooks
set
  cuisine = 'Indian',
  zone = 'Lyon',
  specialty = 'North Indian home cooking',
  specialty_zh = '北印度家常菜',
  bio = 'I retired from the pharmacy two years ago. I have cooked every day for most of my life, and I missed having people to feed.',
  bio_zh = '我两年前从药房退休。大半辈子每天做饭，后来想念有人可以喂。',
  rating = 4.2,
  completed_orders = 39,
  sort_order = 8
where sample_key = 'priya';

update public.catalog_cooks
set
  cuisine = 'Thai',
  zone = 'Lyon',
  specialty = 'Bangkok home cooking',
  specialty_zh = '曼谷家常菜',
  bio = 'I wait tables four nights a week. On the other days I cook at home for hosts. I learned in my mother''s kitchen in Bangkok and never really stopped.',
  bio_zh = '我一周有四晚在餐厅端盘子。其余日子我上门为主人做饭。我在曼谷母亲的厨房学会，一直没有停。',
  rating = 4.7,
  completed_orders = 23,
  sort_order = 9
where sample_key = 'niran';

update public.catalog_cooks
set
  cuisine = 'French',
  zone = 'Paris',
  specialty = 'Classic bistro cooking',
  specialty_zh = '经典小馆菜',
  bio = 'I spent fifteen years in restaurant kitchens and left to cook in people''s homes. I like the quieter pace, and the fact that I meet the people who eat.',
  bio_zh = '我在餐厅厨房待了十五年，后来改去别人家里做饭。我喜欢更安静的节奏，也能见到吃饭的人。',
  rating = 4.9,
  completed_orders = 48,
  sort_order = 10
where sample_key = 'helene';

update public.catalog_cooks
set
  cuisine = 'Italian',
  zone = 'Paris',
  specialty = 'Roman home cooking',
  specialty_zh = '罗马家常菜',
  bio = 'I am studying literature. Cooking is how I paid attention as a child in Rome, and it is still how I spend a free evening.',
  bio_zh = '我在读文学。小时候在罗马，做饭是我专心的方式，现在空闲的晚上仍是这样。',
  rating = 4.3,
  completed_orders = 36,
  sort_order = 11
where sample_key = 'giulia';

update public.catalog_cooks
set
  cuisine = 'Korean',
  zone = 'Bordeaux',
  specialty = 'Seoul home cooking',
  specialty_zh = '首尔家常菜',
  bio = 'I am a music student. I started cooking for myself when I arrived here, and it turned into the part of the week I look forward to.',
  bio_zh = '我是音乐学生。到这里后开始为自己做饭，后来成了一周里最期待的部分。',
  rating = 4.5,
  completed_orders = 29,
  sort_order = 12
where sample_key = 'yuna';

update public.catalog_cooks
set
  cuisine = 'Greek',
  zone = 'Bordeaux',
  specialty = 'Island Greek cooking',
  specialty_zh = '海岛希腊菜',
  bio = 'I used to run a small café. I closed it, and I now cook for families at home. Greek food is what I know by heart.',
  bio_zh = '我以前开过小咖啡馆。关掉之后，我改去家里为家庭做饭。希腊菜是我最熟的。',
  rating = 4.8,
  completed_orders = 33,
  sort_order = 13
where sample_key = 'elena';

update public.catalog_cooks
set
  cuisine = 'Spanish',
  zone = 'Bordeaux',
  specialty = 'Spanish family cooking',
  specialty_zh = '西班牙家庭菜',
  bio = 'I work in a wine shop. I have cooked Spanish food since I was a teenager helping my father on Sundays, and I still do it the same way.',
  bio_zh = '我在葡萄酒商店工作。十几岁起周日帮父亲做西班牙菜，现在仍用同样的做法。',
  rating = 4.4,
  completed_orders = 31,
  sort_order = 14
where sample_key = 'diego';

update public.catalog_cooks
set
  cuisine = 'Moroccan',
  zone = 'Bordeaux',
  specialty = 'Moroccan home cooking',
  specialty_zh = '摩洛哥家常菜',
  bio = 'I am finishing a degree in biology. I have cooked with my mother since I was small, and I take bookings around my classes.',
  bio_zh = '我快读完生物学位。从小和母亲一起做饭，课余时间接预约。',
  rating = 4.6,
  completed_orders = 26,
  sort_order = 15
where sample_key = 'amira';

update public.catalog_cooks
set
  cuisine = 'Chinese',
  zone = 'Lille',
  specialty = 'Sichuan home cooking',
  specialty_zh = '四川家常菜',
  bio = 'I am a translator, and I work from home. Cooking is what I do when the day is done. I learned from my father and have kept going for twenty years.',
  bio_zh = '我是翻译，在家工作。一天结束后我就做饭。跟父亲学会，已经做了二十年。',
  rating = 4.7,
  completed_orders = 38,
  sort_order = 16
where sample_key = 'mei';

update public.catalog_cooks
set
  cuisine = 'Turkish',
  zone = 'Lille',
  specialty = 'Anatolian cooking',
  specialty_zh = '安纳托利亚菜',
  bio = 'I drive a delivery van in the morning. In the evening I cook. I grew up around a grill and started cooking for other people about five years ago.',
  bio_zh = '早上我开货车送货，晚上做饭。从小围着烤架长大，大约五年前开始为别人做饭。',
  rating = 4.3,
  completed_orders = 22,
  sort_order = 17
where sample_key = 'emre';

update public.catalog_cooks
set
  cuisine = 'Peruvian',
  zone = 'Lille',
  specialty = 'Peruvian home cooking',
  specialty_zh = '秘鲁家常菜',
  bio = 'I am a student in hospitality. I have cooked since I could stand on a chair in my aunt''s kitchen, and I want to keep doing it in people''s homes.',
  bio_zh = '我在读酒店管理。从能站在姨妈厨房的椅子上就开始做饭，现在想继续在别人家里做。',
  rating = 4.9,
  completed_orders = 19,
  sort_order = 18
where sample_key = 'ines';

update public.catalog_cooks
set
  cuisine = 'Ethiopian',
  zone = 'Lille',
  specialty = 'Ethiopian home cooking',
  specialty_zh = '埃塞俄比亚家常菜',
  bio = 'I am retired from teaching primary school. I have cooked Ethiopian food for friends for years, and I finally have the time to do it properly.',
  bio_zh = '我从小学教师岗位退休。多年来为朋友做埃塞俄比亚菜，现在终于有时间好好做。',
  rating = 4.2,
  completed_orders = 17,
  sort_order = 19
where sample_key = 'sara';

alter table public.catalog_cooks
  alter column cuisine set not null,
  alter column zone set not null,
  alter column specialty set not null,
  alter column specialty_zh set not null,
  alter column bio set not null,
  alter column bio_zh set not null,
  alter column rating set not null,
  alter column completed_orders set not null,
  alter column sort_order set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'catalog_cooks_cuisine_check'
      and conrelid = 'public.catalog_cooks'::regclass
  ) then
    alter table public.catalog_cooks
      add constraint catalog_cooks_cuisine_check
      check (cuisine in (
        'Indian', 'French', 'Italian', 'Japanese', 'Mexican', 'Lebanese',
        'Vietnamese', 'Thai', 'Korean', 'Greek', 'Spanish', 'Moroccan',
        'Chinese', 'Turkish', 'Peruvian', 'Ethiopian'
      ));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'catalog_cooks_zone_check'
      and conrelid = 'public.catalog_cooks'::regclass
  ) then
    alter table public.catalog_cooks
      add constraint catalog_cooks_zone_check
      check (zone in ('Paris', 'Lyon', 'Bordeaux', 'Lille'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'catalog_cooks_specialty_check'
      and conrelid = 'public.catalog_cooks'::regclass
  ) then
    alter table public.catalog_cooks
      add constraint catalog_cooks_specialty_check
      check (char_length(btrim(specialty)) between 2 and 120);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'catalog_cooks_specialty_zh_check'
      and conrelid = 'public.catalog_cooks'::regclass
  ) then
    alter table public.catalog_cooks
      add constraint catalog_cooks_specialty_zh_check
      check (char_length(btrim(specialty_zh)) between 2 and 120);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'catalog_cooks_bio_check'
      and conrelid = 'public.catalog_cooks'::regclass
  ) then
    alter table public.catalog_cooks
      add constraint catalog_cooks_bio_check
      check (char_length(btrim(bio)) between 20 and 1000);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'catalog_cooks_bio_zh_check'
      and conrelid = 'public.catalog_cooks'::regclass
  ) then
    alter table public.catalog_cooks
      add constraint catalog_cooks_bio_zh_check
      check (char_length(btrim(bio_zh)) between 20 and 1000);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'catalog_cooks_rating_check'
      and conrelid = 'public.catalog_cooks'::regclass
  ) then
    alter table public.catalog_cooks
      add constraint catalog_cooks_rating_check
      check (rating between 0 and 5);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'catalog_cooks_orders_check'
      and conrelid = 'public.catalog_cooks'::regclass
  ) then
    alter table public.catalog_cooks
      add constraint catalog_cooks_orders_check
      check (completed_orders >= 0);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'catalog_cooks_sort_check'
      and conrelid = 'public.catalog_cooks'::regclass
  ) then
    alter table public.catalog_cooks
      add constraint catalog_cooks_sort_check
      check (sort_order between 1 and 1000);
  end if;
end $$;

create index if not exists catalog_cooks_zone_idx
  on public.catalog_cooks (zone);

create index if not exists catalog_cooks_cuisine_idx
  on public.catalog_cooks (cuisine);

create index if not exists catalog_cooks_zone_rating_idx
  on public.catalog_cooks (zone, rating desc, completed_orders desc);

create table if not exists public.catalog_dishes (
  id uuid primary key default gen_random_uuid(),
  catalog_key text not null references public.catalog_cooks (sample_key) on delete cascade,
  name text not null,
  name_zh text not null,
  price_eur integer not null,
  photo text not null,
  sort_order smallint not null,
  constraint catalog_dishes_name_check
    check (char_length(btrim(name)) between 2 and 80),
  constraint catalog_dishes_name_zh_check
    check (char_length(btrim(name_zh)) between 2 and 80),
  constraint catalog_dishes_price_check
    check (price_eur between 1 and 10000),
  constraint catalog_dishes_photo_check
    check (photo ~ '^/samples/[a-z0-9-]+\.jpg$'),
  constraint catalog_dishes_sort_check
    check (sort_order between 1 and 40),
  constraint catalog_dishes_cook_name_key unique (catalog_key, name)
);

create index if not exists catalog_dishes_catalog_key_idx
  on public.catalog_dishes (catalog_key, sort_order);

alter table public.catalog_dishes enable row level security;

revoke all on table public.catalog_dishes from public, anon, authenticated;
grant select on table public.catalog_dishes to anon, authenticated;

drop policy if exists "anyone reads catalog dishes" on public.catalog_dishes;
create policy "anyone reads catalog dishes"
  on public.catalog_dishes
  for select
  to anon, authenticated
  using (true);

insert into public.catalog_dishes (catalog_key, name, name_zh, price_eur, photo, sort_order)
values
  ('demo-anika', 'Butter chicken', '黄油鸡', 68, '/samples/priya-chicken.jpg', 1),
  ('demo-anika', 'Lamb biryani', '羊肉比尔亚尼', 74, '/samples/priya-biryani.jpg', 2),
  ('demo-anika', 'Palak paneer', '菠菜奶酪', 58, '/samples/priya-paneer.jpg', 3),
  ('camille', 'Herb roast chicken', '香草烤鸡', 63, '/samples/camille-chicken.jpg', 1),
  ('camille', 'Sole meunière', '黄油煎鳎鱼', 67, '/samples/camille-sole.jpg', 2),
  ('camille', 'Ratatouille tart', '普罗旺斯炖菜挞', 51, '/samples/camille-tart.jpg', 3),
  ('marco', 'Tagliatelle al ragù', '肉酱宽面', 55, '/samples/marco-pasta.jpg', 1),
  ('marco', 'Osso buco', '炖小牛膝', 64, '/samples/marco-osso.jpg', 2),
  ('marco', 'Lemon ricotta ravioli', '柠檬乳清饺', 58, '/samples/marco-ravioli.jpg', 3),
  ('aiko', 'Miso glazed salmon', '味噌三文鱼', 66, '/samples/aiko-salmon.jpg', 1),
  ('aiko', 'Chicken karaage', '日式炸鸡', 56, '/samples/aiko-karaage.jpg', 2),
  ('aiko', 'Vegetable donburi', '蔬菜盖饭', 52, '/samples/aiko-donburi.jpg', 3),
  ('sofia', 'Slow-cooked pork tacos', '慢炖猪肉塔可', 53, '/samples/sofia-tacos.jpg', 1),
  ('sofia', 'Chicken mole', '巧克力酱鸡', 61, '/samples/sofia-mole.jpg', 2),
  ('sofia', 'Street-style elote', '街头玉米', 47, '/samples/sofia-elote.jpg', 3),
  ('rami', 'Grilled lamb kofta', '烤羊肉丸', 59, '/samples/rami-lamb.jpg', 1),
  ('rami', 'Fish sayadieh', '香料鱼饭', 63, '/samples/rami-fish.jpg', 2),
  ('rami', 'Mezze and fattoush', '小菜与 fattoush 沙拉', 50, '/samples/rami-mezze.jpg', 3),
  ('linh', 'Caramel pork', '焦糖猪肉', 54, '/samples/linh-pork.jpg', 1),
  ('linh', 'Beef pho', '牛肉河粉', 51, '/samples/linh-pho.jpg', 2),
  ('linh', 'Fresh summer rolls', '鲜春卷', 47, '/samples/linh-rolls.jpg', 3),
  ('priya', 'Butter chicken', '黄油鸡', 58, '/samples/priya-chicken.jpg', 1),
  ('priya', 'Lamb biryani', '羊肉比尔亚尼', 62, '/samples/priya-biryani.jpg', 2),
  ('priya', 'Palak paneer', '菠菜奶酪', 53, '/samples/priya-paneer.jpg', 3),
  ('niran', 'Green curry', '绿咖喱', 56, '/samples/niran-curry.jpg', 1),
  ('niran', 'Pad thai', '泰式炒河粉', 52, '/samples/niran-padthai.jpg', 2),
  ('niran', 'Mango and sticky rice', '芒果糯米饭', 45, '/samples/niran-mango.jpg', 3),
  ('helene', 'Duck confit', '油封鸭', 77, '/samples/helene-duck.jpg', 1),
  ('helene', 'Onion soup', '洋葱汤', 47, '/samples/helene-soup.jpg', 2),
  ('helene', 'Beef bourguignon', '勃艮第牛肉', 69, '/samples/helene-beef.jpg', 3),
  ('giulia', 'Cacio e pepe', '奶酪黑胡椒面', 53, '/samples/giulia-cacio.jpg', 1),
  ('giulia', 'Saltimbocca', '意式煎小牛肉', 67, '/samples/giulia-saltimbocca.jpg', 2),
  ('giulia', 'Seafood risotto', '海鲜烩饭', 73, '/samples/giulia-risotto.jpg', 3),
  ('yuna', 'Bibimbap', '石锅拌饭', 51, '/samples/yuna-bibimbap.jpg', 1),
  ('yuna', 'Bulgogi', '韩式烤牛肉', 59, '/samples/yuna-bulgogi.jpg', 2),
  ('yuna', 'Kimchi stew', '泡菜汤', 47, '/samples/yuna-stew.jpg', 3),
  ('elena', 'Moussaka', '慕沙卡', 56, '/samples/elena-moussaka.jpg', 1),
  ('elena', 'Chicken souvlaki', '鸡肉串', 52, '/samples/elena-souvlaki.jpg', 2),
  ('elena', 'Grilled sea bream', '烤鲷鱼', 64, '/samples/elena-fish.jpg', 3),
  ('diego', 'Seafood paella', '海鲜饭', 78, '/samples/diego-paella.jpg', 1),
  ('diego', 'Tortilla española', '西班牙土豆饼', 45, '/samples/diego-tortilla.jpg', 2),
  ('diego', 'Gambas al ajillo', '蒜香虾', 54, '/samples/diego-gambas.jpg', 3),
  ('amira', 'Chicken tagine', '鸡肉塔吉锅', 58, '/samples/amira-tagine.jpg', 1),
  ('amira', 'Couscous royal', '皇家库斯库斯', 63, '/samples/amira-couscous.jpg', 2),
  ('amira', 'Vegetable pastilla', '蔬菜馅饼', 60, '/samples/amira-pastilla.jpg', 3),
  ('mei', 'Mapo tofu', '麻婆豆腐', 49, '/samples/mei-mapo.jpg', 1),
  ('mei', 'Pork dumplings', '猪肉饺子', 46, '/samples/mei-dumplings.jpg', 2),
  ('mei', 'Soy-braised pork', '红烧肉', 61, '/samples/mei-pork.jpg', 3),
  ('emre', 'Adana kebab', '阿达纳烤肉', 56, '/samples/emre-adana.jpg', 1),
  ('emre', 'Manti', '土耳其饺子', 53, '/samples/emre-manti.jpg', 2),
  ('emre', 'Grilled sea bass', '烤鲈鱼', 70, '/samples/emre-bass.jpg', 3),
  ('ines', 'Lomo saltado', '秘鲁炒牛肉', 62, '/samples/ines-lomo.jpg', 1),
  ('ines', 'Ceviche', '酸橘汁腌鱼', 66, '/samples/ines-ceviche.jpg', 2),
  ('ines', 'Ají de gallina', '黄辣椒鸡', 55, '/samples/ines-aji.jpg', 3),
  ('sara', 'Doro wat', '辣炖鸡', 54, '/samples/sara-doro.jpg', 1),
  ('sara', 'Misir wat', '红扁豆炖菜', 44, '/samples/sara-misir.jpg', 2),
  ('sara', 'Kitfo', '埃塞俄比亚牛肉末', 68, '/samples/sara-kitfo.jpg', 3)
on conflict (catalog_key, name) do update
set
  name_zh = excluded.name_zh,
  price_eur = excluded.price_eur,
  photo = excluded.photo,
  sort_order = excluded.sort_order;

create table if not exists public.catalog_reviews (
  review_key text primary key,
  catalog_key text not null references public.catalog_cooks (sample_key) on delete cascade,
  author text not null,
  rating smallint not null,
  comment text not null,
  comment_zh text not null,
  sort_order smallint not null,
  constraint catalog_reviews_key_check
    check (review_key ~ '^[a-z0-9-]{2,40}$'),
  constraint catalog_reviews_author_check
    check (char_length(btrim(author)) between 1 and 40),
  constraint catalog_reviews_rating_check
    check (rating between 1 and 5),
  constraint catalog_reviews_comment_check
    check (char_length(btrim(comment)) between 2 and 400),
  constraint catalog_reviews_comment_zh_check
    check (char_length(btrim(comment_zh)) between 2 and 400),
  constraint catalog_reviews_sort_check
    check (sort_order between 1 and 1000)
);

create index if not exists catalog_reviews_catalog_key_idx
  on public.catalog_reviews (catalog_key, sort_order);

alter table public.catalog_reviews enable row level security;

revoke all on table public.catalog_reviews from public, anon, authenticated;
grant select on table public.catalog_reviews to anon, authenticated;

drop policy if exists "anyone reads catalog reviews" on public.catalog_reviews;
create policy "anyone reads catalog reviews"
  on public.catalog_reviews
  for select
  to anon, authenticated
  using (true);

insert into public.catalog_reviews (review_key, catalog_key, author, rating, comment, comment_zh, sort_order)
values
  ('emma-camille', 'camille', 'Emma', 5, 'Camille cooked for my parents'' anniversary. The chicken was perfect, and she left the kitchen tidy.', 'Camille 为我父母的结婚纪念日做饭。鸡肉正好，厨房也收拾干净了。', 1),
  ('noah-camille', 'camille', 'Noah', 5, 'Calm and precise. The herbs tasted like the market that morning.', '安静又准确。香草的味道像那天早上的市场。', 2),
  ('james-marco', 'marco', 'James', 5, 'The pasta tasted like Sunday lunch at his family''s table. Our guests asked for the recipe.', '意面像他家里的周日午餐。客人还问了菜谱。', 3),
  ('claire-marco', 'marco', 'Claire', 4, 'Generous portions and a relaxed evening. I would book him again on a weeknight.', '分量足，晚上也轻松。工作日我还会再约他。', 4),
  ('priya-aiko', 'aiko', 'Priya', 5, 'The salmon was delicate and the table felt considered. A quiet, beautiful meal.', '三文鱼很细，桌子也布置得用心。安静而漂亮的一餐。', 5),
  ('hugo-aiko', 'aiko', 'Hugo', 5, 'Aiko worked in our small kitchen without any fuss. Every plate was balanced.', 'Aiko 在我们的小厨房里做事不慌。每一盘都平衡。', 6),
  ('lucas-sofia', 'sofia', 'Lucas', 5, 'The tacos were the center of the night. Sofia made the room feel like a celebration.', '塔可是整晚的中心。Sofia 让房间像在庆祝。', 7),
  ('maya-sofia', 'sofia', 'Maya', 4, 'Bright, homemade food and a warm presence. Easy to share with friends at home.', '明亮的家常菜，人也温暖。适合在家和朋友分享。', 8),
  ('lea-rami', 'rami', 'Léa', 5, 'The kofta tasted of the grill, and the mezze kept the whole table talking.', '烤肉丸有炭火味，小菜让整桌人都在说话。', 9),
  ('omar-linh', 'linh', 'Omar', 5, 'The caramel pork was glossy and balanced. Linh worked quietly in our kitchen.', '焦糖猪肉亮泽又平衡。Linh 在我们厨房里安静地做事。', 10),
  ('chloe-priya', 'priya', 'Chloé', 4, 'Generous butter chicken and rice that actually tasted homemade.', '黄油鸡分量足，米饭也真的像家里做的。', 11),
  ('theo-niran', 'niran', 'Théo', 5, 'The green curry was fragrant without being heavy. We booked the evening for friends.', '绿咖喱香而不重。我们为朋友订了这一晚。', 12),
  ('julien-helene', 'helene', 'Julien', 5, 'The bourguignon tasted slow-cooked, and Hélène kept the evening easy.', '勃艮第牛肉像慢炖出来的，Hélène 让晚上很轻松。', 13),
  ('nina-giulia', 'giulia', 'Nina', 5, 'The cacio e pepe was exactly what we wanted at home. Simple and generous.', '奶酪黑胡椒面正是我们想在家吃的。简单又大方。', 14),
  ('adam-yuna', 'yuna', 'Adam', 5, 'The bulgogi was sweet and savory, and the table felt looked after.', '烤牛肉甜咸刚好，桌子也被照顾到了。', 15),
  ('marc-elena', 'elena', 'Marc', 4, 'The moussaka was comforting. Elena worked calmly in a small kitchen.', '慕沙卡很暖胃。Elena 在小厨房里做事很稳。', 16),
  ('paul-diego', 'diego', 'Paul', 5, 'The paella filled the apartment with saffron. Guests stayed at the table.', '海鲜饭让公寓充满藏红花香。客人一直坐在桌边。', 17),
  ('lina-amira', 'amira', 'Lina', 5, 'The tagine was fragrant, and the couscous was enough for a long dinner.', '塔吉锅很香，库斯库斯够一顿长晚餐。', 18),
  ('antoine-mei', 'mei', 'Antoine', 4, 'The mapo tofu had heat without hiding the flavor. Homemade, not restaurant-loud.', '麻婆豆腐有辣，但没有盖住味道。是家常，不是餐厅那种张扬。', 19),
  ('sophie-emre', 'emre', 'Sophie', 5, 'The kebab was charred and juicy. Emre left the kitchen as he found it.', '烤肉焦香多汁。Emre 把厨房恢复成原来的样子。', 20),
  ('david-ines', 'ines', 'David', 5, 'The ceviche was bright, and the lomo saltado made the night feel festive.', '酸橘汁腌鱼很清亮，炒牛肉让晚上像过节。', 21),
  ('louise-sara', 'sara', 'Louise', 5, 'We ate with injera and stayed talking. Sara''s doro wat was the center of it.', '我们用英吉拉饼吃饭，一直聊着。Sara 的辣炖鸡是中心。', 22),
  ('hugo-camille', 'camille', 'Hugo', 5, 'She asked about allergies first. The chicken and the herbs were the best part of the night.', '她先问了过敏。鸡肉和香草是当晚最好的部分。', 23),
  ('ines-marco', 'marco', 'Inès', 4, 'The pasta was simple and exactly seasoned. Marco left the kitchen cleaner than he found it.', '意面简单，调味正好。Marco 离开时厨房比来时更干净。', 24),
  ('lucas-aiko', 'aiko', 'Lucas', 5, 'The rice was glossy and the fish was timed. Quiet work, generous plates.', '米饭亮泽，鱼的火候也对。做事安静，盘子大方。', 25),
  ('maya-sofia-2', 'sofia', 'Maya', 4, 'The tacos were bright and not too heavy. Sofia kept the evening moving.', '塔可明亮，也不腻。Sofia 让晚上一直往前走。', 26),
  ('yanis-rami', 'rami', 'Yanis', 4, 'The mezze came out in waves. We stayed at the table longer than planned.', '小菜一波波上来。我们在桌边坐得比计划更久。', 27),
  ('claire-linh', 'linh', 'Claire', 5, 'The pork was glossy and the herbs were fresh. Linh explained each plate as she served it.', '猪肉亮泽，香草新鲜。Linh 上菜时会讲每一盘。', 28),
  ('mehdi-priya', 'priya', 'Mehdi', 5, 'The butter chicken was mild enough for the children and still full of flavor.', '黄油鸡对孩子够温和，味道仍然足。', 29),
  ('alice-niran', 'niran', 'Alice', 4, 'The curry was fragrant and the rice was enough for six. Niran was calm in a busy kitchen.', '咖喱很香，米饭够六个人。Niran 在忙乱的厨房里很稳。', 30),
  ('oscar-helene', 'helene', 'Oscar', 5, 'The beef had cooked for hours. Hélène made a family dinner feel looked after.', '牛肉炖了好几个小时。Hélène 让家庭晚餐被好好照顾。', 31),
  ('jade-giulia', 'giulia', 'Jade', 4, 'The pasta was peppery and generous. Giulia chatted while the water boiled.', '意面胡椒味足，分量也够。Giulia 一边等水开一边聊天。', 32),
  ('kenji-yuna', 'yuna', 'Kenji', 5, 'The bulgogi was sweet at the edges. Yuna set the table before we noticed.', '烤牛肉边缘带甜。我们还没注意，Yuna 已经摆好桌子。', 33),
  ('fatima-elena', 'elena', 'Fatima', 5, 'The moussaka was warm and herb-heavy. Elena worked without rushing us.', '慕沙卡温暖，香草味重。Elena 做事不催我们。', 34),
  ('tom-diego', 'diego', 'Tom', 4, 'The paella smelled of the coast. Diego kept checking the rice instead of the clock.', '海鲜饭有海边的味道。Diego 盯着米饭，而不是时钟。', 35),
  ('nora-amira', 'amira', 'Nora', 5, 'The tagine was fragrant and the couscous fed everyone twice.', '塔吉锅很香，库斯库斯够大家吃两次。', 36),
  ('leo-mei', 'mei', 'Léo', 5, 'The mapo tofu had a clean heat. Mei asked how spicy we wanted it before she started.', '麻婆豆腐辣得干净。Mei 开火前先问我们要多辣。', 37),
  ('camille-emre', 'emre', 'Camille', 4, 'The grill marks were even and the bread was warm. Emre packed the leftovers without being asked.', '烤痕均匀，面包是热的。没人开口，Emre 已经把剩菜装好。', 38),
  ('hugo-ines', 'ines', 'Hugo', 4, 'The ceviche was sharp and cold. Inès turned a weeknight into a small party.', '酸橘汁腌鱼又利又凉。Inès 把工作日晚上变成了小聚会。', 39),
  ('amina-sara', 'sara', 'Amina', 5, 'The doro wat was deep and slow. Sara showed us how to eat it with the injera.', '辣炖鸡深而慢。Sara 教我们怎么配英吉拉饼吃。', 40),
  ('lea-anika', 'demo-anika', 'Léa', 5, 'The butter chicken was exactly the home version. Anika left the kitchen tidy.', '黄油鸡就是家里的味道。Anika 把厨房收拾干净了。', 41),
  ('samir-anika', 'demo-anika', 'Samir', 4, 'Generous rice and a sauce that was not too sweet. Easy to share with four people.', '米饭分量足，酱也不太甜。四个人很好分。', 42)
on conflict (review_key) do update
set
  catalog_key = excluded.catalog_key,
  author = excluded.author,
  rating = excluded.rating,
  comment = excluded.comment,
  comment_zh = excluded.comment_zh,
  sort_order = excluded.sort_order;
