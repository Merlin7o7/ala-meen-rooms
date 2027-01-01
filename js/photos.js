"use strict";
const PHOTOS = [
 {
  "file": "diriyah_1.jpg",
  "key": "diriyah",
  "title": "File:At-Turaif District in ad-Dir'iyah (12).jpg",
  "author": "Radosław Botev",
  "licence": "CC BY 3.0 pl",
  "source": "https://commons.wikimedia.org/wiki/File:At-Turaif_District_in_ad-Dir%27iyah_(12).jpg",
  "pack": "معالم وأشياء",
  "name": "حي الطريف — الدرعية"
 },
 {
  "file": "balad_2.jpg",
  "key": "balad",
  "title": "File:Old Jeddah - 55362214124.jpg",
  "author": "xiquinhosilva",
  "licence": "CC BY 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Old_Jeddah_-_55362214124.jpg",
  "pack": "معالم وأشياء",
  "name": "جدة التاريخية — البلد"
 },
 {
  "file": "riyadh_ov2.jpg",
  "key": "riyadh",
  "title": "Riyadh Skyline showing the King Abdullah Financial District (KAFD) and the famous Kingdom Tower",
  "author": "B.alotaby",
  "licence": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/w/index.php?curid=61289940",
  "pack": "معالم وأشياء",
  "name": "الرياض"
 },
 {
  "file": "hegra_ov0.jpg",
  "key": "hegra",
  "title": "Mada'in Saleh Al-Hijr Hegra (مدائن صالح)",
  "author": "Basheer Olakara",
  "licence": "CC BY 2.0",
  "source": "https://www.flickr.com/photos/34068250@N08/8136618664",
  "pack": "معالم وأشياء",
  "name": "الحِجر — العلا"
 },
 {
  "file": "dallah_ov0.jpg",
  "key": "dallah",
  "title": "A dallah a traditional Arabic coffee pot with cups and coffee beans",
  "author": "Canbel",
  "licence": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/w/index.php?curid=58028475",
  "pack": "معالم وأشياء",
  "name": "دلّة قهوة"
 },
 {
  "file": "pyramids.jpg",
  "key": "pyramids",
  "title": "Pyramids of the Giza Necropolis.jpg",
  "author": "KennyOMG",
  "licence": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Pyramids_of_the_Giza_Necropolis.jpg",
  "pack": "معالم وأشياء",
  "name": "أهرامات الجيزة"
 },
 {
  "file": "taj.jpg",
  "key": "taj",
  "title": "Taj Mahal (Edited).jpeg",
  "author": "Yann; edited by Jim Carter",
  "licence": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Taj_Mahal_(Edited).jpeg",
  "pack": "معالم وأشياء",
  "name": "تاج محل — الهند"
 },
 {
  "file": "wall.jpg",
  "key": "wall",
  "title": "The Great Wall of China at Jinshanling-edit.jpg",
  "author": "Severin.stalder",
  "licence": "CC BY-SA 3.0",
  "source": "https://commons.wikimedia.org/wiki/File:The_Great_Wall_of_China_at_Jinshanling-edit.jpg",
  "pack": "معالم وأشياء",
  "name": "سور الصين العظيم"
 },
 {
  "file": "colosseum.jpg",
  "key": "colosseum",
  "title": "Colosseo 2020.jpg",
  "author": "FeaturedPics",
  "licence": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Colosseo_2020.jpg",
  "pack": "معالم وأشياء",
  "name": "الكولوسيوم — روما"
 },
 {
  "file": "liberty.jpg",
  "key": "liberty",
  "title": "Front view of Statue of Liberty (cropped).jpg",
  "author": "AskALotl",
  "licence": "CC0",
  "source": "https://commons.wikimedia.org/wiki/File:Front_view_of_Statue_of_Liberty_(cropped).jpg",
  "pack": "معالم وأشياء",
  "name": "تمثال الحرية"
 },
 {
  "file": "bigben.jpg",
  "key": "bigben",
  "title": "Elizabeth Tower and the north front of the Palace of Westminster, London.jpg",
  "author": "Christian David",
  "licence": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Elizabeth_Tower_and_the_north_front_of_the_Palace_of_Westminster,_London.jpg",
  "pack": "معالم وأشياء",
  "name": "ساعة بيغ بن — لندن"
 },
 {
  "file": "opera.jpg",
  "key": "opera",
  "title": "Sydney opera house side view.jpg",
  "author": "Mfield, Matthew Field, http://www.photography.mattfield.com",
  "licence": "CC BY-SA 3.0",
  "source": "https://commons.wikimedia.org/wiki/File:Sydney_opera_house_side_view.jpg",
  "pack": "معالم وأشياء",
  "name": "دار أوبرا سيدني"
 },
 {
  "file": "petra.jpg",
  "key": "petra",
  "title": "Al Deir Petra.JPG",
  "author": "Azurfrog",
  "licence": "CC BY-SA 3.0",
  "source": "https://commons.wikimedia.org/wiki/File:Al_Deir_Petra.JPG",
  "pack": "معالم وأشياء",
  "name": "البتراء — الأردن"
 },
 {
  "file": "khalifa.jpg",
  "key": "khalifa",
  "title": "Burj Khalifa (worlds tallest building) and the Dubai skyline (25781049892).jpg",
  "author": "imran shahabuddin",
  "licence": "CC BY 2.0",
  "source": "https://commons.wikimedia.org/wiki/File:Burj_Khalifa_(worlds_tallest_building)_and_the_Dubai_skyline_(25781049892).jpg",
  "pack": "معالم وأشياء",
  "name": "برج خليفة — دبي"
 },
 {
  "file": "machu.jpg",
  "key": "machu",
  "title": "Machu Picchu, 2023 (012).jpg",
  "author": "Draceane",
  "licence": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:Machu_Picchu,_2023_(012).jpg",
  "pack": "معالم وأشياء",
  "name": "ماتشو بيتشو — بيرو"
 },
 {
  "file": "fuji.jpg",
  "key": "fuji",
  "title": "View of Mount Fuji from Ōwakudani 20211202.jpg",
  "author": "Suicasmo",
  "licence": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:View_of_Mount_Fuji_from_%C5%8Cwakudani_20211202.jpg",
  "pack": "معالم وأشياء",
  "name": "جبل فوجي — اليابان"
 },
 {
  "file": "pisa.jpg",
  "key": "pisa",
  "title": "Italy - Pisa - Leaning Tower.jpg",
  "author": "Arne Müseler",
  "licence": "CC BY-SA 3.0 de",
  "source": "https://commons.wikimedia.org/wiki/File:Italy_-_Pisa_-_Leaning_Tower.jpg",
  "pack": "معالم وأشياء",
  "name": "برج بيزا المائل"
 },
 {
  "file": "penguin.jpg",
  "key": "penguin",
  "title": "Aptenodytes forsteri -Snow Hill Island, Antarctica -adults and juvenile-8.jpg",
  "author": "Ian Duffy from UK",
  "licence": "CC BY 2.0",
  "source": "https://commons.wikimedia.org/wiki/File:Aptenodytes_forsteri_-Snow_Hill_Island,_Antarctica_-adults_and_juvenile-8.jpg",
  "pack": "معالم وأشياء",
  "name": "بطريق"
 },
 {
  "file": "giraffe.jpg",
  "key": "giraffe",
  "title": "Giraffe Mikumi National Park.jpg",
  "author": "Muhammad Mahdi Karim Facebook\n\n\n\n\n\nThe making of this document was supported by Wikimedia CH. (Submit your project!)\nFor all the files concerned, please see the",
  "licence": "GFDL 1.2",
  "source": "https://commons.wikimedia.org/wiki/File:Giraffe_Mikumi_National_Park.jpg",
  "pack": "معالم وأشياء",
  "name": "زرافة"
 },
 {
  "file": "panda.jpg",
  "key": "panda",
  "title": "Grosser Panda.JPG",
  "author": "J. Patrick Fischer",
  "licence": "CC BY-SA 3.0",
  "source": "https://commons.wikimedia.org/wiki/File:Grosser_Panda.JPG",
  "pack": "معالم وأشياء",
  "name": "باندا"
 },
 {
  "file": "octopus.jpg",
  "key": "octopus",
  "title": "Octopus2.jpg",
  "author": "albert kok",
  "licence": "CC BY-SA 3.0",
  "source": "https://commons.wikimedia.org/wiki/File:Octopus2.jpg",
  "pack": "معالم وأشياء",
  "name": "أخطبوط"
 },
 {
  "file": "pizza.jpg",
  "key": "pizza",
  "title": "Pizza-3007395.jpg",
  "author": "igorovsyannykov",
  "licence": "CC0",
  "source": "https://commons.wikimedia.org/wiki/File:Pizza-3007395.jpg",
  "pack": "معالم وأشياء",
  "name": "بيتزا"
 },
 {
  "file": "burger.jpg",
  "key": "burger",
  "title": "RedDot Burger.jpg",
  "author": "Hongreddotbrewhouse",
  "licence": "CC BY-SA 3.0",
  "source": "https://commons.wikimedia.org/wiki/File:RedDot_Burger.jpg",
  "pack": "معالم وأشياء",
  "name": "برجر"
 },
 {
  "file": "broccoli.jpg",
  "key": "broccoli",
  "title": "Broccoli and cross section edit.jpg",
  "author": "Fir0002",
  "licence": "GFDL 1.2",
  "source": "https://commons.wikimedia.org/wiki/File:Broccoli_and_cross_section_edit.jpg",
  "pack": "معالم وأشياء",
  "name": "بروكلي"
 },
 {
  "file": "pineapple.jpg",
  "key": "pineapple",
  "title": "കൈതച്ചക്ക.jpg",
  "author": "Suniltg at Malayalam Wikipedia",
  "licence": "CC BY 3.0",
  "source": "https://commons.wikimedia.org/wiki/File:%E0%B4%95%E0%B5%88%E0%B4%A4%E0%B4%9A%E0%B5%8D%E0%B4%9A%E0%B4%95%E0%B5%8D%E0%B4%95.jpg",
  "pack": "معالم وأشياء",
  "name": "أناناس"
 },
 {
  "file": "camera.jpg",
  "key": "camera",
  "title": "LEI0440 Leica IIIf chrom - Sn. 580566 1951-52-M39 Blitzsynchron front view-6531 hf-.jpg",
  "author": "Kameraprojekt Graz 2015",
  "licence": "CC BY-SA 4.0",
  "source": "https://commons.wikimedia.org/wiki/File:LEI0440_Leica_IIIf_chrom_-_Sn._580566_1951-52-M39_Blitzsynchron_front_view-6531_hf-.jpg",
  "pack": "معالم وأشياء",
  "name": "كاميرا"
 },
 {
  "file": "kabsa.jpg",
  "key": "kabsa",
  "title": "Machboos (cropped).JPG",
  "author": "Miansari66",
  "licence": "CC0",
  "source": "https://commons.wikimedia.org/wiki/File:Machboos_(cropped).JPG",
  "pack": "معالم وأشياء",
  "name": "كبسة"
 },
 {
  "file": "falcon.jpg",
  "key": "falcon",
  "title": "Falco cherrug (Marek Szczepanek).jpg",
  "author": "Marek Szczepanek",
  "licence": "CC BY-SA 3.0",
  "source": "https://commons.wikimedia.org/wiki/File:Falco_cherrug_(Marek_Szczepanek).jpg",
  "pack": "معالم وأشياء",
  "name": "صقر"
 },
 {
  "file": "camel.jpg",
  "key": "camel",
  "title": "Camelus dromedarius in Nuweiba.jpg",
  "author": "Florian Prischl",
  "licence": "CC BY-SA 3.0",
  "source": "https://commons.wikimedia.org/wiki/File:Camelus_dromedarius_in_Nuweiba.jpg",
  "pack": "معالم وأشياء",
  "name": "جمل"
 },
 {
  "file": "chameleon.jpg",
  "key": "chameleon",
  "title": "Panther Chameleon 738367 (cropped).jpg",
  "author": "Rod Waddington",
  "licence": "CC BY-SA 2.0",
  "source": "https://commons.wikimedia.org/wiki/File:Panther_Chameleon_738367_(cropped).jpg",
  "pack": "معالم وأشياء",
  "name": "حرباء"
 },
 {
  "file": "ent_luffy.jpg",
  "key": "luffy",
  "title": "Monkey_D_Luffy.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Monkey_D._Luffy",
  "pack": "أنمي",
  "name": "لوفي"
 },
 {
  "file": "ent_zoro.jpg",
  "key": "zoro",
  "title": "Roronoa_Zoro.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Roronoa_Zoro",
  "pack": "أنمي",
  "name": "زورو"
 },
 {
  "file": "ent_naruto.jpg",
  "key": "naruto",
  "title": "NarutoUzumaki.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Naruto_Uzumaki",
  "pack": "أنمي",
  "name": "ناروتو"
 },
 {
  "file": "ent_sasuke.jpg",
  "key": "sasuke",
  "title": "SasukeKishimoto.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Sasuke_Uchiha",
  "pack": "أنمي",
  "name": "ساسكي"
 },
 {
  "file": "ent_kakashi.jpg",
  "key": "kakashi",
  "title": "Kakashikishimoto.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Kakashi_Hatake",
  "pack": "أنمي",
  "name": "كاكاشي"
 },
 {
  "file": "ent_goku.jpg",
  "key": "goku",
  "title": "GokumangaToriyama.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Goku",
  "pack": "أنمي",
  "name": "غوكو"
 },
 {
  "file": "ent_vegeta.jpg",
  "key": "vegeta",
  "title": "Vegeta_Dragon_Ball.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Vegeta",
  "pack": "أنمي",
  "name": "فيجيتا"
 },
 {
  "file": "ent_light.jpg",
  "key": "light",
  "title": "Light_from_Death_Note.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Light_Yagami",
  "pack": "أنمي",
  "name": "لايت ياغامي"
 },
 {
  "file": "ent_ldn.jpg",
  "key": "ldn",
  "title": "L_from_Death_Note.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/L_%28Death_Note%29",
  "pack": "أنمي",
  "name": "إل (ديث نوت)"
 },
 {
  "file": "ent_gojo.jpg",
  "key": "gojo",
  "title": "SatoruGojomanga.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Satoru_Gojo",
  "pack": "أنمي",
  "name": "غوجو ساتورو"
 },
 {
  "file": "ent_tanjiro.jpg",
  "key": "tanjiro",
  "title": "Tanjirou_manga.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Tanjiro_Kamado",
  "pack": "أنمي",
  "name": "تانجيرو"
 },
 {
  "file": "ent_conan.jpg",
  "key": "conan",
  "title": "Shinichi_Kudo.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Jimmy_Kudo",
  "pack": "أنمي",
  "name": "المحقق كونان"
 },
 {
  "file": "ent_saitama.jpg",
  "key": "saitama",
  "title": "SaitamaWikipediapage.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Saitama_%28One-Punch_Man%29",
  "pack": "أنمي",
  "name": "سايتاما"
 },
 {
  "file": "ent_doraemon.jpg",
  "key": "doraemon",
  "title": "Doraemon_character.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Doraemon_%28character%29",
  "pack": "أنمي",
  "name": "دورايمون"
 },
 {
  "file": "ent_itachi.jpg",
  "key": "itachi",
  "title": "Itachi_Uchiha.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Itachi_Uchiha",
  "pack": "أنمي",
  "name": "إيتاتشي"
 },
 {
  "file": "ent_gon.jpg",
  "key": "gon",
  "title": "GonFreecsmanga.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Gon_Freecss",
  "pack": "أنمي",
  "name": "غون"
 },
 {
  "file": "ent_shrek.jpg",
  "key": "shrek",
  "title": "Shrek_(character).png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Shrek_%28character%29",
  "pack": "أفلام وكرتون",
  "name": "شريك"
 },
 {
  "file": "ent_vader.jpg",
  "key": "vader",
  "title": "Darth_Vader_in_The_Empire_Strikes_Back.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Darth_Vader",
  "pack": "أفلام وكرتون",
  "name": "دارث فيدر"
 },
 {
  "file": "ent_mickey.jpg",
  "key": "mickey",
  "title": "Mickey-Mouse.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Mickey_Mouse",
  "pack": "أفلام وكرتون",
  "name": "ميكي ماوس"
 },
 {
  "file": "ent_spongebob.jpg",
  "key": "spongebob",
  "title": "330px-SpongeBob_character.svg.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/SpongeBob_SquarePants_%28character%29",
  "pack": "أفلام وكرتون",
  "name": "سبونج بوب"
 },
 {
  "file": "ent_homer.jpg",
  "key": "homer",
  "title": "Homer_Simpson_2006.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Homer_Simpson",
  "pack": "أفلام وكرتون",
  "name": "هومر سيمبسون"
 },
 {
  "file": "ent_joker.jpg",
  "key": "joker",
  "title": "Batman_Three_Jokers.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Joker_%28character%29",
  "pack": "أفلام وكرتون",
  "name": "الجوكر"
 },
 {
  "file": "ent_spiderman.jpg",
  "key": "spiderman",
  "title": "Web_of_Spider-Man_Vol_1_129-1.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Spider-Man",
  "pack": "أفلام وكرتون",
  "name": "سبايدرمان"
 },
 {
  "file": "ent_batman.jpg",
  "key": "batman",
  "title": "Batman_Infobox.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Batman",
  "pack": "أفلام وكرتون",
  "name": "باتمان"
 },
 {
  "file": "ent_sparrow.jpg",
  "key": "sparrow",
  "title": "Johnny_Depp_as_Captain_Jack_Sparrow_in_Queensland,_Australia.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Jack_Sparrow",
  "pack": "أفلام وكرتون",
  "name": "جاك سبارو"
 },
 {
  "file": "ent_ironman.jpg",
  "key": "ironman",
  "title": "Iron_Man_(circa_2018).png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Iron_Man",
  "pack": "أفلام وكرتون",
  "name": "آيرون مان"
 },
 {
  "file": "ent_potter.jpg",
  "key": "potter",
  "title": "Daniel_Radcliffe_as_Harry_Potter.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Harry_Potter_%28character%29",
  "pack": "أفلام وكرتون",
  "name": "هاري بوتر"
 },
 {
  "file": "ent_yoda.jpg",
  "key": "yoda",
  "title": "Yoda_Empire_Strikes_Back.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Yoda",
  "pack": "أفلام وكرتون",
  "name": "يودا"
 },
 {
  "file": "ent_simba.jpg",
  "key": "simba",
  "title": "Simba_(_Disney_character_-_adult).png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Simba",
  "pack": "أفلام وكرتون",
  "name": "سيمبا"
 },
 {
  "file": "ent_elsa.jpg",
  "key": "elsa",
  "title": "Elsa_from_Disney's_Frozen.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Elsa_%28Frozen%29",
  "pack": "أفلام وكرتون",
  "name": "إلسا"
 },
 {
  "file": "ent_woody.jpg",
  "key": "woody",
  "title": "Woody_at_Toy_Story_Land,_Hong_Kong.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Sheriff_Woody",
  "pack": "أفلام وكرتون",
  "name": "وودي"
 },
 {
  "file": "ent_bugs.jpg",
  "key": "bugs",
  "title": "250px-Bugs_Bunny.svg.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Bugs_Bunny",
  "pack": "أفلام وكرتون",
  "name": "باغز باني"
 },
 {
  "file": "ent_mario.jpg",
  "key": "mario",
  "title": "Mario_by_Shigehisa_Nakaue.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Mario",
  "pack": "قيمنق",
  "name": "ماريو"
 },
 {
  "file": "ent_sonic.jpg",
  "key": "sonic",
  "title": "Sonic_modern_and_classic_designs.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Sonic_the_Hedgehog_%28character%29",
  "pack": "قيمنق",
  "name": "سونيك"
 },
 {
  "file": "ent_pikachu.jpg",
  "key": "pikachu",
  "title": "Pokémon_Pikachu_art.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Pikachu",
  "pack": "قيمنق",
  "name": "بيكاتشو"
 },
 {
  "file": "ent_kratos.jpg",
  "key": "kratos",
  "title": "Kratos_PS4.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Kratos_%28God_of_War%29",
  "pack": "قيمنق",
  "name": "كريتوس"
 },
 {
  "file": "ent_lara.jpg",
  "key": "lara",
  "title": "LaraCroftInfobox.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Lara_Croft",
  "pack": "قيمنق",
  "name": "لارا كروفت"
 },
 {
  "file": "ent_chief.jpg",
  "key": "chief",
  "title": "Master_chief_halo_infinite.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Master_Chief_%28Halo%29",
  "pack": "قيمنق",
  "name": "ماستر تشيف"
 },
 {
  "file": "ent_pacman.jpg",
  "key": "pacman",
  "title": "Pac-Man_ingame_and_2D_alternative_design.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Pac-Man_%28character%29",
  "pack": "قيمنق",
  "name": "باك مان"
 },
 {
  "file": "ent_crash.jpg",
  "key": "crash",
  "title": "IAT_Crash_Bandicoot.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "rights holder",
  "licence": "NON-FREE: replace before release",
  "source": "https://en.wikipedia.org/wiki/Crash_Bandicoot_%28character%29",
  "pack": "قيمنق",
  "name": "كراش"
 },
 {
  "file": "ent_messi.jpg",
  "key": "messi",
  "title": "Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Lionel_Messi",
  "pack": "مشاهير",
  "name": "ميسي"
 },
 {
  "file": "ent_ronaldo.jpg",
  "key": "ronaldo",
  "title": "Cristiano_Ronaldo_Croatia_v_Portugal_2_July_2026-075_(cropped).jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Cristiano_Ronaldo",
  "pack": "مشاهير",
  "name": "كريستيانو رونالدو"
 },
 {
  "file": "ent_salah.jpg",
  "key": "salah",
  "title": "Mohamed_Salah_Argentina_v_Egypt_7_July_2026-163_(cropped).jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Mohamed_Salah",
  "pack": "مشاهير",
  "name": "محمد صلاح"
 },
 {
  "file": "ent_dawsari.jpg",
  "key": "dawsari",
  "title": "Salem_Al-Dawsari_(Saudi_Arabia_v_Uruguay,_June_2026)_(cropped).jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Salem_Al-Dawsari",
  "pack": "مشاهير",
  "name": "سالم الدوسري"
 },
 {
  "file": "ent_benzema.jpg",
  "key": "benzema",
  "title": "Karim_Benzema_wearing_Real_Madrid_home_kit_2021-2022.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Karim_Benzema",
  "pack": "مشاهير",
  "name": "بنزيما"
 },
 {
  "file": "ent_neymar.jpg",
  "key": "neymar",
  "title": "Neymar_Junior_Brazil_V_Morocco_13_June_2026-40.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Neymar",
  "pack": "مشاهير",
  "name": "نيمار"
 },
 {
  "file": "ent_majed.jpg",
  "key": "majed",
  "title": "Majed_Abdullah_during_his_playing_days.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Majed_Abdullah",
  "pack": "مشاهير",
  "name": "ماجد عبدالله"
 },
 {
  "file": "ent_jaber.jpg",
  "key": "jaber",
  "title": "Sami09.JPG?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Sami_Al-Jaber",
  "pack": "مشاهير",
  "name": "سامي الجابر"
 },
 {
  "file": "ent_adel.jpg",
  "key": "adel",
  "title": "Adel_Imam_2009.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Adel_Emam",
  "pack": "مشاهير",
  "name": "عادل إمام"
 },
 {
  "file": "ent_qasabi.jpg",
  "key": "qasabi",
  "title": "Naser_AlQasabi.png?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Nasser_Al_Qasabi",
  "pack": "مشاهير",
  "name": "ناصر القصبي"
 },
 {
  "file": "ent_abdu.jpg",
  "key": "abdu",
  "title": "Mohammed_Abdu.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Mohammed_Abdu",
  "pack": "مشاهير",
  "name": "محمد عبده"
 },
 {
  "file": "ent_talal.jpg",
  "key": "talal",
  "title": "Talal_Maddah_-_al-jazirah_newspaper_1983.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Talal_Maddah",
  "pack": "مشاهير",
  "name": "طلال مداح"
 },
 {
  "file": "ent_ahlam.jpg",
  "key": "ahlam",
  "title": "أحلام_3.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Ahlam_%28singer%29",
  "pack": "مشاهير",
  "name": "أحلام"
 },
 {
  "file": "ent_einstein.jpg",
  "key": "einstein",
  "title": "3840px-Albert_Einstein_Head_cleaned.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Albert_Einstein",
  "pack": "مشاهير",
  "name": "أينشتاين"
 },
 {
  "file": "ent_chaplin.jpg",
  "key": "chaplin",
  "title": "Charlie_Chaplin_portrait_Getty_1739411952.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Charlie_Chaplin",
  "pack": "مشاهير",
  "name": "تشارلي شابلن"
 },
 {
  "file": "ent_jackson.jpg",
  "key": "jackson",
  "title": "Michael_Jackson_1983_(3x4_cropped)_(contrast).jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Michael_Jackson",
  "pack": "مشاهير",
  "name": "مايكل جاكسون"
 },
 {
  "file": "ent_hilmy.jpg",
  "key": "hilmy",
  "title": "Ahmed_Helmy_in_Sawiris_2018.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled",
  "author": "Wikimedia Commons contributor",
  "licence": "Commons (check file page)",
  "source": "https://en.wikipedia.org/wiki/Ahmed_Helmy",
  "pack": "مشاهير",
  "name": "أحمد حلمي"
 }
];
