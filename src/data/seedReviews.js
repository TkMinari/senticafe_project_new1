// Raw seed reviews. `daysAgo` is resolved to a real timestamp at load time
// so the weekly trend chart always has fresh, contiguous data relative to "today".
export const RAW_SEED_REVIEWS = [
  { itemId: 'kapeng-barako', name: 'Anton R.', rating: 5, daysAgo: 54, text: 'Sobrang sarap ng Kapeng Barako, ang bango pa! Staff was friendly and mabilis ang serve. Solid way to start the day.' },
  { itemId: 'kapeng-barako', name: 'Mich', rating: 4, daysAgo: 47, text: 'Strong and rich, authentic Batangas taste. A bit mahal for the size pero sulit naman sa lasa.' },
  { itemId: 'kapeng-barako', name: '', rating: 2, daysAgo: 33, text: 'Too bitter for me and it came out lukewarm. Service was slow during rush hour din.' },
  { itemId: 'kapeng-barako', name: 'Joyce T.', rating: 5, daysAgo: 21, text: 'Perfect balance, very aromatic. Ambiance ng café is cozy too, will definitely recommend.' },
  { itemId: 'kapeng-barako', name: 'Ramon', rating: 3, daysAgo: 9, text: 'Decent brew pero konti lang ang serving for the price. Staff was accommodating naman.' },
  { itemId: 'kapeng-barako', name: 'Della', rating: 5, daysAgo: 2, text: 'Ang galing, this is now my go-to. Fast service, malinis ang table area, top tier overall.' },

  { itemId: 'dirty-ube-latte', name: 'Kaye', rating: 5, daysAgo: 50, text: 'The dirty ube latte is a must-try! Creamy, balanced, hindi sobrang tamis. Bongga talaga.' },
  { itemId: 'dirty-ube-latte', name: 'Vince M.', rating: 5, daysAgo: 40, text: 'Ang sarap, parang dessert pero may espresso kick. Loved it, will order again.' },
  { itemId: 'dirty-ube-latte', name: '', rating: 3, daysAgo: 28, text: 'Presentation is nice pero medyo watered down yung espresso layer. Still okay lang.' },
  { itemId: 'dirty-ube-latte', name: 'Sheena', rating: 2, daysAgo: 18, text: 'Too sweet for my taste and it took forever, mabagal ang line kanina.' },
  { itemId: 'dirty-ube-latte', name: 'Paolo', rating: 4, daysAgo: 7, text: 'Great flavor, rich ube taste. Presyo is a bit steep but okay for a treat.' },
  { itemId: 'dirty-ube-latte', name: 'Trisha', rating: 5, daysAgo: 1, text: 'Perfect, ang galing ng balance ng ube at coffee. Crew was super welcoming too.' },

  { itemId: 'spanish-latte', name: 'Noel', rating: 4, daysAgo: 45, text: 'Smooth and rich, hindi sobrang tamis. Good value for the price.' },
  { itemId: 'spanish-latte', name: 'Abby', rating: 3, daysAgo: 30, text: 'Medyo matabang compared sa ibang café, pero maayos naman ang serve time.' },
  { itemId: 'spanish-latte', name: 'Carlo', rating: 5, daysAgo: 12, text: 'Consistent every time, masarap at hindi mahal. Staff is always accommodating.' },
  { itemId: 'spanish-latte', name: '', rating: 4, daysAgo: 4, text: 'Solid latte, creamy texture. Seats were a bit crowded pero okay overall.' },

  { itemId: 'cafe-con-leche', name: 'Fely', rating: 5, daysAgo: 52, text: 'Parang lola\u2019s recipe, sobrang comforting. Warm and welcoming ang staff din.' },
  { itemId: 'cafe-con-leche', name: 'Rico', rating: 3, daysAgo: 26, text: 'Okay lang, medyo bland for my taste but the price is very affordable and sulit.' },
  { itemId: 'cafe-con-leche', name: 'Ella', rating: 5, daysAgo: 6, text: 'Ang sarap, rich at hindi matamis. Mabilis din ang serve, will come back.' },

  { itemId: 'buko-pandan-cold-brew', name: 'Iya', rating: 5, daysAgo: 49, text: 'Ang sarap! Buko strips are fresh and the pandan cream is not overpowering. Must try!' },
  { itemId: 'buko-pandan-cold-brew', name: 'Bien', rating: 5, daysAgo: 35, text: 'Perfect for summer, refreshing at hindi sobrang tamis. Ambiance is very cozy too.' },
  { itemId: 'buko-pandan-cold-brew', name: '', rating: 2, daysAgo: 22, text: 'Overpriced for the size and it was watered down by the time I got it, medyo mabagal ang line.' },
  { itemId: 'buko-pandan-cold-brew', name: 'Grace', rating: 4, daysAgo: 10, text: 'Really good, creamy at fresh ang lasa. Presyo is a bit mahal but worth it once in a while.' },
  { itemId: 'buko-pandan-cold-brew', name: 'Marc', rating: 5, daysAgo: 3, text: 'Best cold brew I\u2019ve had, sobrang bango at balanced. Staff recommended it and it did not disappoint.' },

  { itemId: 'calamansi-iced-tea', name: 'Dan', rating: 4, daysAgo: 44, text: 'Refreshing and sulit sa presyo. Good balance of sour and sweet.' },
  { itemId: 'calamansi-iced-tea', name: 'Pia', rating: 5, daysAgo: 24, text: 'Ang sarap, hindi sobrang asim. Affordable too, perfect merienda drink.' },
  { itemId: 'calamansi-iced-tea', name: '', rating: 3, daysAgo: 8, text: 'Okay lang, medyo tubig-tubig yung lasa pero maayos ang serve.' },

  { itemId: 'sagot-gulaman-cooler', name: 'Wena', rating: 5, daysAgo: 38, text: 'Nakakamiss na lasa, ang sarap ng syrup and generous ang sago. Sulit talaga.' },
  { itemId: 'sagot-gulaman-cooler', name: 'Bogs', rating: 4, daysAgo: 15, text: 'Good classic drink, hindi sobrang tamis. Malinis ang cup and seats around too.' },
  { itemId: 'sagot-gulaman-cooler', name: 'Neri', rating: 2, daysAgo: 5, text: 'Small portion, konti lang ang sago for the price. Taste was fine naman.' },

  { itemId: 'ube-frappe', name: 'Jaja', rating: 5, daysAgo: 48, text: 'Ang sarap, sobrang creamy at hindi artificial ang lasa ng ube. Must-try talaga!' },
  { itemId: 'ube-frappe', name: 'Erwin', rating: 4, daysAgo: 31, text: 'Rich and smooth, presyo is a bit mahal but the portion is generous naman.' },
  { itemId: 'ube-frappe', name: '', rating: 3, daysAgo: 19, text: 'Sobrang tamis for me, pero mabilis naman ang serve and crew was friendly.' },
  { itemId: 'ube-frappe', name: 'Liza', rating: 5, daysAgo: 11, text: 'Perfect blend, ang galing! Ambiance was cozy and Instagrammable too.' },
  { itemId: 'ube-frappe', name: 'Tonio', rating: 5, daysAgo: 2, text: 'Best frappe in the area, balanced sweetness at maganda ang presentation.' },

  { itemId: 'matcha-frappe', name: 'Cams', rating: 4, daysAgo: 41, text: 'Smooth matcha, not too bitter. Good value and mabilis ang line kanina.' },
  { itemId: 'matcha-frappe', name: 'Owen', rating: 2, daysAgo: 27, text: 'Matabang, parang konti lang ang matcha. Overpriced din for what you get.' },
  { itemId: 'matcha-frappe', name: 'Steph', rating: 5, daysAgo: 13, text: 'Ang sarap, creamy and well balanced. Crew was accommodating with my requests too.' },
  { itemId: 'matcha-frappe', name: '', rating: 4, daysAgo: 3, text: 'Really good, consistent quality every visit. Seats a bit noisy during peak hours.' },

  { itemId: 'mocha-cookies-frappe', name: 'Reign', rating: 5, daysAgo: 36, text: 'Sobrang sarap, parang milkshake pero may coffee kick. Kids loved it too!' },
  { itemId: 'mocha-cookies-frappe', name: 'Bry', rating: 3, daysAgo: 17, text: 'Okay lang, medyo matamis at melted quickly. Presentation was nice though.' },
  { itemId: 'mocha-cookies-frappe', name: 'Faith', rating: 5, daysAgo: 4, text: 'Delicious, generous cookie crumbles. Fast service and malinis ang table.' },

  { itemId: 'bibingka-waffle', name: 'Momon', rating: 5, daysAgo: 46, text: 'Ang galing ng concept, crispy sa labas malambot sa loob. Salted egg complements it well.' },
  { itemId: 'bibingka-waffle', name: 'Lian', rating: 4, daysAgo: 29, text: 'Really good, authentic bibingka taste. Portion could be bigger for the presyo.' },
  { itemId: 'bibingka-waffle', name: '', rating: 2, daysAgo: 16, text: 'Soggy when it arrived and toppings were sparse. Service was mabagal din.' },
  { itemId: 'bibingka-waffle', name: 'Karlo', rating: 5, daysAgo: 6, text: 'Best merienda find, sobrang sarap at malinis ang plating. Staff recommended toppings, ang bait.' },

  { itemId: 'sisig-rice-bowl', name: 'Danny', rating: 5, daysAgo: 43, text: 'Sizzling and flavorful, parang carinderia favorite pero mas malinis ang presentation. Sulit!' },
  { itemId: 'sisig-rice-bowl', name: 'Beth', rating: 4, daysAgo: 25, text: 'Masarap, may kick. Portion is generous, worth the price talaga.' },
  { itemId: 'sisig-rice-bowl', name: '', rating: 3, daysAgo: 14, text: 'Medyo maalat for my taste but the rice and egg were good naman.' },
  { itemId: 'sisig-rice-bowl', name: 'Angelo', rating: 1, daysAgo: 5, text: 'Order was wrong, mali ang binigay and it was cold by the time we noticed. Disappointed.' },

  { itemId: 'tapa-sandwich', name: 'Rovic', rating: 5, daysAgo: 39, text: 'Ang sarap ng tapa, garlic aioli is a great touch. Bread was fresh too.' },
  { itemId: 'tapa-sandwich', name: 'Nikki', rating: 4, daysAgo: 20, text: 'Solid sandwich, sulit sa presyo. Atchara balanced out the richness nicely.' },
  { itemId: 'tapa-sandwich', name: '', rating: 3, daysAgo: 7, text: 'Okay lang, medyo dry ang bread pero maayos naman ang filling.' },

  { itemId: 'ensaymada-french-toast', name: 'Tin', rating: 5, daysAgo: 32, text: 'Sobrang sarap, buttery and rich. Perfect with the Spanish latte pairing.' },
  { itemId: 'ensaymada-french-toast', name: 'Robert', rating: 2, daysAgo: 12, text: 'Too sweet and greasy, hindi ko nagustuhan. Presyo is also steep for the size.' },
  { itemId: 'ensaymada-french-toast', name: 'Mae', rating: 5, daysAgo: 1, text: 'Amazing dessert-breakfast hybrid, ang galing ng texture. Highly recommend.' },

  { itemId: 'puto-bumbong', name: 'Lola Nena', rating: 5, daysAgo: 53, text: 'Sobrang sarap, parang tunay na Simbang Gabi treat kahit hindi Disyembre. Ang bango!' },
  { itemId: 'puto-bumbong', name: 'Jun', rating: 4, daysAgo: 34, text: 'Authentic taste, hindi sobrang tamis. Konti lang ang serving pero masarap naman.' },
  { itemId: 'puto-bumbong', name: '', rating: 5, daysAgo: 23, text: 'Ang galing, malambot at fresh ang coconut. Staff was very accommodating with orders.' },
  { itemId: 'puto-bumbong', name: 'Camille', rating: 3, daysAgo: 9, text: 'Okay lang, medyo matigas na yung butter nung dumating. Service was fast naman.' },

  { itemId: 'kutsinta', name: 'Aris', rating: 4, daysAgo: 42, text: 'Good chewy texture, hindi sobrang tamis. Sulit sa presyo for a merienda snack.' },
  { itemId: 'kutsinta', name: 'Bebang', rating: 5, daysAgo: 19, text: 'Ang sarap, parang galing sa palengke pero mas malinis. Highly recommend.' },
  { itemId: 'kutsinta', name: '', rating: 2, daysAgo: 6, text: 'Medyo stale, hindi na malambot. Disappointing kasi ang mahal pa ng price.' },

  { itemId: 'biko', name: 'Doods', rating: 5, daysAgo: 37, text: 'Sobrang sarap ng latik topping, hindi sobrang tamis. Perfect with kape.' },
  { itemId: 'biko', name: 'Ivy', rating: 5, daysAgo: 18, text: 'Ang galing, rich coconut flavor. Best biko I\u2019ve had in a café setting.' },
  { itemId: 'biko', name: 'Marlon', rating: 3, daysAgo: 4, text: 'Okay lang, medyo oily ang latik pero lasa is good naman.' },

  { itemId: 'suman-sa-lihiya', name: 'Chichay', rating: 4, daysAgo: 30, text: 'Classic and authentic, sulit ang serving. Coconut syrup was generous too.' },
  { itemId: 'suman-sa-lihiya', name: 'Ferdz', rating: 2, daysAgo: 11, text: 'Matabang for me, konti lang din ang syrup. Presentation was okay naman.' },
  { itemId: 'suman-sa-lihiya', name: 'Grace L.', rating: 5, daysAgo: 2, text: 'Ang sarap, malambot at authentic ang lasa. Banana leaf wrap made it extra special.' },
];
