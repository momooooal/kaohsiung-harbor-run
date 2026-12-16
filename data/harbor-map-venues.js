const checkedAt='2026-12-09';
const gymPost='https://www.facebook.com/reel/1069094832714162';
const gymEvidence={kind:'operator-facebook',url:gymPost,checkedAt,publishedAtDisplay:'9月10日',scope:'店家官方粉專面向路跑民眾列出免費寄物、更衣、飲水、廁所及50元熱水淋浴，使用前先至一樓櫃檯登記；貼文畫面未單獨核實年份。'};

export const gymMapServices=[
  ['water','免費','免費補水。'],
  ['toilet','免費','免費使用廁所。'],
  ['storage','免費','運動期間可免費使用置物櫃。'],
  ['shower','50 元／次','熱水淋浴，每次 50 元。'],
  ['changing','免費','免費提供獨立更衣空間。']
].map(([type,fee,publicNote])=>({type,fee,publicNote,status:'verified',existenceVerified:true,runnerAccessConfirmed:true,purchaseRequired:false,restrictions:'使用前請先至一樓櫃檯登記。',lastCheckedAt:checkedAt,evidence:[{...gymEvidence}]}));

const configuration='https://www.cianjin-sc.com/configuration.pdf';
const inquiry='館內設施；單獨借用請先洽櫃檯確認開放與收費。';
const venueService=(type,publicNote,url)=>({
  type,publicNote,status:'partial',existenceVerified:true,runnerAccessConfirmed:false,
  accessPolicy:'venue-terms-unconfirmed',fee:null,purchaseRequired:null,
  inquiryNote:inquiry,lastCheckedAt:checkedAt,
  evidence:[{kind:'official',url,checkedAt,scope:'證實館內設施及位置；未證實一般跑者免購票或單獨借用條件。'}]
});

export const qianjinMapFacility={
  poi:{
    name:'前金運動中心',
    address:'高雄市前金區大同二路 61 號（民生二路與自強二路口）',
    addressVerified:true,
    arrival:{coordinates:[22.6254977,120.2948826],precision:'Google Maps步行目的地，非現場量測入口'},
    venueSourceType:'official',
    venueSource:'https://www.cianjin-sc.com/transportation.html',
    venueCheckedAt:checkedAt,
    venueHours:'每日 09:00–23:00；泳池與個別設施另有開放時段。',
    phone:'07-281-8566',
    mapPlaces:[{name:'前金運動中心',coordinates:[22.6254977,120.2948826],infoUrl:'https://www.cianjin-sc.com/transportation.html'}],
    publicGuide:{label:'場館入場費與開放時間',url:'https://cianjin-sc.com/toll.html'}
  },
  resource:{
    relation:'原圖卡列出的周邊場館；離港灣主線步行約17分鐘，不納入主線，也不列為3分鐘內的資源。',
    routeIds:['harbor-108'],
    serviceScope:'venue-facility',
    display:{
      proximity:'周邊場館，離主線步行約 17 分鐘。',
      entrance:'由民生二路與自強二路口進入；1 樓、3 樓設有櫃檯，請依館內指標前往。',
      condition:inquiry,
      admission:'健身房全票 50 元／小時、泳池全票 100 元／次。這是場館入場票價，單獨淋浴及更衣費用請洽櫃檯。',
      hours:'每日 09:00–23:00；泳池與個別設施另有開放時段。'
    },
    services:[
      venueService('toilet','1、3、4 樓設有廁所；1、3 樓另有無障礙廁所。',configuration),
      venueService('shower','1 樓泳池區設有淋浴間，使用時段請洽櫃檯。','https://www.cianjin-sc.com/news-20260610.html'),
      venueService('changing','1 樓、3 樓設有更衣室。',configuration)
    ],
    reviewedAt:checkedAt,
    referenceUrl:configuration,
    verificationNote:'僅公開官方確認的館內設施及明示的入場費；不把茶水間標為跑者免費飲水，不將評論中的置物櫃標為對外寄物。'
  },
  routeAccessPoint:[22.618089,120.292646],
  accessEvidence:{
    originCoordinates:[22.618089,120.292646],destinationCoordinates:[22.6254977,120.2948826],
    meters:1100,minutes:17,checkedAt,
    method:'Google Maps步行模式實際UI結果，沿海邊路、英雄路、五福三路、成功一路及民生二路前往。',
    url:'https://www.google.com/maps/dir/22.618089,120.292646/%E5%89%8D%E9%87%91%E9%81%8B%E5%8B%95%E4%B8%AD%E5%BF%83+801%E9%AB%98%E9%9B%84%E5%B8%82%E5%89%8D%E9%87%91%E5%8D%80%E5%A4%A7%E5%90%8C%E4%BA%8C%E8%B7%AF61%E8%99%9F%E4%B8%89%E6%A8%93+%E5%87%BA%E5%85%A5%E5%8F%A3%E4%BD%8D%E6%96%BC%E8%87%AA%E5%BC%B7%E4%BA%8C%E8%B7%AF%E8%88%87%E6%B0%91%E7%94%9F%E4%BA%8C%E8%B7%AF%E4%BA%A4%E5%8F%89%E5%8F%A3%E5%89%8D%E9%87%91%E9%81%8B%E5%8B%95%E4%B8%AD%E5%BF%83+(%E4%B8%BB%E6%AB%83%E5%8F%B0%E4%BD%8D%E6%96%BC/@22.6218234,120.2878382,16z/data=!3m1!4b1!4m9!4m8!1m0!1m5!1m1!1s0x346e0500103af98f:0xe359c1ca696ca60!2m2!1d120.2948826!2d22.6254977!3e2?hl=zh-TW&entry=ttu&g_ep=EgoyMDI2MTIwNi4wIKXMDSoASAFQAw%3D%3D',
    scope:'Google步行估算到場館目的地，非實地計時或已核對的精確入口。'
  }
};
