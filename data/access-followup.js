// Public-source follow-up for the currently adopted Chenggong connection.
export const chenggongReview = {
  id:'adopted-link', name:'夢時代至展覽館，經成功路', suggestedHoldModes:[],
  captured:'2026-06', checked:'2026-12-01',
  source:'https://www.google.com/maps/@?api=1&map_action=pano&pano=xGmUP3OsUD0vccB41k4G4Q&heading=340',
  modes:{
    run:{status:'unverified',reason:'成功路有多車道路口。',action:'過街時改走行穿線，留意轉彎車。'},
    walk:{status:'unverified',reason:'部分街口可見行穿線，兩側步道的銜接仍待確認。',action:'沿路側人行空間走，過街依號誌。'},
    bike:{status:'unverified',reason:'沿線各路口的自行車標誌與行向未完整確認。',action:'請依現場標誌選擇騎乘或牽行。'},
    wheelchair:{status:'unverified',reason:'出入口與分隔島兩端的路緣高差、通行寬度未量測。',action:'請先確認能在同側通過，避免進入車道。'},
    cane:{status:'unverified',reason:'路口高差及落腳處未完整拍到。',action:'穿越前留意路緣與鋪面交界。'}
  }
};

export const accessNotes = [
  {
    segments:['heart-5-out-90-97','heart-5-return-39-46'],checked:'2026-12-02',
    source:'https://chakcg.kcg.gov.tw/cp.aspx?n=1BFAD4B0E6E6DD7C',
    text:'園區分區圖 05 是河畔公廁，設有尿布台。',
    byMode:{wheelchair:'園方標有無障礙廁所。河岸到門口的高差與門寬仍待確認。',cane:'河岸到門口的門檻與扶手仍待確認。'}
  },
  {
    segments: ['h21'], captured:'2026-06', checked:'2026-12-01',
    source:'https://www.google.com/maps/@?api=1&map_action=pano&pano=hf3_fIv1UyqPJtQGKSZVLQ&heading=265',
    text:'濱海一路靠近鼓山輪渡站，路面兩側有綠色標線，車道箭頭朝離站方向。',
    byMode:{run:'接近站前交會處請放慢。',walk:'請沿路側走，留意出站車流。',bike:'往輪渡站請下車牽行，依現場標誌過街。',wheelchair:'站前路緣與排隊區的通行寬度仍待確認。',cane:'請留意路側與騎樓間的高差。'}
  },
  {
    segments: ['h06'], captured: '2025-11', checked: '2026-12-01',
    source: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=K2nPudiYBhe-VmggE6tYnA&heading=70',
    text: '展覽館南側外牆旁有格磚與樹池。',
    byMode: {run:'跑過時留意格孔。',walk:'步行時留意鋪面交界。',wheelchair:'格孔可能卡住前輪，連續實鋪帶的寬度仍待確認。',cane:'請留意杖尖落點與格孔。',bike:'推車時留意細輪與格孔。'}
  },
  {
    segments: ['central-shizhong-road'], captured: '2024-04', checked: '2026-12-01',
    source: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=55_Y4fhRxuYBvt_atC22KA&heading=25',
    text: '這一段在市中一路街廓。圖線有一段沿車道，路側的人行銜接仍待確認。'
  },
  {
    segments: ['h10','h11','central-terminal-ground','central-terminal-coast'], captured: '2024-03', checked: '2026-12-01',
    source: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIC91t6S8AE&heading=297',
    text: '旅運中心外側地面步道在樹列旁。往鯨魚堤岸的接點仍待確認。'
  }, {
    segments: ['h10','central-terminal-ground'], captured:'2026-03',checked:'2026-12-01',
    source:'https://www.google.com/maps/@?api=1&map_action=pano&pano=CIABIhDdD6v-2iMJwoFfc_TKXLt-&heading=210',
    text:'旅運中心車道入口設有行人穿越指示。請循現場指示過街，避開接送車道坡道。',
    byMode:{wheelchair:'穿越處兩端的路緣仍待確認。',bike:'自行車通行位置仍待確認。'}
  },
  {
    segments: ['h09','h10','h11','central-terminal-wheelchair-gap','central-terminal-ground'],
    source: 'https://cruise.twport.com.tw/news-content.aspx?a=2618&l=1&nid=3914',
    published: '2026-06-23',
    text: '若要上三樓海韻藝術廣場，三多四路側有戶外電梯及樓梯。沿地面跑請留意當日郵輪作業與現場分流。'
  },
  {
    segments: ['central-literature-loop'],
    source: 'https://www.ksml.edu.tw/lib/content/index.aspx?Parser=1,83,1400,1384',
    published: null,
    text: '從中央公園站步行前往文學館，可穿過公園往民生二路方向。需要無階入口時，請先確認沿途路緣與館門。'
  },
  {
    segments: ['heart-5-out-33-38','heart-5-out-39-46','heart-5-return-98-103','heart-5-return-90-97'],
    source: 'https://pwbgis.kcg.gov.tw/construction/construction.aspx?id=7173',
    published: '2021-03-23',
    text: '東、西湖由虹橋相連。西湖入口有階梯路段，花台旁的轉彎通路能否無階接回河岸仍待確認。輪椅請避開階梯。'
  }, {
    segments: ['heart-5-out-38-39','heart-5-return-97-98'],
    captured: '2025-04', checked: '2026-12-01',
    source: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=CIABIhAIN0uG5TlP7mfxjEkAC4q4&heading=113',
    text: '花台旁有階梯。側邊步道轉彎後能否無階接回河岸，仍待確認。',
    byMode: {run:'接近階梯時放慢。', walk:'留意上下階的高差。', bike:'請另找可推車的通路。', wheelchair:'請避開階梯。', cane:'扶手連續性及踏面高差仍待確認。'}
  }, {
    segments: ['heart-5-out-137-143','heart-5-return-0-4','heart-5-return-4-7'],
    source: 'https://www.google.com/maps/@?api=1&map_action=pano&pano=TTJTmpTT4a8yULBJz3ttcw&heading=23',
    captured: '2026-06', checked: '2026-12-01',
    text: '願景橋南端接同盟三路。西側橋頭有短柱，過街請循行穿線。橋側接回河岸的無階通路仍待確認。',
    byMode:{wheelchair:'柱間淨寬未量測。',cane:'接近橋頭請留意低矮短柱。',bike:'橋頭過街與上橋的騎乘位置仍待確認。'}
  }
];
