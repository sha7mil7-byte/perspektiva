window.MOCK=1;
/* Всё, что менеджеру может понадобиться поменять, лежит здесь. */
window.SITE = {
  phone: '+7 964 008-08-09', phoneRaw: '+79640080809',
  whatsapp: '79640080809',
  email: 'csr_perspektiva@bk.ru',
  endpoint: 'send.php',            // обработчик заявок на хостинге
  priceDate: '16.12.2026',

  /* Стоимость монтажа, ₽ за м². null — на сайте написано «рассчитает инженер».
     Впишите число, и калькулятор сам прибавит работы к итогу. */
  labor: { roof: null, facade: null, base: null },

  /* Цены из каталога csr-perspektiva.ru на priceDate, ₽ */
  price: {
    film: 32, control: 290, primer: 4900, mastic: 4890,
    pvcClassic: 1220, pvcPolar: 1260, pvcArt: 1300,
    tehnoEPP: 474, tehnoEKP: 504, uniEPP: 335, uniEKP: 380,
    xps50: 442.66, xps100: 915.66, geo50: 480.17, geo100: 980.7, xpsFas50: 452.66,
    roofWoolM3: 10900, fasWoolM3: 13500,
    tele50: 6.21, tele100: 7.85, tele150: 9.28, screw: 7.5,
    drain: 4546, dowel100: 10, dowel140: 17, mesh: 1910,
    stud: 120, studGeo: 315
  },

  /* Нормы расхода: предварительные, инженер уточняет по объекту */
  norm: { overlapPvc: 1.1, overlapBit: 1.15, film: 1.1, board: 1.03, primerL: 0.35, primerBucketL: 20,
          fixRoof: 5, fixFacade: 6, meshOverlap: 1.1, meshRoll: 50, masticKg: 3, masticBucketKg: 20, drainPerM2: 200 }
};
