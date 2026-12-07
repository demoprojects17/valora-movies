const netflixSource =
  "https://www.netflix.com/tudum/features/new-fall-movies-on-netflix-2026";
const disneySource =
  "https://www.disneyplus.com/explore/articles/new-to-disney-plus";
const animeSource = "https://kadokawa-animation.jp/";
export const releaseCatalog = [
  {
    id: "animals",
    backdrop: "https://image.tmdb.org/t/p/original/s78SO0f5z9xXGsrTR4ByK0obG6n.jpg",
    title: "Animals",
    category: "movies",
    rating: 7.9,
    genre: "კრიმინალური თრილერი",
    date: "9 ოქტომბერი, 2026",
    label: "ახალი ფილმი",
    poster: "/assets/releases/animals.jpg",
    description:
      "შვილის გადასარჩენად ლოს-ანჯელესის მერობის კანდიდატი და მისი მეუღლე საიდუმლოებებისა და რთული არჩევანის სამყაროში აღმოჩნდებიან.",
    source: netflixSource,
    position: "62% 20%",
  },
  {
    id: "resident-evil",
    backdrop: "https://image.tmdb.org/t/p/original/3icyRAqgakNcQn6aDVz9libFmBA.jpg",
    title: "Resident Evil",
    category: "movies",
    rating: 8.1,
    genre: "საშინელება · მძაფრსიუჟეტიანი",
    date: "18 სექტემბერი, 2026",
    label: "კინოთეატრებში",
    poster: "/assets/releases/resident-evil.jpg",
    description:
      "სამედიცინო კურიერის ერთი ღამე გადარჩენისთვის ბრძოლად იქცევა — Resident Evil-ის სამყაროს ახალი ისტორია ზაკ კრეგერისგან.",
    source: "https://www.sonypictures.com/movies/residentevil8",
  },
  {
    id: "doing-life",
    backdrop: "https://image.tmdb.org/t/p/original/mqz5t8PgmqXGiWsVuQXAqDkNO2F.jpg",
    title: "Tyler Perry’s Doing Life",
    category: "movies",
    rating: 7.5,
    genre: "დრამა",
    date: "2 ოქტომბერი, 2026",
    label: "ახალი ფილმი",
    poster: "/assets/releases/doing-life.jpg",
    description:
      "მარტოხელა დედა და ყოფილი პატიმარი ერთმანეთში ცხოვრების თავიდან დაწყების შანსს პოულობენ.",
    source: netflixSource,
  },
  {
    id: "best-of-best",
    backdrop: "https://image.tmdb.org/t/p/original/kfYqXPhRXb468Ptyct6waG1HMIm.jpg",
    title: "Best of the Best",
    category: "movies",
    rating: 7.6,
    genre: "კომედია",
    date: "18 სექტემბერი, 2026",
    label: "ახალი ფილმი",
    poster: "/assets/releases/best-of-best.jpg",
    description:
      "ბავშვობის მეგობრები უნივერსიტეტის საცეკვაო გუნდში ერთიანდებიან და ჩემპიონობისთვის ემზადებიან.",
    source: netflixSource,
  },
  {
    id: "sasaki",
    backdrop: "https://image.tmdb.org/t/p/original/vpFdzZc2agXq93zAwFENvsM8gmj.jpg",
    title: "Sasaki and Peeps",
    category: "anime",
    rating: 7.8,
    genre: "ფენტეზი · სეზონი 2",
    date: "ოქტომბერი, 2026",
    label: "ახალი სეზონი",
    poster: "https://image.tmdb.org/t/p/w780/kVp4PsyB8V839mGQjkn6kevBwKV.jpg",
    description:
      "ყოველდღიურობას მიღმა ახალი სამყარო და ჯადოსნური თავგადასავლები გელოდება.",
    source: animeSource,
  },
  {
    id: "detective",
    backdrop: "https://image.tmdb.org/t/p/original/17hvb21lJjOVyL2Xf9qqzSjXYkh.jpg",
    position: "center 18%",
    title: "The Detective Is Already Dead",
    category: "anime",
    rating: 7.7,
    genre: "მისტიკა · სეზონი 2",
    date: "ოქტომბერი, 2026",
    label: "ახალი სეზონი",
    poster: "https://image.tmdb.org/t/p/w780/8gCOlj0bXa2cQnXSl4wRX5tVIA0.jpg",
    description:
      "მისტიკური გამოძიებები და ამოუხსნელი ისტორიები ახალ სეზონში გრძელდება.",
    source: animeSource,
  },
  {
    id: "zombie",
    backdrop: "https://image.tmdb.org/t/p/original/yeRnq9N1HkZHXRxeyUec5lTLpfp.jpg",
    position: "center 14%",
    title: "I’m Looking for Zombie",
    category: "anime",
    rating: 7.4,
    genre: "ფენტეზი",
    date: "ოქტომბერი, 2026",
    label: "ახალი ანიმე",
    poster: "https://image.tmdb.org/t/p/w780/c26lzZbNEJTX5zxhlLSYEZerS3V.jpg",
    description: "ახალი ანიმე KADOKAWA-ს შემოდგომის სეზონიდან.",
    source: animeSource,
  },
  {
    id: "kurumi",
    backdrop: "https://image.tmdb.org/t/p/original/jnPx2OneS5m1tASooNxv6GN6mSi.jpg",
    title: "FX Fighter Kurumi-chan",
    category: "anime",
    rating: 7.6,
    genre: "დრამა",
    date: "ოქტომბერი, 2026",
    label: "ახალი ანიმე",
    poster: "https://image.tmdb.org/t/p/w780/deXU3vulNCrUHp4EGPbI91hWBDF.jpg",
    description:
      "რისკისა და გადაწყვეტილებების ისტორია შემოდგომის ახალ ანიმე-სეზონში.",
    source: animeSource,
  },
  {
    id: "scrubs",
    backdrop: "https://image.tmdb.org/t/p/original/dZBwyKRCGTfeyxVqEjvcLx3oHLv.jpg",
    title: "Scrubs",
    category: "series",
    rating: 8.4,
    genre: "კომედია · სეზონი 2",
    date: "1 ოქტომბერი, 2026",
    label: "ახალი სეზონი",
    poster: "https://image.tmdb.org/t/p/w780/w7ri7byEYLdciSZOwWHj6TUAX7j.jpg",
    description:
      "ნაცნობი ექიმები Sacred Heart-ში ბრუნდებიან — ახალი ყოველდღიურობა, მეგობრობა და იუმორი.",
    source: disneySource,
  },
  {
    id: "abbott",
    backdrop: "https://image.tmdb.org/t/p/original/s3owzvmihtDrunVxB2DyGjn9iJt.jpg",
    title: "Abbott Elementary",
    category: "series",
    rating: 8.2,
    genre: "კომედია · სეზონი 6",
    date: "8 ოქტომბერი, 2026",
    label: "ახალი სეზონი",
    poster: "https://image.tmdb.org/t/p/w780/zk2aNVIHoapdWKOcaYp7PhX9SxD.jpg",
    description:
      "ფილადელფიის სკოლის მასწავლებლები ყოველდღიურ სირთულეებს ერთგულებითა და იუმორით ხვდებიან.",
    source: disneySource,
  },
  {
    id: "rj-decker",
    backdrop: "https://image.tmdb.org/t/p/original/uahJs4jteV8pfVXPlBgBzjmoqFa.jpg",
    title: "R.J. Decker",
    category: "series",
    rating: 7.8,
    genre: "კრიმინალური · სეზონი 2",
    date: "ახალი ეპიზოდი · 7 ოქტომბერი",
    label: "ახალი ეპიზოდი",
    poster: "https://image.tmdb.org/t/p/w780/iNOXveSqB5tUTmGKxp5flQuQ72f.jpg",
    description:
      "ყოფილი ფოტოგრაფი კერძო გამომძიებლად იწყებს ახალ ცხოვრებას სამხრეთ ფლორიდაში.",
    source: disneySource,
  },
  {
    id: "ahs",
    backdrop: "https://image.tmdb.org/t/p/original/5G4Bnc4Q0YUK1bwLEUYmIsmm2Ib.jpg",
    title: "American Horror Story",
    category: "series",
    rating: 8.0,
    genre: "საშინელება · სეზონი 13",
    date: "ახალი ეპიზოდი · 8 ოქტომბერი",
    label: "ახალი ეპიზოდი",
    poster: "https://image.tmdb.org/t/p/w780/yCkPLQ10qKIUgRBXmQVVMF1h96d.jpg",
    description:
      "ანთოლოგიის მეცამეტე სეზონი — ნაცნობი შიშები და ახალი ისტორიები.",
    source: disneySource,
  },

  {
    id: "catalog-inception",
    backdrop: "https://image.tmdb.org/t/p/original/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg",
    title: "Inception",
    category: "movies",
    rating: 8.8,
    year: "2010",
    genre: "სამეცნიერო ფანტასტიკა",
    date: "2010",
    label: "რჩეული",
    poster: "https://image.tmdb.org/t/p/w780/ljsZTbVsrQSqZgWeep2B1QiDKuh.jpg",
    description:
      "სიზმრებში შეღწევის სპეციალისტი იდეის ჩასანერგად რთულ მისიას იღებს.",
    source: "https://en.wikipedia.org/wiki/Inception",
  },
  {
    id: "catalog-interstellar_film",
    backdrop: "https://image.tmdb.org/t/p/original/8sNiAPPYU14PUepFNeSNGUTiHW.jpg",
    title: "Interstellar",
    category: "movies",
    rating: 8.6,
    year: "2014",
    genre: "სამეცნიერო ფანტასტიკა",
    date: "2014",
    label: "რჩეული",
    poster: "https://image.tmdb.org/t/p/w780/yQvGrMoipbRoddT0ZR8tPoR7NfX.jpg",
    description:
      "ასტრონავტები კაცობრიობისთვის ახალი სახლის საპოვნელად შორეულ კოსმოსში მიემგზავრებიან.",
    source: "https://en.wikipedia.org/wiki/Interstellar_%28film%29",
  },
  {
    id: "catalog-the_matrix",
    backdrop: "https://image.tmdb.org/t/p/original/tlm8UkiQsitc8rSuIAscQDCnP8d.jpg",
    title: "The Matrix",
    category: "movies",
    rating: 8.7,
    year: "1999",
    genre: "მძაფრსიუჟეტიანი · ფანტასტიკა",
    date: "1999",
    label: "რჩეული",
    poster: "https://image.tmdb.org/t/p/w780/dXNAPwY7VrqMAo51EKhhCJfaGb5.jpg",
    description:
      "პროგრამისტი აღმოაჩენს, რომ მის გარშემო არსებული რეალობა სიმულაციაა.",
    source: "https://en.wikipedia.org/wiki/The_Matrix",
  },
  {
    id: "catalog-the_dark_knight",
    backdrop: "https://image.tmdb.org/t/p/original/9FE5eD92WfVCiivM9Pq9GVSrlWk.jpg",
    title: "The Dark Knight",
    category: "movies",
    rating: 9.0,
    year: "2008",
    genre: "კრიმინალური · მძაფრსიუჟეტიანი",
    date: "2008",
    label: "რჩეული",
    poster: "https://image.tmdb.org/t/p/w780/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    description: "ბეტმენი გოთემში ჯოკერის მიერ გამოწვეულ ქაოსს უპირისპირდება.",
    source: "https://en.wikipedia.org/wiki/The_Dark_Knight",
  },
  {
    id: "catalog-arrival_film",
    backdrop: "https://image.tmdb.org/t/p/original/8MUZz7oPXQftFTslZpRP3CVMOoq.jpg",
    title: "Arrival",
    category: "movies",
    rating: 8.0,
    year: "2016",
    genre: "დრამა · ფანტასტიკა",
    date: "2016",
    label: "რჩეული",
    poster: "https://image.tmdb.org/t/p/w780/pEzNVQfdzYDzVK0XqxERIw2x2se.jpg",
    description:
      "ლინგვისტი დედამიწაზე ჩამოსული უცხოპლანეტელების ენის ამოხსნას ცდილობს.",
    source: "https://en.wikipedia.org/wiki/Arrival_%28film%29",
  },
  {
    id: "catalog-the_grand_budapest_hotel",
    backdrop: "https://image.tmdb.org/t/p/original/jK65srQczOKTpW62wPxwwKztGgE.jpg",
    title: "The Grand Budapest Hotel",
    category: "movies",
    rating: 8.1,
    year: "2014",
    genre: "კომედია · სათავგადასავლო",
    date: "2014",
    label: "რჩეული",
    poster: "https://image.tmdb.org/t/p/w780/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg",
    description:
      "სასტუმროს კონსიერჟი და მისი ახალგაზრდა თანაშემწე უჩვეულო თავგადასავალში ეხვევიან.",
    source: "https://en.wikipedia.org/wiki/The_Grand_Budapest_Hotel",
  },
  {
    id: "catalog-spirited_away",
    backdrop: "https://image.tmdb.org/t/p/original/m4TUa2ciEWSlk37rOsjiSIvZDXE.jpg",
    title: "Spirited Away",
    category: "movies",
    rating: 8.6,
    year: "2001",
    genre: "ანიმაცია · ფენტეზი",
    date: "2001",
    label: "რჩეული",
    poster: "https://image.tmdb.org/t/p/w780/jUo8cNmU400WtZiJss45HNXlQ2e.jpg",
    description:
      "გოგონა სულების სამყაროში აღმოჩნდება და მშობლების გადასარჩენად იბრძვის.",
    source: "https://en.wikipedia.org/wiki/Spirited_Away",
  },
  {
    id: "catalog-parasite_2019_film",
    backdrop: "https://image.tmdb.org/t/p/original/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg",
    title: "Parasite",
    category: "movies",
    rating: 8.5,
    year: "2019",
    genre: "თრილერი · დრამა",
    date: "2019",
    label: "რჩეული",
    poster: "https://image.tmdb.org/t/p/w780/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    description:
      "ორი ოჯახის გზების გადაკვეთა სოციალურ განსხვავებებსა და მოულოდნელ საიდუმლოებებს ავლენს.",
    source: "https://en.wikipedia.org/wiki/Parasite_%282019_film%29",
  },
  {
    id: "catalog-attack_on_titan",
    backdrop: "https://image.tmdb.org/t/p/original/rqbCbjB19amtOtFQbb3K2lgm2zv.jpg",
    title: "Attack on Titan",
    category: "anime",
    rating: 9.1,
    year: "2013",
    genre: "მძაფრსიუჟეტიანი · ფენტეზი",
    date: "2013",
    label: "რჩეული",
    poster: "https://image.tmdb.org/t/p/w780/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg",
    description:
      "კედლებით დაცული ქალაქის მცხოვრებლები გიგანტურ ტიტანებს ებრძვიან.",
    source: "https://en.wikipedia.org/wiki/Attack_on_Titan",
  },
  {
    id: "catalog-death_note",
    backdrop: "https://image.tmdb.org/t/p/original/z8IPicmEKXUO4I2UDdMEqw7RqOE.jpg",
    title: "Death Note",
    category: "anime",
    rating: 8.9,
    year: "2006",
    genre: "მისტიკა · თრილერი",
    date: "2006",
    label: "რჩეული",
    poster: "https://image.tmdb.org/t/p/w780/tCZFfYTIwrR7n94J6G14Y4hAFU6.jpg",
    description:
      "მოსწავლე პოულობს რვეულს, რომელსაც ადამიანების სიცოცხლის განსაზღვრა შეუძლია.",
    source: "https://en.wikipedia.org/wiki/Death_Note",
  },
  {
    id: "catalog-fullmetal_alchemist",
    backdrop: "https://image.tmdb.org/t/p/original/2UG177tWHy7xRmMKWJHB7nAUmKd.jpg",
    title: "Fullmetal Alchemist: Brotherhood",
    category: "anime",
    rating: 9.1,
    year: "2009",
    genre: "სათავგადასავლო · ფენტეზი",
    date: "2009",
    label: "რჩეული",
    poster: "/assets/releases/catalog-fullmetal_alchemist.jpg",
    description:
      "ორი ძმა ალქიმიის დახმარებით დაკარგული სხეულების დაბრუნებას ცდილობს.",
    source: "https://en.wikipedia.org/wiki/Fullmetal_Alchemist",
  },
  {
    id: "catalog-cowboy_bebop",
    backdrop: "https://image.tmdb.org/t/p/original/A4PHx94G7mvM3b8vsDJ5HEaQ6uv.jpg",
    title: "Cowboy Bebop",
    category: "anime",
    rating: 8.9,
    year: "1998",
    genre: "კოსმოსური ვესტერნი",
    date: "1998",
    label: "რჩეული",
    poster: "https://image.tmdb.org/t/p/w780/xDiXDfZwC6XYC6fxHI1jl3A3Ill.jpg",
    description:
      "კოსმოსური მონადირეების გუნდი მზის სისტემაში დამნაშავეებს დასდევს.",
    source: "https://en.wikipedia.org/wiki/Cowboy_Bebop",
  },
  {
    id: "catalog-demon_slayer_kimetsu_no_yaiba",
    backdrop: "https://image.tmdb.org/t/p/original/3GQKYh6Trm8pxd2AypovoYQf4Ay.jpg",
    title: "Demon Slayer",
    category: "anime",
    rating: 8.7,
    year: "2019",
    genre: "მძაფრსიუჟეტიანი · ფენტეზი",
    date: "2019",
    label: "რჩეული",
    poster: "/assets/releases/catalog-demon_slayer_kimetsu_no_yaiba.jpg",
    description:
      "ტანჯირო დემონებზე მონადირე ხდება, რათა თავისი და გადაარჩინოს.",
    source: "https://en.wikipedia.org/wiki/Demon_Slayer%3A_Kimetsu_no_Yaiba",
  },
  {
    id: "catalog-jujutsu_kaisen",
    backdrop: "https://image.tmdb.org/t/p/original/qpin8cASXEVtwhzNsprHYFiOAGk.jpg",
    title: "Jujutsu Kaisen",
    category: "anime",
    rating: 8.6,
    year: "2020",
    genre: "მძაფრსიუჟეტიანი · ზებუნებრივი",
    date: "2020",
    label: "რჩეული",
    poster: "/assets/releases/catalog-jujutsu_kaisen.jpg",
    description:
      "ახალგაზრდა წყევლებისა და ჯადოქრების სახიფათო სამყაროში ერთვება.",
    source: "https://en.wikipedia.org/wiki/Jujutsu_Kaisen",
  },
  {
    id: "catalog-spy_x_family",
    backdrop: "https://image.tmdb.org/t/p/original/lysUnU6V0VfcthDbviuVlIqgHOR.jpg",
    title: "Spy × Family",
    category: "anime",
    rating: 8.4,
    year: "2022",
    genre: "კომედია · ჯაშუშური",
    date: "2022",
    label: "რჩეული",
    poster: "/assets/releases/catalog-spy_x_family.jpg",
    description: "ჯაშუში საიდუმლო მისიისთვის უჩვეულო ოჯახს ქმნის.",
    source: "https://en.wikipedia.org/wiki/Spy_%C3%97_Family",
  },
  {
    id: "catalog-one-punch_man",
    backdrop: "https://image.tmdb.org/t/p/original/s0w8JbuNNxL1YgaHeDWih12C3jG.jpg",
    title: "One Punch Man",
    category: "anime",
    rating: 8.7,
    year: "2015",
    genre: "კომედია · სუპერგმირები",
    date: "2015",
    label: "რჩეული",
    poster: "/assets/releases/catalog-one-punch_man.jpg",
    description:
      "უძლეველი საიტამა ღირსეულ მოწინააღმდეგესა და ცხოვრების ახალ აზრს ეძებს.",
    source: "https://en.wikipedia.org/wiki/One-Punch_Man",
  },
  {
    id: "catalog-breaking_bad",
    backdrop: "https://image.tmdb.org/t/p/original/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg",
    title: "Breaking Bad",
    category: "series",
    rating: 9.5,
    year: "2008",
    genre: "კრიმინალური · დრამა",
    date: "2008",
    label: "რჩეული",
    poster: "/assets/releases/catalog-breaking_bad.jpg",
    description:
      "ქიმიის მასწავლებელი დანაშაულის სამყაროში შედის და თანდათან იცვლება.",
    source: "https://en.wikipedia.org/wiki/Breaking_Bad",
  },
  {
    id: "catalog-better_call_saul",
    backdrop: "https://image.tmdb.org/t/p/original/rfxryDIv8huejujg4JueDJx8zCz.jpg",
    title: "Better Call Saul",
    category: "series",
    rating: 9.0,
    year: "2015",
    genre: "კრიმინალური · დრამა",
    date: "2015",
    label: "რჩეული",
    poster: "/assets/releases/catalog-better_call_saul.jpg",
    description:
      "ადვოკატი ჯიმი მაკგილი პროფესიულ და პირად რთულ არჩევანებს აკეთებს.",
    source: "https://en.wikipedia.org/wiki/Better_Call_Saul",
  },
  {
    id: "catalog-stranger_things",
    backdrop: "https://image.tmdb.org/t/p/original/9P4IIMYY3HifqeruZq0ZZ9g7YUi.jpg",
    title: "Stranger Things",
    category: "series",
    rating: 8.7,
    year: "2016",
    genre: "მისტიკა · ფანტასტიკა",
    date: "2016",
    label: "რჩეული",
    poster: "/assets/releases/catalog-stranger_things.jpg",
    description:
      "პატარა ქალაქში ბავშვების ჯგუფი საიდუმლო ექსპერიმენტებსა და უცნობ სამყაროს აღმოაჩენს.",
    source: "https://en.wikipedia.org/wiki/Stranger_Things",
  },
  {
    id: "catalog-severance_tv_series",
    backdrop: "https://image.tmdb.org/t/p/original/ixgFmf1X59PUZam2qbAfskx2gQr.jpg",
    title: "Severance",
    category: "series",
    rating: 8.9,
    year: "2022",
    genre: "მისტიკა · სამეცნიერო ფანტასტიკა",
    date: "2022",
    label: "რჩეული",
    poster: "/assets/releases/catalog-severance_tv_series.jpg",
    description:
      "კომპანიის თანამშრომლებს სამსახურისა და პირადი ცხოვრების მოგონებები გამიჯნული აქვთ.",
    source: "https://en.wikipedia.org/wiki/Severance_%28TV_series%29",
  },
  {
    id: "catalog-the_bear_tv_series",
    backdrop: "https://image.tmdb.org/t/p/original/aJtG4txtmiRHwAAqENQHZvBs6kY.jpg",
    title: "The Bear",
    category: "series",
    rating: 8.5,
    year: "2022",
    genre: "კომედიური დრამა",
    date: "2022",
    label: "რჩეული",
    poster: "/assets/releases/catalog-the_bear_tv_series.jpg",
    description:
      "შეფ-მზარეული ოჯახის სასადილოს მართვასა და საკუთარი ცხოვრების დალაგებას ცდილობს.",
    source: "https://en.wikipedia.org/wiki/The_Bear_%28TV_series%29",
  },
  {
    id: "catalog-sherlock_tv_series",
    backdrop: "https://image.tmdb.org/t/p/original/8rvLEmdI4gLrMO1rLqbNdnNcPFE.jpg",
    title: "Sherlock",
    category: "series",
    rating: 9.1,
    year: "2010",
    genre: "დეტექტივი · დრამა",
    date: "2010",
    label: "რჩეული",
    poster: "/assets/releases/catalog-sherlock_tv_series.jpg",
    description:
      "შერლოკ ჰოლმსი და ჯონ უოტსონი თანამედროვე ლონდონში რთულ საქმეებს იძიებენ.",
    source: "https://en.wikipedia.org/wiki/Sherlock_%28TV_series%29",
  },
  {
    id: "catalog-dark_tv_series",
    backdrop: "https://image.tmdb.org/t/p/original/3jDXL4Xvj3AzDOF6UH1xeyHW8MH.jpg",
    title: "Dark",
    category: "series",
    rating: 8.8,
    year: "2017",
    genre: "მისტიკა · ფანტასტიკა",
    date: "2017",
    label: "რჩეული",
    poster: "/assets/releases/catalog-dark_tv_series.jpg",
    description:
      "ბავშვის გაუჩინარება რამდენიმე ოჯახის დროსთან დაკავშირებულ საიდუმლოებებს ხსნის.",
    source: "https://en.wikipedia.org/wiki/Dark_%28TV_series%29",
  },
  {
    id: "catalog-the_last_of_us_tv_series",
    backdrop: "https://image.tmdb.org/t/p/original/lY2DhbA7Hy44fAKddr06UrXWWaQ.jpg",
    title: "The Last of Us",
    category: "series",
    rating: 8.8,
    year: "2023",
    genre: "პოსტაპოკალიფსური დრამა",
    date: "2023",
    label: "რჩეული",
    poster: "/assets/releases/catalog-the_last_of_us_tv_series.jpg",
    description:
      "ჯოელი და ელი ეპიდემიით შეცვლილ სამყაროში სახიფათო გზას გადიან.",
    source: "https://en.wikipedia.org/wiki/The_Last_of_Us_%28TV_series%29",
  },
];

export const HERO_LAST_START_KEY = "velora.hero.lastStart";

const trendingIds = [
  "catalog-demon_slayer_kimetsu_no_yaiba",
  "catalog-the_bear_tv_series",
  "catalog-the_dark_knight",
  "catalog-breaking_bad",
  "catalog-attack_on_titan",
  "catalog-interstellar_film",
  "catalog-severance_tv_series",
  "catalog-inception",
  "catalog-stranger_things",
  "catalog-jujutsu_kaisen",
  "catalog-the_last_of_us_tv_series",
  "catalog-parasite_2019_film",
];

export const trendingReleases = trendingIds
  .map((id) => releaseCatalog.find((item) => item.id === id))
  .filter(Boolean);

export const featuredReleases = [
  releaseCatalog[0],
  releaseCatalog[1],
  releaseCatalog[8],
  ...releaseCatalog.filter((_, index) => ![0, 1, 8].includes(index)),
];

export function pickNextStartIndex(
  count,
  previousIndex = -1,
  random = Math.random,
) {
  if (count <= 1) return 0;
  const hasPrevious =
    Number.isInteger(previousIndex) &&
    previousIndex >= 0 &&
    previousIndex < count;
  if (!hasPrevious) {
    return Math.min(count - 1, Math.floor(random() * count));
  }
  const offset = Math.min(count - 2, Math.floor(random() * (count - 1)));
  return offset >= previousIndex ? offset + 1 : offset;
}

export function rotateReleases(items, startIndex = 0) {
  if (!items.length) return [];
  const index = wrapSlideIndex(startIndex, items.length);
  if (index === 0) return items;
  return [...items.slice(index), ...items.slice(0, index)];
}

export function wrapSlideIndex(index, count) {
  if (count <= 0) return 0;
  return ((index % count) + count) % count;
}

export function pickInitialFeatureIndex(
  items = featuredReleases,
  storage = typeof localStorage !== "undefined" ? localStorage : null,
  random = Math.random,
) {
  if (!items.length) return 0;
  let lastId = null;
  try {
    lastId = storage?.getItem(HERO_LAST_START_KEY) ?? null;
  } catch {}
  const previousIndex = lastId
    ? items.findIndex((item) => item.id === lastId)
    : -1;
  const nextIndex = pickNextStartIndex(items.length, previousIndex, random);
  try {
    storage?.setItem(HERO_LAST_START_KEY, items[nextIndex].id);
  } catch {}
  return nextIndex;
}
