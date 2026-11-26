/* ===================== KONUM & İKLİM MOTORU ===================== */
/* [plaka, ad, enlem, boylam, merkez rakım m, Ocak ort °C, Temmuz ort °C, yıllık yağış mm, kıyı(1), nemli(1), toprak eğilimi k/n/a, yöresel ürünler]
   Değerler MGM uzun yıllık ortalamalarına yakın, il merkezi için yaklaşık değerlerdir. */
const IL=[
[1,"Adana",37.00,35.32,23,9.6,28.1,670,1,0,"k","Narenciye, karpuz, pamuk, yer fıstığı"],
[2,"Adıyaman",37.76,38.28,672,3.9,30.1,720,0,0,"k","Antep fıstığı, üzüm, nar, tütün"],
[3,"Afyonkarahisar",38.76,30.54,1034,-0.3,22.0,420,0,0,"k","Vişne, patates, haşhaş, şeker pancarı"],
[4,"Ağrı",39.72,43.05,1632,-10.5,21.6,520,0,0,"n","Arpa, buğday, yem bitkileri"],
[5,"Amasya",40.65,35.83,412,2.4,23.4,460,0,0,"k","Amasya elması, kiraz, bamya, şeftali"],
[6,"Ankara",39.93,32.86,891,0.3,23.5,390,0,0,"k","Ankara armudu, vişne, Beypazarı havucu"],
[7,"Antalya",36.89,30.70,47,10.0,28.3,1060,1,0,"k","Narenciye, muz, avokado, sera sebzesi"],
[8,"Artvin",41.18,41.82,600,3.0,20.5,690,0,1,"a","Fındık, kivi, ceviz, bal"],
[9,"Aydın",37.84,27.84,56,8.3,28.2,640,0,0,"k","İncir, zeytin, kestane, pamuk"],
[10,"Balıkesir",39.65,27.88,139,5.0,24.6,580,0,0,"n","Zeytin (Edremit), domates, şeftali"],
[11,"Bilecik",40.14,29.98,539,2.6,21.6,450,0,0,"n","Nar (Osmaneli), ayva, kiraz"],
[12,"Bingöl",38.88,40.50,1177,-3.6,26.2,940,0,0,"n","Ceviz, dut, bal"],
[13,"Bitlis",38.40,42.11,1573,-4.6,22.6,1150,0,0,"n","Ceviz, elma (Ahlat), bal"],
[14,"Bolu",40.73,31.61,743,-0.5,19.5,550,0,0,"n","Patates, fındık (kuzey ilçeler), kestane"],
[15,"Burdur",37.72,30.29,967,1.7,24.0,430,0,0,"k","Gül, kiraz, şeker pancarı"],
[16,"Bursa",40.18,29.07,100,5.3,23.9,710,0,0,"n","Şeftali, kestane, siyah incir, zeytin (Gemlik)"],
[17,"Çanakkale",40.15,26.41,6,6.2,24.9,620,1,0,"n","Domates, zeytin, şarap üzümü"],
[18,"Çankırı",40.60,33.61,751,-0.8,22.4,400,0,0,"k","Buğday, nohut, elma"],
[19,"Çorum",40.55,34.95,776,-0.5,21.6,440,0,0,"k","Nohut (leblebi), çeltik (Osmancık), buğday"],
[20,"Denizli",37.78,29.08,425,5.8,27.0,560,0,0,"k","Çal üzümü, nar, pamuk"],
[21,"Diyarbakır",37.91,40.24,674,1.8,31.2,490,0,0,"k","Karpuz, buğday, pamuk, mercimek"],
[22,"Edirne",41.68,26.56,51,2.6,24.1,600,0,0,"n","Ayçiçeği, çeltik, kavun"],
[23,"Elazığ",38.67,39.22,990,-1.4,27.2,410,0,0,"k","Öküzgözü üzümü, kayısı, dut"],
[24,"Erzincan",39.75,39.49,1218,-4.6,24.3,380,0,0,"k","Kayısı (Kemaliye), elma, dut"],
[25,"Erzurum",39.90,41.27,1758,-8.6,19.6,420,0,0,"n","Patates, arpa, yem bitkileri"],
[26,"Eskişehir",39.78,30.52,789,-0.2,21.7,380,0,0,"k","Şeker pancarı, buğday, ayçiçeği"],
[27,"Gaziantep",37.07,37.38,855,2.5,27.3,550,0,0,"k","Antep fıstığı, zeytin, üzüm, biber"],
[28,"Giresun",40.91,38.39,37,7.1,22.6,1270,1,1,"a","Fındık, kiraz, kivi"],
[29,"Gümüşhane",40.46,39.48,1219,-1.8,21.3,460,0,0,"n","Dut (pestil-köme), elma, ceviz"],
[30,"Hakkari",37.57,43.74,1728,-5.2,24.6,750,0,0,"n","Ceviz, bal, dut"],
[31,"Hatay",36.20,36.16,100,8.1,27.9,1130,0,0,"k","Zeytin, narenciye, defne, nar"],
[32,"Isparta",37.76,30.55,997,1.6,23.3,520,0,0,"k","Gül, elma (Eğirdir), kiraz, lavanta"],
[33,"Mersin",36.80,34.63,3,10.4,27.9,590,1,0,"k","Narenciye, muz, çilek (Silifke), sera"],
[34,"İstanbul",41.01,28.98,39,6.0,23.5,820,1,0,"n","Sebze, çilek (Şile), fidan"],
[35,"İzmir",38.42,27.13,29,8.8,27.8,690,1,0,"k","Zeytin, sultaniye üzüm, incir, enginar"],
[36,"Kars",40.61,43.10,1775,-11.0,17.5,500,0,0,"n","Arpa, yem bitkileri, patates"],
[37,"Kastamonu",41.38,33.78,800,-0.6,19.6,480,0,0,"n","Taşköprü sarımsağı, kestane, ceviz"],
[38,"Kayseri",38.72,35.49,1094,-2.4,22.5,390,0,0,"k","Elma, üzüm (Talas), kuru fasulye"],
[39,"Kırklareli",41.73,27.22,232,2.8,23.5,560,0,0,"n","Ayçiçeği, buğday, üzüm"],
[40,"Kırşehir",39.15,34.17,1007,-0.2,23.2,380,0,0,"k","Buğday, kuru fasulye, ceviz"],
[41,"Kocaeli",40.77,29.92,76,6.9,23.6,800,1,0,"n","Sebze, fındık (Kandıra), çilek"],
[42,"Konya",37.87,32.48,1031,-0.2,23.4,330,0,0,"k","Buğday, şeker pancarı, kiraz, elma"],
[43,"Kütahya",39.42,29.98,969,-0.2,20.5,560,0,0,"k","Buğday, patates, vişne"],
[44,"Malatya",38.35,38.31,948,-0.1,27.0,380,0,0,"k","Kayısı, kiraz, elma"],
[45,"Manisa",38.61,27.43,71,6.9,28.3,740,0,0,"k","Çekirdeksiz üzüm, zeytin, kiraz (Salihli)"],
[46,"Kahramanmaraş",37.58,36.94,572,4.6,28.8,720,0,0,"k","Maraş biberi, nar, ceviz"],
[47,"Mardin",37.31,40.73,1050,2.0,28.9,660,0,0,"k","Badem, üzüm, buğday"],
[48,"Muğla",37.21,28.36,646,5.0,25.8,1170,0,0,"k","Zeytin, çam balı, narenciye (Fethiye-Dalaman)"],
[49,"Muş",38.75,41.49,1320,-9.0,23.6,770,0,0,"n","Şeker pancarı, buğday, yem bitkileri"],
[50,"Nevşehir",38.62,34.72,1260,-0.9,21.7,410,0,0,"k","Şarap üzümü, patates, kabak çekirdeği"],
[51,"Niğde",37.97,34.68,1211,-0.2,22.6,340,0,0,"k","Elma, patates, lahana"],
[52,"Ordu",40.98,37.88,5,7.0,22.6,1040,1,1,"a","Fındık, kivi, bal"],
[53,"Rize",41.02,40.52,9,6.8,22.4,2250,1,1,"a","Çay, kivi, mandalina (Ardeşen)"],
[54,"Sakarya",40.77,30.40,30,6.0,23.2,840,0,1,"n","Fındık, mısır, kestane"],
[55,"Samsun",41.29,36.33,4,6.9,22.8,720,1,1,"n","Fındık, çeltik (Bafra), tütün, sebze"],
[56,"Siirt",37.93,41.94,896,2.8,30.0,700,0,0,"k","Siirt fıstığı, nar, incir"],
[57,"Sinop",42.03,35.15,32,7.0,21.9,680,1,1,"n","Fındık, mısır, sebze"],
[58,"Sivas",39.75,37.02,1285,-3.7,19.8,430,0,0,"k","Buğday, şeker pancarı, elma (Suşehri)"],
[59,"Tekirdağ",40.98,27.51,4,5.2,23.4,580,1,0,"n","Ayçiçeği, şarap üzümü, buğday"],
[60,"Tokat",40.31,36.55,608,1.9,22.0,450,0,0,"k","Bağ yaprağı, domates, kiraz, ceviz"],
[61,"Trabzon",41.00,39.73,30,7.2,23.0,820,1,1,"a","Fındık, Trabzon hurması, kivi"],
[62,"Tunceli",39.11,39.55,980,-1.5,26.5,840,0,0,"n","Ceviz, dut, bal"],
[63,"Şanlıurfa",37.16,38.79,547,5.4,32.0,460,0,0,"k","İsot biberi, pamuk, Antep fıstığı"],
[64,"Uşak",38.68,29.41,919,1.7,23.2,550,0,0,"k","Buğday, tütün, haşhaş"],
[65,"Van",38.50,43.38,1675,-3.6,22.0,390,0,0,"n","Elma (Erciş), buğday, yem bitkileri"],
[66,"Yozgat",39.82,34.81,1301,-2.3,19.6,580,0,0,"k","Buğday, kuru fasulye, patates"],
[67,"Zonguldak",41.45,31.79,135,6.1,21.4,1240,1,1,"a","Fındık, mısır, kestane"],
[68,"Aksaray",38.37,34.03,980,0.3,23.6,350,0,0,"k","Patates, elma, kayısı"],
[69,"Bayburt",40.26,40.23,1584,-6.5,19.0,450,0,0,"n","Patates, arpa, yem bitkileri"],
[70,"Karaman",37.18,33.22,1025,0.4,23.4,330,0,0,"k","Elma, buğday, şeker pancarı"],
[71,"Kırıkkale",39.85,33.51,748,0.5,24.6,380,0,0,"k","Buğday, kuru fasulye"],
[72,"Batman",37.88,41.13,540,2.9,31.3,480,0,0,"k","Pamuk, buğday, karpuz"],
[73,"Şırnak",37.52,42.46,1350,0.5,27.0,700,0,0,"k","Ceviz, bal, üzüm"],
[74,"Bartın",41.64,32.34,30,5.0,22.0,1040,0,1,"a","Fındık, kestane, sebze"],
[75,"Ardahan",41.11,42.70,1829,-10.5,15.9,550,0,0,"n","Yem bitkileri, arpa, patates"],
[76,"Iğdır",39.92,44.05,858,-3.5,26.5,260,0,0,"k","Kayısı, kavun, pamuk"],
[77,"Yalova",40.66,29.27,4,6.6,23.5,750,1,0,"n","Süs bitkisi ve fidan, kivi, sebze"],
[78,"Karabük",41.20,32.63,278,2.6,22.6,470,0,0,"n","Safran (Safranbolu), ceviz, sebze"],
[79,"Kilis",36.72,37.12,638,5.5,28.2,500,0,0,"k","Zeytin, üzüm, Antep fıstığı"],
[80,"Osmaniye",37.07,36.25,120,8.3,28.0,800,0,0,"k","Yer fıstığı, narenciye, pamuk"],
[81,"Düzce",40.84,31.16,146,4.6,22.0,830,0,1,"a","Fındık, kivi, mısır"]
].map(a=>({pl:a[0],n:a[1],lat:a[2],lon:a[3],alt:a[4],jan:a[5],jul:a[6],rain:a[7],c:a[8],h:a[9],soil:a[10],yr:a[11]}));
const ILP=pl=>IL.find(x=>x.pl===+pl);

const MIKRO={
 ova:{n:"Ova / düzlük",e:"🌾",d:"Standart koşul."},
 vadi:{n:"Vadi tabanı / çukur",e:"🕳️",d:"Soğuk hava birikir: don daha geç biter, kış daha sert."},
 guney:{n:"Güneye bakan yamaç",e:"☀️",d:"Daha sıcak, don erken biter."},
 kuzey:{n:"Kuzeye bakan yamaç",e:"🌥️",d:"Daha serin, don geç biter."},
 tepe:{n:"Tepe / açık sırt",e:"🌬️",d:"Soğuk hava akıp gider ama rüzgâr sert."},
 deniz:{n:"Deniz / göl kenarı (<5 km)",e:"🌊",d:"Su kütlesi kışı yumuşatır, donu azaltır."},
 kent:{n:"Şehir içi / bina arası",e:"🏙️",d:"Isı adası: biraz daha ılık."},
 sera:{n:"Sera / tünel örtü kullanacağım",e:"🏠",d:"Sezonu her iki uçtan ~4-6 hafta uzatır."}
};
let LOC=LS.get("cd_loc",null);
if(!LOC){const old={akdeniz:7,marmara:16,karadeniz:61,ic:6,dogu:25,gdogu:27}[LS.get("cd_region","marmara")]||16;LOC={il:old,ilce:"",koy:"",alt:null,mikro:["ova"],water:"var",soil:"bilmiyorum",set:false}}
function saveLoc(){LS.set("cd_loc",LOC);CLIM=null}

let CLIM=null;
const doy2date=d=>{const x=new Date(NOW.getFullYear(),0,Math.round(d));return x.getDate()+" "+AY[x.getMonth()]};
const doy2m=d=>new Date(NOW.getFullYear(),0,Math.round(d)).getMonth()+1;
/* MGM resmî iklim istatistikleri: j=Ocak ort, jl=Temmuz ort, mn=12 aylık ortalama en düşük, jm=Ocak ort. en düşük, r=yıllık yağış, rec=kayıtlı en düşük; s:"mgm" uzun yıllar il tablosu, "pdf" MGM iklim sınıflandırmaları yayını (1971-2000) */
const MGM={"1":{"j":9.6,"jl":28.3,"s":"mgm","mn":[5.3,6.1,8.3,12.0,15.9,19.9,23.1,23.5,20.3,15.9,10.9,7.0],"rec":-8.1},"2":{"j":4.3,"jl":30.9,"s":"pdf","mn":[1.8,2.5,5.9,10.0,14.7,20.1,24.1,23.9,19.4,14.2,7.6,3.6]},"3":{"j":0.6,"jl":21.8,"s":"mgm","mn":[-3.4,-2.4,0.1,4.3,8.2,11.4,13.9,13.8,10.0,5.9,1.8,-1.2],"rec":-27.0},"4":{"j":-10.4,"jl":21.1,"s":"mgm","mn":[-15.4,-14.3,-7.7,0.8,5.3,8.3,12.2,12.0,7.0,2.1,-3.4,-10.4],"r":524,"rec":-45.6},"68":{"j":0.6,"jl":23.6,"s":"mgm","mn":[-3.4,-2.2,1.4,5.7,9.7,13.2,16.3,16.1,11.5,6.9,2.1,-1.2],"r":358,"rec":-29.0},"5":{"j":2.3,"jl":23.8,"s":"pdf","r":461,"rec":-21.0},"6":{"j":0.4,"jl":23.5,"s":"mgm","mn":[-3.1,-2.2,0.8,5.5,9.7,13.0,15.9,16.1,11.9,7.2,2.6,-0.6],"r":392,"rec":-24.9},"31":{"j":8.0,"jl":27.0,"s":"pdf"},"7":{"j":10.1,"jl":28.6,"s":"mgm","mn":[6.1,6.4,8.1,11.3,15.3,19.7,22.9,22.9,19.6,15.4,10.9,7.7],"rec":-4.6},"75":{"j":-11.8,"jl":16.3,"s":"pdf"},"8":{"j":2.1,"jl":20.3,"s":"pdf"},"9":{"j":8.2,"jl":28.4,"s":"mgm","mn":[4.4,5.1,6.7,10.2,14.3,18.3,20.7,20.5,16.9,12.9,9.0,5.9],"rec":-11.0},"10":{"j":4.9,"jl":25.7,"s":"mgm","mn":[1.0,1.7,3.4,6.4,10.4,15.1,18.1,18.6,14.3,9.9,5.3,2.6],"rec":-18.8},"74":{"j":3.8,"jl":21.7,"s":"pdf"},"72":{"j":2.6,"jl":30.3,"s":"mgm","mn":[-1.4,0.0,3.6,7.9,11.4,15.9,20.2,19.7,15.1,10.1,4.2,0.6],"rec":-24.0},"69":{"j":-6.9,"jl":18.9,"s":"pdf","mn":[-9.7,-8.8,-3.5,1.7,5.8,8.6,11.4,11.6,7.7,4.0,-2.0,-6.9]},"11":{"j":2.3,"jl":21.8,"s":"pdf","mn":[-0.2,0.5,2.5,6.7,10.9,14.3,16.3,16.5,13.2,9.6,5.7,2.0],"rec":-16.0},"12":{"j":-2.6,"jl":26.7,"s":"pdf"},"13":{"j":-4.2,"jl":22.7,"s":"mgm","mn":[-7.9,-7.2,-2.7,3.0,7.2,11.7,15.9,16.2,11.6,6.3,0.7,-4.8],"rec":-24.4},"14":{"j":0.5,"jl":19.5,"s":"pdf"},"15":{"j":2.3,"jl":24.4,"s":"pdf"},"16":{"j":5.4,"jl":24.6,"s":"mgm","mn":[1.8,2.2,3.6,7.2,11.4,15.0,17.3,17.4,13.8,10.2,6.5,3.6],"rec":-20.5},"17":{"j":6.4,"jl":25.2,"s":"mgm","mn":[3.3,3.5,4.8,8.4,12.8,16.7,19.5,19.7,16.2,12.2,8.7,5.5],"rec":-11.5},"18":{"j":-0.4,"jl":23.1,"s":"mgm","mn":[-3.8,-3.0,-0.1,4.6,8.7,12.0,14.3,14.1,9.8,5.2,0.6,-1.7],"r":428,"rec":-25.0},"19":{"j":-0.7,"jl":20.6,"s":"pdf"},"20":{"j":5.5,"jl":27.1,"s":"pdf","mn":[2.7,3.6,6.0,9.7,14.2,18.6,21.6,21.5,17.2,12.5,7.5,4.4]},"21":{"j":1.8,"jl":31.0,"s":"mgm","mn":[-2.2,-1.0,2.5,7.0,11.3,16.7,21.7,21.1,16.1,10.1,4.2,-0.1],"rec":-24.2},"81":{"j":3.8,"jl":22.5,"s":"mgm","mn":[0.6,1.5,3.5,7.3,11.3,14.8,17.0,17.1,13.5,9.9,5.4,2.6],"rec":-20.5},"22":{"j":2.8,"jl":24.8,"s":"mgm","mn":[-0.4,0.5,3.0,7.1,11.7,15.6,17.5,17.4,13.6,9.3,5.3,1.5],"rec":-19.5},"23":{"j":-0.7,"jl":27.2,"s":"mgm","mn":[-3.8,-2.9,1.0,6.5,10.9,15.4,19.4,19.3,14.6,8.9,3.2,-1.1],"rec":-22.6},"24":{"j":-2.8,"jl":23.8,"s":"mgm","mn":[-6.8,-5.3,-0.7,4.8,8.8,12.3,15.6,15.5,11.0,5.9,0.8,-3.9],"rec":-31.2},"25":{"j":-9.1,"jl":19.2,"s":"mgm","mn":[-13.9,-12.6,-7.0,0.1,4.3,7.3,11.1,11.2,6.4,1.7,-3.8,-10.2],"rec":-37.2},"26":{"j":0.2,"jl":22.1,"s":"mgm","mn":[-3.7,-3.4,-0.8,3.2,7.3,11.3,13.8,13.8,9.3,5.0,0.3,-1.6],"rec":-28.6},"27":{"j":3.2,"jl":28.1,"s":"mgm","mn":[-0.5,0.2,3.1,7.4,12.0,17.3,21.3,21.1,16.4,10.2,4.7,1.2],"rec":-17.5},"28":{"j":7.0,"jl":22.7,"s":"pdf"},"29":{"j":-1.7,"jl":20.0,"s":"mgm","mn":[-5.4,-4.8,-1.0,3.8,7.6,10.9,13.9,14.0,10.3,6.0,0.9,-2.9],"rec":-25.7},"30":{"j":-4.4,"jl":24.8,"s":"mgm","mn":[-7.8,-6.6,-1.6,4.2,9.3,14.2,18.4,18.4,14.2,8.0,1.3,-4.5],"rec":-23.4},"76":{"j":-3.5,"jl":25.8,"s":"pdf"},"32":{"j":1.9,"jl":23.5,"s":"mgm","mn":[-1.8,-1.2,1.0,4.9,8.7,12.5,15.5,15.4,11.1,6.9,2.8,-0.1],"rec":-21.0},"34":{"j":6.8,"jl":24.7,"s":"mgm","mn":[4.2,4.2,5.5,9.2,13.6,18.0,20.5,20.8,17.6,13.7,9.9,6.5],"rec":-9.0},"35":{"j":8.7,"jl":28.0,"s":"mgm","mn":[5.7,6.1,7.5,11.0,15.3,19.7,22.3,22.2,18.5,14.5,10.6,7.5],"rec":-8.2},"46":{"j":4.9,"jl":28.4,"s":"mgm","mn":[1.5,2.5,5.8,9.9,14.1,18.8,22.2,22.3,18.5,13.0,7.2,3.4],"rec":-9.6},"70":{"j":-0.1,"jl":23.4,"s":"pdf"},"36":{"j":-10.7,"jl":17.6,"s":"mgm","mn":[-16.2,-14.6,-8.1,-0.6,3.9,6.8,10.0,9.8,5.4,0.5,-4.7,-11.6],"rec":-37.0},"37":{"j":-1.2,"jl":20.0,"s":"pdf"},"38":{"j":-2.5,"jl":22.2,"s":"pdf","mn":[-5.4,-4.5,-0.1,3.9,7.6,11.0,13.5,13.3,9.0,4.9,-0.5,-3.6]},"79":{"j":5.5,"jl":27.8,"s":"pdf"},"71":{"j":0.0,"jl":24.2,"s":"pdf"},"39":{"j":3.0,"jl":23.9,"s":"mgm","mn":[0.2,1.0,3.1,7.2,11.6,15.6,17.9,17.8,14.2,9.9,6.0,2.4],"rec":-15.8},"40":{"j":-0.1,"jl":23.2,"s":"mgm","mn":[-4.1,-3.1,-0.1,4.4,8.6,12.4,15.7,15.7,11.2,6.1,1.2,-1.8],"rec":-28.0},"41":{"j":6.0,"jl":23.4,"s":"pdf"},"42":{"j":-0.1,"jl":23.6,"s":"mgm","mn":[-4.1,-3.3,-0.2,4.4,8.6,12.7,16.0,15.8,11.1,5.9,0.9,-2.2],"rec":-28.2},"43":{"j":0.5,"jl":20.9,"s":"mgm","mn":[-3.2,-2.3,-0.1,3.9,7.9,11.0,13.2,13.2,9.3,5.7,2.0,-1.0],"rec":-28.1},"44":{"j":-0.2,"jl":27.1,"s":"mgm","mn":[-3.2,-2.0,2.3,7.6,12.0,16.3,20.0,20.0,15.6,10.0,4.0,-0.7],"rec":-22.2},"45":{"j":6.7,"jl":28.1,"s":"mgm","mn":[3.1,3.7,5.4,9.0,13.4,17.7,20.6,20.5,16.3,11.9,7.6,4.6],"r":706,"rec":-17.5},"47":{"j":3.1,"jl":29.9,"s":"mgm","mn":[0.7,1.5,4.7,9.9,15.1,20.4,24.6,24.8,20.9,14.7,8.2,3.0],"rec":-14.0},"33":{"j":10.4,"jl":27.9,"s":"mgm","mn":[6.5,7.0,9.4,13.1,17.0,21.0,24.2,24.5,21.2,16.5,11.8,8.1],"r":605,"rec":-6.6},"48":{"j":5.3,"jl":26.0,"s":"pdf"},"49":{"j":-6.8,"jl":25.1,"s":"mgm","mn":[-10.3,-9.3,-2.6,4.4,8.9,12.9,17.2,17.2,12.4,7.0,0.8,-5.5],"rec":-34.4},"50":{"j":-0.1,"jl":21.4,"s":"mgm","mn":[-3.6,-2.6,0.7,5.1,8.9,11.7,13.7,13.6,10.5,6.8,2.5,-1.3],"rec":-23.6},"51":{"j":-0.9,"jl":22.4,"s":"pdf"},"52":{"j":6.4,"jl":22.7,"s":"pdf"},"80":{"j":8.4,"jl":27.8,"s":"pdf"},"53":{"j":6.2,"jl":22.6,"s":"pdf","mn":[3.9,3.7,5.4,8.5,13.2,17.5,20.5,21.2,17.7,13.9,8.8,5.6]},"54":{"j":5.7,"jl":22.9,"s":"pdf"},"55":{"j":7.3,"jl":23.3,"s":"mgm","mn":[4.2,4.0,4.7,7.9,12.1,16.3,19.2,19.8,16.6,13.0,9.4,6.4],"rec":-9.8},"63":{"j":5.7,"jl":32.1,"s":"mgm","mn":[2.2,3.0,5.9,10.4,15.4,20.7,24.4,24.1,20.1,14.7,8.6,4.1],"rec":-12.4},"56":{"j":2.8,"jl":30.7,"s":"mgm","mn":[-0.4,0.7,4.2,9.1,13.7,19.2,23.6,23.4,18.9,12.9,6.5,1.8],"rec":-19.3},"57":{"j":6.6,"jl":22.5,"s":"pdf"},"58":{"j":-3.3,"jl":20.1,"s":"mgm","mn":[-7.2,-6.2,-2.0,3.1,7.0,9.7,11.8,11.8,8.2,4.2,-0.2,-4.2],"rec":-34.4},"59":{"j":4.9,"jl":23.8,"s":"mgm","mn":[2.1,2.5,4.2,8.1,12.7,16.8,19.1,19.5,16.2,12.1,8.2,4.4],"rec":-13.5},"60":{"j":2.0,"jl":22.2,"s":"mgm","mn":[-1.5,-0.5,2.5,6.7,10.2,13.3,15.6,15.9,12.4,8.3,3.5,0.5],"rec":-23.4},"61":{"j":7.6,"jl":23.1,"s":"mgm","mn":[4.8,4.5,5.5,8.8,13.0,17.2,20.0,20.5,17.5,13.7,10.1,6.8],"rec":-7.4},"62":{"j":-2.1,"jl":27.3,"s":"pdf"},"64":{"j":2.4,"jl":23.5,"s":"mgm","mn":[-1.2,-0.6,1.4,5.3,9.2,12.7,15.5,15.7,12.0,8.0,3.9,0.8],"r":558,"rec":-19.9},"65":{"j":-3.1,"jl":22.3,"s":"mgm","mn":[-7.5,-7.0,-2.7,2.7,7.1,10.9,14.7,14.7,10.8,5.7,0.4,-4.4],"rec":-28.7},"77":{"j":6.4,"jl":23.4,"s":"pdf"},"66":{"j":-1.6,"jl":19.6,"s":"mgm","mn":[-5.2,-4.5,-1.5,3.2,7.4,10.5,12.9,13.1,9.5,5.4,0.8,-2.6],"rec":-24.4},"67":{"j":6.3,"jl":21.9,"s":"mgm","jm":3.6,"r":1223,"rec":-8.0}};
const FROST_T=5; // aylık ortalama en düşük 5°C altı: don riski dönemi
function climate(){
  if(CLIM)return CLIM;
  const il=ILP(LOC.il)||ILP(16),M=new Set(LOC.mikro||[]),g=MGM[il.pl]||{};
  const baseJan=g.j!=null?g.j:il.jan,baseJul=g.jl!=null?g.jl:il.jul,rain=g.r||il.rain;
  const alt=LOC.alt!=null&&LOC.alt!==""?+LOC.alt:il.alt,dA=(alt-il.alt)/100;
  let coastal=(il.c&&dA<3)||M.has("deniz");
  let adjM=-0.6*dA,adjMax=-0.62*dA; // gece/ortalama sıcaklık düzeltmeleri
  if(M.has("vadi"))adjM-=2;if(M.has("tepe"))adjM+=0.6;if(M.has("guney")){adjM+=0.5;adjMax+=0.7}if(M.has("kuzey")){adjM-=0.5;adjMax-=0.7}
  if(M.has("kent")){adjM+=1;adjMax+=0.5}if(M.has("deniz")&&!il.c){adjM+=1}
  const jan=baseJan-0.55*dA+(M.has("kent")?0.8:0),jul=baseJul+adjMax;
  const range=jul-jan,mean=(jan+jul)/2,amp=range/2;
  const hum=il.h&&coastal,Dw=coastal?(hum?2.9:3.4):(jan<-5?5:3.7),Ds=coastal?(hum?3.6:5.3):(jan<-5?8.3:7.9);
  const mids=[15,45,74,105,135,166,196,227,258,288,319,349];
  const minAt=d=>{
    if(g.mn){let i=mids.findIndex(m=>m>d);let a,b,da,db;
      if(i===-1){a=g.mn[11];b=g.mn[0];da=349;db=380}else if(i===0){a=g.mn[11];b=g.mn[0];da=-16;db=15}else{a=g.mn[i-1];b=g.mn[i];da=mids[i-1];db=mids[i]}
      return a+(b-a)*(d-da)/(db-da)+adjM;}
    const c=Math.cos(2*Math.PI*(d-15)/365);return mean-amp*c-(Dw+(Ds-Dw)*(1-c)/2)+(adjM+0.6*dA); // ortalama zaten rakıma göre düzeltildi; yalnız mikroklima eklenir
  };
  let lastF=null,firstF=null,anyFrost=false;
  for(let d=1;d<=200;d++)if(minAt(d)<FROST_T){lastF=d+1;anyFrost=true}
  for(let d=200;d<=200+240;d++){const dd=((d-1)%365)+1;if(minAt(dd)<FROST_T){firstF=d;anyFrost=true;break}}
  const rare=!anyFrost||(lastF!=null&&lastF<40&&(firstF==null||firstF>370));
  if(lastF==null)lastF=20;if(firstF==null)firstF=385;firstF=Math.min(firstF,385);
  const janMin=(g.mn?g.mn[0]:g.jm!=null?g.jm:baseJan-Dw)+adjM;
  const minAbs=janMin-(coastal?5.5+0.1*range:6+0.25*range);
  const rec=g.rec!=null?g.rec:null;
  let chill=0;
  for(let d=1;d<=365;d++){const T=mean-amp*Math.cos(2*Math.PI*(d-15)/365);chill+=T<=-3?3:T<=7?12:T<14?(14-T)/7*8:0}
  const ffd=Math.max(0,Math.round(firstF-lastF));
  const humid=!!(il.h||rain>1300);
  const soil=LOC.soil&&LOC.soil!=="bilmiyorum"?LOC.soil:({k:"kireçli",n:"nötr",a:"asidik"})[il.soil];
  const cover=M.has("sera");
  let type;
  if(jan>=8)type="Ilık kışlı Akdeniz iklimi";else if(jan>=4&&jul>=26)type="Akdeniz geçiş iklimi";else if(il.h)type="Nemli ılıman (Karadeniz) iklimi";else if(jan>=3)type="Ilıman geçiş iklimi";else if(jan>=-3)type="Karasal iklim";else type="Sert karasal (yayla) iklim";
  const k=Math.max(-2,Math.min(3,Math.round((lastF-85)/28)));
  const src=g.mn?"MGM ölçümü (aylık ortalama en düşük sıcaklıklar)":g.s?"MGM Ocak/Temmuz ortalamaları + kalibre model":"tahmin";
  CLIM={il,alt:Math.round(alt),dA,jan,jul,range,minAbs,janMin,rec,lastF,firstF,ffd,rare,chill:Math.round(chill/50)*50,rain,humid,coastal,soil,cover,type,k,M,water:LOC.water,src,measured:!!g.mn,rainMeasured:!!g.r};
  return CLIM;
}
function bloomDoy(T){const c=climate(),mean=(c.jan+c.jul)/2,amp=(c.jul-c.jan)/2;const x=Math.max(-1,Math.min(1,(mean-T)/amp));return 15+Math.acos(x)*365/(2*Math.PI)}
const locK=()=>climate().k;
const locShort=()=>{const c=climate();return LOC.ilce?LOC.ilce:c.il.n};
const locName=()=>{const c=climate();return [LOC.koy,LOC.ilce,c.il.n].filter(Boolean).join(", ")+" · "+c.alt+" m"};

/* Bitki gereksinimleri */
const REQ={
domates:{t:"warm",ffd:110,jul:20,hum:1,wet:1,days:75,pre:50},biber:{t:"warm",ffd:120,jul:21,wet:1,days:70,pre:60},patlican:{t:"warm",ffd:125,jul:22,wet:1,days:75,pre:60},
salatalik:{t:"warm",ffd:75,jul:18,hum:1,wet:1,days:55,direct:1},kabak:{t:"warm",ffd:70,jul:17,hum:1,wet:1,days:50,direct:1},fasulye:{t:"warm",ffd:75,jul:16,days:60,direct:1},
karpuz:{t:"warm",ffd:110,jul:23,dry:1,days:85,direct:1},kavun:{t:"warm",ffd:100,jul:22,dry:1,days:80,direct:1},bamya:{t:"warm",ffd:110,jul:24,days:60,direct:1,late:10},feslegen:{t:"warm",ffd:80,jul:20,days:50,direct:1},
bezelye:{t:"cool",hot:24,sp:-40,au:-75,days:70},marul:{t:"cool",hot:24,sp:-30,au:-55,days:55},ispanak:{t:"cool",hot:22,sp:-35,au:-50,days:45},turp:{t:"cool",hot:25,sp:-30,au:-35,days:30},
lahana:{t:"cool",hot:27,sp:-20,au:-90,days:100,fide:1},brokoli:{t:"cool",hot:25,sp:-20,au:-80,days:80,fide:1},pirasa:{t:"cool",hot:28,sp:-40,au:null,days:140},maydanoz:{t:"cool",hot:30,sp:-20,au:-70,days:75},
havuc:{t:"cool",hot:29,sp:-15,au:-90,days:85},patates:{t:"cool",hot:28,sp:-14,au:null,days:100,soil:"asit",ffd:90},sogan:{t:"bulb",days:110},sarimsak:{t:"bulb",cold:1,days:240},
elma:{t:"per",hard:-32,chill:800,lf:1,hum:1,hotMax:28},armut:{t:"per",hard:-28,chill:600,lf:1,hotMax:29.5},kiraz:{t:"per",hard:-25,chill:700,lf:1,hum:1,hotMax:28},seftali:{t:"per",hard:-20,chill:500,lf:1,hum:2,heat:20},
kayisi:{t:"per",hard:-22,chill:500,lf:2,hum:2,heat:20,dry:1},erik:{t:"per",hard:-28,chill:450,lf:1},incir:{t:"per",hard:-10,chill:100,heat:22,dry:1},zeytin:{t:"per",hard:-8,chill:200,heat:23,dry:1,soil:"kirec"},
ceviz:{t:"per",hard:-25,chill:500,lf:1},badem:{t:"per",hard:-18,chill:300,lf:2,heat:21,dry:1,soil:"kirec"},nar:{t:"per",hard:-12,chill:100,heat:23},limon:{t:"per",hard:-3,chill:0,heat:22,soil:"asit",pot:1},
ayva:{t:"per",hard:-25,chill:300},dut:{t:"per",hard:-25,chill:300},uzum:{t:"per",hard:-18,chill:100,heat:20,hum:1,dry:1},cilek:{t:"per",hard:-20,chill:0,soil:"asit",wet:1,berry:1},
ahududu:{t:"per",hard:-30,chill:700,hotMax:27,soil:"asit",wet:1},bogurtlen:{t:"per",hard:-20,chill:300},nane:{t:"per",hard:-25,wet:1,herb:1},biberiye:{t:"per",hard:-10,dry:1,heat:18,pot:1,herb:1},
lavanta:{t:"per",hard:-22,dry:1,soil:"kirec",herb:1},ihlamur:{t:"per",hard:-30},erguvan:{t:"per",hard:-15,dry:1},mazi:{t:"per",hard:-35,wet:1}
};
const LV=[{n:"Önerilmez",e:"⛔",c:"r"},{n:"Dikkat",e:"🟠",c:"a"},{n:"Uygun",e:"🟢",c:""},{n:"Çok uygun",e:"🌟",c:""}];

function suit(p){
  const r=REQ[p.id]||{},c=climate();let s=3;const why=[],tip=[];
  const ok=t=>why.push("✅ "+t),bad=(t,n)=>{why.push("⚠️ "+t);s-=n||1};
  const rainLow=c.rain<450,noWater=c.water==="yok",lowWater=c.water==="kisitli";
  if(r.t==="warm"){
    const f=c.ffd+(c.cover?40:0)+(r.pre?15:0);
    if(f<r.ffd-30)bad(`Dondan arınmış dönem (~${c.ffd} gün) bu bitki için çok kısa (gereken ~${r.ffd}).`,2);
    else if(f<r.ffd)bad(`Dondan arınmış dönem (~${c.ffd} gün) sınırda; erkenci çeşit ve fideyle başlayın.`);
    else ok(`Yetişme mevsimi yeterli (~${c.ffd} gün).`);
    if(c.jul<r.jul-3)bad(`Yazlar bu bitki için serin (Temmuz ort. ~${c.jul.toFixed(1)}°C).`,2);
    else if(c.jul<r.jul)bad(`Yaz sıcaklığı sınırda; güneyde, duvar önünde yetiştirin.`);
    if(!c.cover&&(f<r.ffd||c.jul<r.jul))tip.push("Tünel örtü veya sera ile sezonu 4-6 hafta uzatabilirsiniz.");
    if(c.jul>=33&&p.id!=="bamya"&&p.id!=="karpuz")tip.push("Çok sıcak yazlarda öğleden sonra gölgeleme (%30-40 file) çiçek dökümünü azaltır.");
  }
  if(r.t==="cool"){
    if(c.jul>r.hot+3){tip.push("Yaz ortası bu bitki için fazla sıcak: ilkbahar başı ve sonbahar ekimine odaklanın.");s=Math.min(s,2)}
    else if(c.jul>r.hot)tip.push("Yaz ekimleri tohuma kalkabilir; ilkbahar/sonbahar ekin.");
    else ok("Serin yazlar bu bitkiye çok uygun.");
    if(c.jan>=5&&r.au!=null)ok("Ilık kış: kış boyu tarlada yetiştirilebilir.");
    if(r.ffd&&c.ffd<r.ffd)bad("Yetişme mevsimi kısa; erkenci çeşit seçin.");
    if(r.soil==="asit"&&c.soil==="kireçli")bad("Kireçli toprakta uyuz hastalığı ve verim düşüklüğü görülebilir.");
  }
  if(r.t==="bulb"){
    if(r.cold&&c.jan>9)bad("Kışlar çok ılık; sarımsak baş oluşturmak için soğuk ister. Dişleri dikimden önce 4-6 hafta buzdolabında bekletin.");
    else ok("Kış koşulları uygun.");
    if(c.jan<-7)tip.push("Sert kışta sonbahar dikimini kalın malçla örtün veya ilkbaharda dikin.");
  }
  if(r.t==="per"){
    const m=c.minAbs-r.hard;
    if(m<-4){if(r.pot){bad(`Kış soğuğu (yıllık en düşük ~${Math.round(c.minAbs)}°C) dayanma sınırının çok altında. Ancak saksıda yetiştirip kışın içeri alabilirsiniz.`,2)}else bad(`Kış soğuğu (yıllık en düşük ~${Math.round(c.minAbs)}°C) bu bitkinin dayanma sınırının (${r.hard}°C) çok altında.`,3)}
    else if(m<0)bad(`Sert kışlarda (${Math.round(c.minAbs)}°C civarı) don zararı olabilir; korunaklı, güneyde duvar dibi seçin.`, r.pot?1:1);
    else if(m<3)tip.push("Kış soğuğu sınıra yakın; genç fidanı ilk 2 kış örtün.");
    else ok(`Kış soğuğuna dayanıklı (${r.hard}°C'ye kadar).`);
    if(c.rec!=null&&m>=0&&c.rec+(-0.6*c.dA)<r.hard-2)tip.push(`İl merkezinde ${String(c.rec).replace(".",",")}°C ölçülmüş: çok sert kışlarda zarar görebilir; genç fidanı ilk yıllarda örtün.`);
    if(r.chill){const ch=c.chill;
      if(ch<r.chill*.55)bad(`Kış soğuklaması yetersiz (~${ch} saat; gereken ~${r.chill}). Çiçeklenme düzensiz olur.`,2);
      else if(ch<r.chill*.8){bad(`Soğuklama sınırda (~${ch} saat); düşük soğuklama ihtiyaçlı çeşit seçin.`);}
      else ok(`Kış soğuklaması yeterli (~${ch} saat).`);}
    if(r.lf&&!c.rare){const bl=bloomDoy(r.lf===2?8:10),mg=c.lastF-bl;
      if(mg>0){bad(`Bu yörede ~${doy2date(bl)} civarında çiçek açar, son don ise ortalama ${doy2date(c.lastF)}: çiçekler geç dona yakalanabilir.`,r.lf===2&&mg>12?2:1);tip.push("Geç çiçeklenen çeşit seçin; vadi tabanı yerine soğuk havanın akıp gittiği yamaca dikin. Don gecesi örtü veya sisleme ile koruyun.")}
      else if(mg>-10)tip.push(`Çiçeklenme (~${doy2date(bl)}) ile son don (~${doy2date(c.lastF)}) birbirine yakın; bazı yıllarda geç don görülebilir.`);}
    if(r.heat&&c.jul<r.heat-3)bad(`Yaz sıcaklığı meyvenin olgunlaşması için yetersiz.`,2);else if(r.heat&&c.jul<r.heat)bad("Yaz sıcaklığı sınırda; güney cephe tercih edin.");
    if(r.hotMax&&c.jul>r.hotMax)bad("Sıcak yazlar bu bitkiyi zorlar; öğleden sonra gölge alan yere dikin.");
    if(r.hum&&c.humid)bad(r.hum===2?"Nemli ve yağışlı iklim mantar hastalıklarını (monilya, yaprak kıvırcıklığı) artırır.":"Nemli iklimde mantar hastalıklarına karşı düzenli koruma gerekir.",r.hum===2?1:0.5);
    if(r.dry&&c.humid)bad("Bu bitki kuru iklimi sever; aşırı nem ve yağış hastalık ve kök çürüklüğü yapar. Süzek toprak şart.");
    if(r.soil==="asit"&&c.soil==="kireçli")bad(r.strict?"Kireçli toprakta yetişmez: asidik toprak (pH 4,5-6) şart; büyük saksı veya torf-çam kabuğu ile hazırlanmış yatak kullanın.":"Kireçli toprakta demir eksikliği (sararma) görülebilir; kükürt ve organik madde ekleyin.",r.strict?2:0.5);
    if(r.soil==="kirec"&&c.soil==="asidik")bad("Asidik toprakta zayıf gelişir; tarım kireci ekleyin.",0.5);
  }
  if(r.wet&&noWater&&rainLow)bad("Yağış az ve sulama yok: bu bitki düzenli su ister.",2);
  else if(r.wet&&(noWater||(lowWater&&rainLow)))bad("Düzenli sulama gerektirir; damla sulama ve malç şart.");
  if(r.dry&&(noWater||lowWater)&&!c.humid)ok("Kurağa dayanıklı: kısıtlı suyla iyi uyum sağlar.");
  if(c.M.has("tepe")&&r.t==="per")tip.push("Rüzgârlı sırtta fidanı kazıkla destekleyin, rüzgâr kıran düşünün.");
  s=Math.max(0,Math.min(3,Math.round(s)));
  return {lv:s,why,tip};
}
function plantDates(p){
  const r=REQ[p.id]||{},c=climate(),L=c.lastF,F=c.firstF,out=[],cv=c.cover?28:0;
  const D=x=>doy2date(Math.max(1,Math.min(365,x)));
  if(r.t==="warm"){
    const T=L+(r.late||10)-cv;
    if(r.pre){out.push(["🌰 İçeride tohum ekimi",D(T-r.pre-7)+" – "+D(T-r.pre+7)]);out.push(["🪴 Fide dikimi (dışarı)",D(T)+" – "+D(T+21)])}
    else out.push(["🌰 Doğrudan ekim",D(T+4)+" – "+D(Math.min(F-r.days-10,T+60))]);
    out.push(["🧺 İlk hasat (yaklaşık)",D(T+(r.pre?0:4)+r.days)]);
    if(F<380)out.push(["❄️ Sezon sonu (ilk don)",D(F+cv)]);
  } else if(r.t==="cool"){
    out.push(["🌱 İlkbahar "+(r.fide?"fide dikimi":"ekimi"),D(L+r.sp)+" – "+D(L+r.sp+30)]);
    if(r.au!=null&&F<380)out.push(["🍂 Sonbahar "+(r.fide?"fide dikimi":"ekimi"),D(F+r.au)+" – "+D(F+r.au+21)]);
    else if(r.au!=null)out.push(["🍂 Sonbahar-kış ekimi","Eylül sonu – Kasım"]);
    out.push(["🧺 Hasat","ekimden ~"+r.days+" gün sonra"]);
  } else if(r.t==="bulb"){
    if(p.id==="sarimsak"){out.push(["🧄 Dikim",c.jan<-7?"İlkbahar: "+D(L-20)+" – "+D(L)+" (veya sonbaharda kalın malçla)":D(Math.min(F,330)-25)+" – "+D(Math.min(F,330)+10)]);out.push(["🧺 Hasat",D(L+70)+" civarı (yaprakların 1/3'ü sararınca)"])}
    else{out.push(["🧅 Arpacık dikimi",c.jan>=-3?"Sonbahar: "+D(Math.min(F,330)-20)+" / İlkbahar: "+D(L-25):"İlkbahar: "+D(L-25)+" – "+D(L)]);out.push(["🧺 Hasat",D(L+95)+" civarı"])}
  } else if(r.t==="per"){
    if(r.berry){out.push(["🍓 Fide dikimi",F<380?"Sonbahar: "+D(F-50)+" – "+D(F-25):"Ekim – Kasım"]);out.push(["🍓 İlkbahar dikimi",D(L-20)+" – "+D(L+10)])}
    else if(r.herb||r.pot&&c.minAbs<r.hard){out.push(["🪴 Dikim",D(L)+" – "+D(L+40)+(r.pot&&c.minAbs<r.hard?" (saksıda; kışın içeri)":"")])}
    else if(c.jan<-6)out.push(["🌳 Fidan dikimi","İlkbahar önerilir: "+D(L-25)+" – "+D(L)+" (toprak çözülünce, tomurcuk patlamadan)"]);
    else if(c.jan<0)out.push(["🌳 Fidan dikimi","Sonbahar: "+D(F-5)+" – "+D(F+25)+" · veya ilkbahar: "+D(L-35)+" – "+D(L-10)]);
    else out.push(["🌳 Fidan dikimi","Yaprak dökümünden Mart sonuna kadar (en iyisi Kasım-Aralık)"]);
    if(r.lf)out.push(["🌸 Geç don riski biter",c.rare?"Don nadir":D(L)]);
  }
  return out;
}
function locPlantCard(p){
  const S=suit(p),l=LV[S.lv],c=climate(),d=plantDates(p);
  return `<div class="card" style="border:2px solid ${S.lv>=2?"var(--g5)":S.lv===1?"var(--amber)":"var(--warn)"}">
   <div class="row"><b style="flex:1">📍 ${esc(locShort())} için</b><span class="tag ${l.c}" style="font-size:13px">${l.e} ${l.n}</span></div>
   <div class="sm" style="margin-top:6px">${S.why.map(w=>`<div style="margin:3px 0">${esc(w)}</div>`).join("")}${S.tip.map(t=>`<div style="margin:3px 0">💡 ${esc(t)}</div>`).join("")}</div>
   ${(()=>{const b=typeof bestVars==="function"?bestVars(p,3).filter(x=>x.s.lv>=2):[];return b.length?`<div class="sm" style="margin-top:6px">🧬 <b>Size en uygun çeşitler:</b> ${b.map(x=>esc(x.v.n)).join(", ")}</div>`:""})()}
   ${d.length?`<table class="t" style="margin-top:8px;box-shadow:none;border:1px solid var(--line)">${d.map(x=>`<tr><td class="sm"><b>${x[0]}</b></td><td class="sm">${esc(x[1])}</td></tr>`).join("")}</table>`:""}
   <div class="row wrap" style="margin-top:8px"><button class="btn ghost sm" data-go="konum">${LOC.set?"Konumu değiştir":"📍 Kendi konumunuzu girin"} →</button><button class="btn ghost sm" data-act="ics1" data-arg="${p.id}">📆 Takvime ekle</button></div></div>`;
}
function nearestIl(lat,lon){let b=null,bd=1e9;IL.forEach(i=>{const d=Math.hypot(i.lat-lat,(i.lon-lon)*Math.cos(lat*Math.PI/180));if(d<bd){bd=d;b=i}});return {il:b,km:Math.round(bd*111)}}
function locPromptText(){
  const c=climate(),m=[...c.M].map(k=>MIKRO[k].n).join(", ");
  return `Konum: ${[LOC.koy,LOC.ilce,c.il.n].filter(Boolean).join(", ")} (Türkiye), rakım ~${c.alt} m, arazi: ${m||"belirtilmedi"}, sulama: ${({var:"var",kisitli:"kısıtlı",yok:"yok"})[LOC.water]}, toprak: ${c.soil}. Tahmini iklim (MGM il merkezi verisinden rakıma göre düzeltilmiş): ${c.type}; Ocak ort. ${c.jan.toFixed(1)}°C, Temmuz ort. ${c.jul.toFixed(1)}°C, yıllık en düşük ~${Math.round(c.minAbs)}°C, ortalama son don ${c.rare?"nadir":doy2date(c.lastF)}, ilk don ${c.firstF>=380?"nadir":doy2date(c.firstF)}, dondan arınmış ~${c.ffd} gün, soğuklama ~${c.chill} saat, yağış ~${c.rain} mm${c.rec!=null?", il merkezinde ölçülmüş en düşük "+c.rec+"°C":""}.`;
}

/* ---------- KONUM SAYFASI ---------- */
TITLES.konum="📍 Konumum & Uygunluk";
let KF="all";
VIEWS.konum=()=>{
  const c=climate(),il=c.il;
  const all=PLANTS.map(p=>({p,s:suit(p)})).sort((a,b)=>b.s.lv-a.s.lv||a.p.n.localeCompare(b.p.n,"tr"));
  const cnt=[0,1,2,3].map(l=>all.filter(x=>x.s.lv===l).length);
  const L=all.filter(x=>KF==="all"||x.s.lv===+KF);
  const ai=LS.get("cd_locai",null),aiKey=locPromptText();
  return `
  <div class="card">
   <h3 style="margin-top:0">📍 Yeriniz</h3>
   <div class="row"><button class="btn sm" data-act="geo" style="flex:1">🛰️ Konumumu bul</button><button class="btn sm ghost" data-act="coord" style="flex:1">📋 Koordinat yapıştır</button></div>
   <div id="geoMsg" class="xs mut" style="margin-top:6px"></div>
   <div class="fld"><label>İl</label><select id="lIl">${[...IL].sort((a,b)=>a.n.localeCompare(b.n,"tr")).map(i=>`<option value="${i.pl}" ${i.pl===+LOC.il?"selected":""}>${i.n}</option>`).join("")}</select></div>
   <div class="grid2"><div class="fld"><label>İlçe</label><input id="lIlce" value="${esc(LOC.ilce)}" placeholder="Örn: Polatlı"></div>
   <div class="fld"><label>Köy / Mahalle</label><input id="lKoy" value="${esc(LOC.koy)}" placeholder="Örn: Yassıhüyük"></div></div>
   <div class="fld"><label>Arazinizin rakımı (m)</label><input id="lAlt" type="number" inputmode="numeric" value="${LOC.alt??""}" placeholder="Boş bırakılırsa il merkezi: ${il.alt} m"><div class="xs mut" style="margin-top:4px">Rakım iklimi en çok değiştiren etkendir: her 100 m yükselişte yaklaşık 0,6°C serinler, don ~1 hafta geç biter. Öğrenmek için: Google Haritalar → Katmanlar → Arazi, telefonunuzun pusula uygulaması veya köyünüzün Vikipedi sayfası.</div></div>
   <label style="font-weight:800;font-size:13.5px">Arazinizin konumu (birden çok seçin)</label>
   <div class="chips" style="flex-wrap:wrap;margin-top:6px">${Object.entries(MIKRO).map(([k,m])=>`<button class="chip ${c.M.has(k)?"on":""}" data-act="mik" data-arg="${k}" title="${esc(m.d)}">${m.e} ${m.n}</button>`).join("")}</div>
   <div class="grid2"><div class="fld"><label>Sulama imkânı</label><select id="lW"><option value="var" ${LOC.water==="var"?"selected":""}>Var (düzenli)</option><option value="kisitli" ${LOC.water==="kisitli"?"selected":""}>Kısıtlı</option><option value="yok" ${LOC.water==="yok"?"selected":""}>Yok (sadece yağmur)</option></select></div>
   <div class="fld"><label>Toprak</label><select id="lS">${["bilmiyorum","kireçli","nötr","asidik"].map(s=>`<option ${LOC.soil===s?"selected":""}>${s}</option>`).join("")}</select></div></div>
   <button class="btn full" data-act="locsave">💾 Kaydet ve hesapla</button>
  </div>

  <h2>🌡️ İklim profiliniz</h2>
  <p class="sm mut" style="margin-top:-4px">${esc(locName())} · <b>${c.type}</b></p>
  <div class="stats">
   <div class="stat"><div class="k">⛰️ Rakım</div><div class="v">${c.alt} m</div></div>
   <div class="stat"><div class="k">❄️ Ocak ort.</div><div class="v">${c.jan.toFixed(1)}°C</div></div>
   <div class="stat"><div class="k">☀️ Temmuz ort.</div><div class="v">${c.jul.toFixed(1)}°C</div></div>
   <div class="stat"><div class="k">🥶 Kışın en düşük</div><div class="v">~${Math.round(c.minAbs)}°C</div></div>
   <div class="stat"><div class="k">🌱 Son don</div><div class="v">${c.rare?"Nadir":doy2date(c.lastF)}</div></div>
   <div class="stat"><div class="k">🍂 İlk don</div><div class="v">${c.firstF>=380?"Nadir":doy2date(c.firstF)}</div></div>
   <div class="stat"><div class="k">📆 Donsuz dönem</div><div class="v">~${c.ffd} gün</div></div>
   <div class="stat"><div class="k">🧊 Soğuklama</div><div class="v">~${c.chill} saat</div></div>
   <div class="stat"><div class="k">🌧️ Yağış</div><div class="v">~${c.rain} mm${c.rainMeasured?"":"*"}</div></div>
  </div>
  ${c.rec!=null?`<div class="alert r" style="margin-top:10px"><span class="ic">📉</span><div class="sm"><b>${esc(c.il.n)} il merkezinde ölçülmüş en düşük sıcaklık: ${String(c.rec).replace(".",",")}°C.</b> Çok yıllık bitkileri seçerken bu uç değeri de düşünün: ortalama kış bir bitkiye uygun olsa da birkaç yılda bir gelen sert soğuk onu öldürebilir.</div></div>`:""}
  <div class="alert b" style="margin-top:10px"><span class="ic">ℹ️</span><div class="sm"><b>Kaynak:</b> Meteoroloji Genel Müdürlüğü (MGM) resmî iklim istatistikleri, ${esc(c.il.n)} il merkezi istasyonu · ${esc(c.src)}${c.rainMeasured?"":" · *yağış yaklaşık"}. Bu değerler rakımınıza ve arazinizin konumuna göre düzeltilmiş <b>tahminlerdir</b>. Köyünüzdeki gerçek koşullar farklı olabilir; komşu çiftçilerin deneyimi ve ilçe tarım müdürlüğü en iyi yerel kaynaktır.</div></div>
  <div class="alert g"><span class="ic">🏷️</span><div><b>${esc(il.n)} yöresel ürünleri:</b> ${esc(il.yr)}</div></div>
  ${c.minAbs<-15?`<div class="alert r"><span class="ic">🥶</span><div>Sert kış: kışın −15°C altına inen yerlerde incir, zeytin, nar, limon, badem açıkta yaşayamaz ya da çok zarar görür.</div></div>`:""}
  ${!c.rare&&c.lastF>bloomDoy(8)?`<div class="alert a"><span class="ic">🌸</span><div>Geç don riski (son don ~${doy2date(c.lastF)}, erken çiçek açanlar ~${doy2date(bloomDoy(8))} civarı açar): kayısı, badem, şeftali gibi erken çiçek açanlarda ürün kaybı sık olur. Geç çiçeklenen çeşit seçin.</div></div>`:""}
  ${c.humid?`<div class="alert a"><span class="ic">💧</span><div>Nemli iklim: mantar hastalıklarına (mildiyö, külleme, monilya) karşı aralıklı dikim, havalandırıcı budama ve koruyucu bakırlı uygulamalar önemli.</div></div>`:""}
  ${c.rain<400&&LOC.water!=="var"?`<div class="alert a"><span class="ic">🏜️</span><div>Kurak alan: yağmur suyu toplama, damla sulama ve kalın malç verimi belirgin şekilde artırır.</div></div>`:""}

  <h2>🤖 Köyünüz için yerel analiz</h2>
  <div class="card">
   <p class="sm">Yapay zekâ, il-ilçe-köy bilgileriniz ve yukarıdaki iklim tahminiyle bölgenizin tarım deneyimini birleştirip size özel bir değerlendirme yazar: yöresel çeşitler, neyin iyi olup neyin olmayacağı, size özel takvim ve yerel riskler.</p>
   ${CAP.sample?`<button class="btn full" data-act="locai" id="locAiBtn">🧑‍🌾 Yerel analiz hazırla</button>`:`<div class="alert a"><span class="ic">ℹ️</span><div class="sm">Yapay zekâ bu görünümde kullanılamıyor. Aşağıdaki uygunluk listesi yine de konumunuza göre hesaplanır.</div></div>`}
   <div id="locAiOut" class="msg a" style="display:block">${ai&&ai.key===aiKey&&ai.text?`<div class="bb" style="max-width:100%">${md(ai.text)}</div>`:""}</div>
  </div>

  <h2>🌱 Burada ne yetişir?</h2>
  <div class="chips"><button class="chip ${KF==="all"?"on":""}" data-act="kf" data-arg="all">Tümü</button>${[3,2,1,0].map(l=>`<button class="chip ${KF===String(l)?"on":""}" data-act="kf" data-arg="${l}">${LV[l].e} ${LV[l].n} (${cnt[l]})</button>`).join("")}</div>
  ${L.map(({p,s})=>`<button class="pl" data-go="plant:${p.id}">${plantSVG(p)}<span class="t"><b>${p.e} ${esc(p.n)} <span class="tag ${LV[s.lv].c}" style="font-size:11px">${LV[s.lv].e} ${LV[s.lv].n}</span></b><span>${esc(((s.lv<3?s.why.find(w=>w.startsWith("⚠️")):s.why.find(w=>w.startsWith("✅")))||s.why[0]||s.tip[0]||"").replace(/^(✅|⚠️) /,""))}</span></span><span class="go">›</span></button>`).join("")}

  <h2>📅 Size özel ana tarihler</h2>
  <table class="t">
   <tr><td><b>🌱 Ortalama son don</b></td><td>${c.rare?"Don nadir":doy2date(c.lastF)}</td></tr>
   <tr><td><b>🍅 Domates tohumu (içeride)</b></td><td>${doy2date(c.lastF+10-(c.cover?28:0)-57)} civarı</td></tr>
   <tr><td><b>🪴 Domates/biber dikimi</b></td><td>${doy2date(c.lastF+10-(c.cover?28:0))} sonrası</td></tr>
   <tr><td><b>🫘 Fasulye, kabak ekimi</b></td><td>${doy2date(c.lastF+14-(c.cover?28:0))} sonrası</td></tr>
   <tr><td><b>🧄 Sarımsak dikimi</b></td><td>${c.jan<-7?"İlkbahar ("+doy2date(c.lastF-20)+")":doy2date(Math.min(c.firstF,330)-25)+" – "+doy2date(Math.min(c.firstF,330)+10)}</td></tr>
   <tr><td><b>🍂 Ortalama ilk don</b></td><td>${c.firstF>=380?"Don nadir":doy2date(c.firstF)}</td></tr>
   <tr><td><b>🌳 Fidan dikimi</b></td><td>${c.jan<-6?"İlkbahar (toprak çözülünce)":c.jan<0?"Sonbahar sonu veya ilkbahar başı":"Kasım – Mart"}</td></tr>
  </table>
  <p class="xs mut">Rehber ve Takvim sekmelerindeki ekim, dikim ve hasat listeleri de konumunuza göre ayarlanır.</p>`;
};
AFTER.konum=()=>{};
function readLocForm(){
  LOC.il=+$("#lIl").value;LOC.ilce=$("#lIlce").value.trim();LOC.koy=$("#lKoy").value.trim();
  const a=$("#lAlt").value;LOC.alt=a===""?null:Math.max(-50,Math.min(4500,+a));LOC.water=$("#lW").value;LOC.soil=$("#lS").value;
}
ACTS.mik=k=>{readLocForm();const s=new Set(LOC.mikro||[]);
  if(s.has(k))s.delete(k);else{s.add(k);if(k==="guney")s.delete("kuzey");if(k==="kuzey")s.delete("guney");if(k==="vadi")s.delete("tepe");if(k==="tepe")s.delete("vadi");if(k!=="ova"&&k!=="sera"&&k!=="kent"&&k!=="deniz")s.delete("ova")}
  LOC.mikro=[...s];saveLoc();const y=window.scrollY;render();window.scrollTo(0,y)};
ACTS.locsave=()=>{readLocForm();LOC.set=true;saveLoc();pushSharedLoc();render();toast("Konum kaydedildi: "+locShort());setTimeout(()=>{const h=[...document.querySelectorAll("h2")][0];if(h)h.scrollIntoView({behavior:"smooth"})},80)};
ACTS.kf=a=>{KF=a;const y=window.scrollY;render();window.scrollTo(0,y)};
function applyCoords(lat,lon,alt,src){
  if(!(lat>35.4&&lat<42.4&&lon>25.4&&lon<45)){toast("Koordinat Türkiye sınırları dışında görünüyor");return}
  const n=nearestIl(lat,lon);readLocForm();LOC.il=n.il.pl;if(alt!=null&&!isNaN(alt))LOC.alt=Math.round(alt);LOC.coords=[+lat.toFixed(4),+lon.toFixed(4)];LOC.set=true;saveLoc();pushSharedLoc();render();
  const m=$("#geoMsg");if(m)m.innerHTML=`${src}: ${lat.toFixed(4)}, ${lon.toFixed(4)} → en yakın il merkezi <b>${esc(n.il.n)}</b> (~${n.km} km). İl sınırına yakınsanız ili kontrol edin; ilçe, köy ve rakımı yazın.`;
}
ACTS.geo=()=>{
  const m=$("#geoMsg");
  if(!navigator.geolocation){m.textContent="Bu tarayıcı konum vermiyor; koordinat yapıştırın veya ili seçin.";return}
  m.textContent="Konum alınıyor…";
  try{navigator.geolocation.getCurrentPosition(pos=>applyCoords(pos.coords.latitude,pos.coords.longitude,pos.coords.altitude,"GPS"),
    ()=>{m.innerHTML="Konum izni bu görünümde verilemedi. Telefonunuzda Google Haritalar'da bulunduğunuz yere uzun basın, çıkan koordinatı kopyalayıp <b>Koordinat yapıştır</b>'a dokunun.";},{timeout:9000,enableHighAccuracy:true})}
  catch(e){m.textContent="Konum alınamadı; koordinat yapıştırın."}
};
ACTS.coord=()=>{
  modal("📋 Koordinat yapıştır",`<p class="sm">Google Haritalar'da yerinize uzun basın; üstte çıkan <b>39.9208, 32.8541</b> gibi sayıları kopyalayın. Harita bağlantısını da yapıştırabilirsiniz.</p>
   <div class="fld"><input id="cIn" placeholder="39.9208, 32.8541"></div>
   <div class="fld"><label>Rakım (biliyorsanız, m)</label><input id="cAlt" type="number" inputmode="numeric" placeholder="Örn: 1050"></div>
   <button class="btn full" id="cGo">Uygula</button>`,(w,close)=>{
    w.querySelector("#cGo").onclick=()=>{const t=w.querySelector("#cIn").value;const mm=t.match(/@?(-?\d{1,2}[.,]\d+)\s*[,; ]\s*(-?\d{1,2}[.,]\d+)/);
      if(!mm){toast("Koordinat bulunamadı");return}
      const a=w.querySelector("#cAlt").value;close();applyCoords(+mm[1].replace(",","."),+mm[2].replace(",","."),a===""?null:+a,"Koordinat")}});
};
ACTS.locai=async()=>{
  if(!CAP.sample)return;const b=$("#locAiBtn"),out=$("#locAiOut");b.disabled=true;b.textContent="Hazırlanıyor…";out.innerHTML=`<div class="bb" style="max-width:100%"><span class="dots">Yerinizi inceliyorum</span></div>`;
  const key=locPromptText();
  const prompt=`Sen Türkiye tarımını çok iyi bilen deneyimli bir ziraat mühendisi ve yerel bahçe danışmanısın. Türkçe yaz.
${key}
Uygulamanın hesapladığı bu değerler il merkezinden türetilmiş tahminlerdir; o ilçe ve köy hakkında bildiklerinle (yükselti, yöresel tarım, iklim, bilinen ürünler) karşılaştır, farklıysa söyle. Köyü tanımıyorsan bunu açıkça belirt ve ilçe düzeyinde konuş. Uydurma bilgi verme.
Ev bahçesi / hobi bahçesi sahibine şu başlıklarla öneri yaz:
## 🌍 Yerinizin özeti
## 🌟 Burada çok iyi olanlar (sebze, meyve ağacı, üzümsü, ot; mümkünse yöreye uygun ve bölgede bilinen çeşit adlarıyla, neden uygun olduğuyla)
## 🟠 Dikkatle yetiştirilebilecekler (ne yapılması gerektiğiyle)
## ⛔ Önerilmeyenler (nedeniyle)
## 📅 Size özel takvim (önemli işler ay ay, kısa)
## ⚠️ Yerel riskler (geç/erken don, dolu, rüzgâr, kuraklık, tuzluluk, yaygın zararlılar)
## 💡 Altın öneriler (3-5 madde)
Kısa ve uygulanabilir ol; markdown kullan.`;
  try{const r=await CAP.sample(prompt,{modelTier:"complex",cache:false,onText:({text})=>{out.innerHTML=`<div class="bb" style="max-width:100%">${md(text)}</div>`}});
    LS.set("cd_locai",{key,text:r.text});out.innerHTML=`<div class="bb" style="max-width:100%">${md(r.text)}</div>`}
  catch(e){out.innerHTML=`<div class="bb">${e&&e.code==="rate_limited"?"Şu an yoğunluk var, birazdan tekrar deneyin.":e&&e.code==="not_granted"?"Yapay zekâ izni verilmedi.":"Analiz hazırlanamadı, tekrar deneyin."}</div>`}
  b.disabled=false;b.textContent="🔄 Yeniden hazırla";
};
