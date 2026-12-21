'use strict';
const GateSpaces=(()=>{
 const kits=[
 {
  "id": "classic",
  "name": "Sảnh nguyên bản",
  "detail": "Quầy gỗ óc chó và hai làn khách",
  "outfit": "Tiếp viên đồng phục xanh",
  "craft": "Máy bay chở khách",
  "kind": "jet",
  "ink": "#183236",
  "trim": "#efd092",
  "wood": "#986746"
 },
 {
  "id": "sample01",
  "name": "Sảnh đón khách 01",
  "detail": "Sảnh kính nhìn ra sân đỗ, sáu ghế chờ và băng tải ngang",
  "outfit": "Tiếp viên đồng phục xanh",
  "craft": "Máy bay chở khách",
  "kind": "jet",
  "ink": "#183236",
  "trim": "#efd092",
  "wood": "#986746"
 },
 {
  "id": "mekong",
  "boardingPoint": [0.42, 0.5],
  "name": "Bến phù sa",
  "detail": "Quầy gỗ khảm tre, chậu cây ở hai đầu",
  "outfit": "Phi công áo bà ba",
  "craft": "Thủy phi cơ chở thư",
  "kind": "float",
  "ink": "#244c42",
  "trim": "#cfac68",
  "wood": "#966747",
  "rig": [
   0.1148,
   0.8829,
   0.4418
  ]
 },
 {
  "id": "lantern",
  "boardingPoint": [0.5, 0.93],
  "name": "Phố đèn lồng",
  "detail": "Quầy gỗ sẫm chạm nổi và mặt đá sáng",
  "outfit": "Tiếp viên áo dài",
  "craft": "Khinh khí cầu lụa",
  "kind": "balloon",
  "ink": "#633b39",
  "trim": "#edc16a",
  "wood": "#985b3f",
  "rig": [
   0.1037,
   0.9183,
   0.4293
  ]
 },
 {
  "id": "imperial",
  "boardingPoint": [0.38, 0.86],
  "name": "Hiên ngự uyển",
  "detail": "Quầy sơn son viền vàng, chân quầy màu ngọc",
  "outfit": "Nhân viên áo ngũ thân",
  "craft": "Phi thuyền ngự uyển",
  "kind": "blimp",
  "ink": "#6e3036",
  "trim": "#eec681",
  "wood": "#94603d",
  "rig": [
   0.0918,
   0.9105,
   0.3953
  ]
 },
 {
  "id": "terraces",
  "boardingPoint": [0.38, 0.57],
  "name": "Trạm mây vùng cao",
  "detail": "Quầy đá ghép với hai ô vải thổ cẩm",
  "outfit": "Hướng dẫn viên thổ cẩm",
  "craft": "Tàu lượn sườn núi",
  "kind": "glider",
  "ink": "#353e59",
  "trim": "#f2c478",
  "wood": "#876846",
  "rig": [
   0.0978,
   0.9091,
   0.4462
  ]
 },
 {
  "id": "basalt",
  "boardingPoint": [0.45, 0.54],
  "name": "Nhà dài đại ngàn",
  "detail": "Quầy gỗ nâu đỏ, hoa văn dệt Tây Nguyên",
  "outfit": "Nhân viên dệt chàm",
  "craft": "Máy bay cánh kép",
  "kind": "biplane",
  "ink": "#493a35",
  "trim": "#dfac64",
  "wood": "#865239",
  "rig": [
   0.0496,
   0.9504,
   0.4304
  ]
 },
 {
  "id": "bay",
  "boardingPoint": [0.307, 0.58],
  "name": "Bến ngọc Hạ Long",
  "detail": "Quầy xanh hải quân, dây đồng và phù hiệu mỏ neo",
  "outfit": "Thuyền trưởng áo trắng",
  "craft": "Thủy phi cơ vịnh ngọc",
  "kind": "float",
  "ink": "#234a58",
  "trim": "#dfb26b",
  "wood": "#6a5948",
  "rig": [
   0.1047,
   0.9031,
   0.4615
  ]
 },
 {
  "id": "sakura",
  "boardingPoint": [0.265, 0.63],
  "name": "Vườn anh đào",
  "detail": "Quầy gỗ sáng kiểu Nhật với hai ô màu kem",
  "outfit": "Tiếp viên haori",
  "craft": "Phi cơ cánh hoa",
  "kind": "jet",
  "ink": "#664855",
  "trim": "#e8c995",
  "wood": "#997867",
  "rig": [
   0.0863,
   0.9389,
   0.4172
  ]
 },
 {
  "id": "silkroad",
  "boardingPoint": [0.395, 0.84],
  "name": "Ga Con đường Tơ lụa",
  "detail": "Quầy khảm lam ngọc và họa tiết hình thoi",
  "outfit": "Nhân viên áo chapan",
  "craft": "Tàu bay thiên thanh",
  "kind": "blimp",
  "ink": "#225c66",
  "trim": "#ebc56a",
  "wood": "#977452",
  "rig": [
   0.0622,
   0.9378,
   0.4016
  ]
 },
 {
  "id": "botanic",
  "boardingPoint": [0.215, 0.61],
  "name": "Nhà kính nhiệt đới",
  "detail": "Quầy xanh lá đan mây, viền dây leo",
  "outfit": "Nhà thực vật hàng không",
  "craft": "Phi cơ nhà kính",
  "kind": "jet",
  "ink": "#23523f",
  "trim": "#d9b675",
  "wood": "#8b7050",
  "rig": [
   0.0944,
   0.9126,
   0.417
  ]
 },
 {
  "id": "palace",
  "boardingPoint": [0.48, 0.925],
  "name": "Cung điện hồng",
  "detail": "Quầy đá hồng với hai vòm chạm nổi",
  "outfit": "Nhân viên áo sherwani",
  "craft": "Khinh khí cầu hoa văn",
  "kind": "balloon",
  "ink": "#873f46",
  "trim": "#efd291",
  "wood": "#b37c5f",
  "rig": [
   0.0499,
   0.9477,
   0.4442
  ]
 },
 {
  "id": "cappadocia",
  "boardingPoint": [0.51, 0.91],
  "name": "Bến khinh khí cầu",
  "detail": "Quầy sa thạch vàng với vòm cuốn",
  "outfit": "Hoa tiêu áo da",
  "craft": "Khinh khí cầu cầu vồng",
  "kind": "balloon",
  "ink": "#724539",
  "trim": "#f3c27c",
  "wood": "#a57750",
  "rig": [
   0.0916,
   0.9129,
   0.417
  ]
 },
 {
  "id": "medina",
  "boardingPoint": [0.4, 0.83],
  "name": "Sân trong Medina",
  "detail": "Quầy gạch men xanh và thạch cao chạm khắc",
  "outfit": "Nhân viên áo thêu",
  "craft": "Khí cầu đồng sa mạc",
  "kind": "blimp",
  "ink": "#28575a",
  "trim": "#edc98a",
  "wood": "#ab7957",
  "rig": [
   0.1253,
   0.8862,
   0.4498
  ]
 },
 {
  "id": "savanna",
  "boardingPoint": [0.36, 0.53],
  "name": "Trạm đồng cỏ",
  "detail": "Quầy gỗ mộc, chi tiết da và ghế dã ngoại hai bên",
  "outfit": "Phi công thám hiểm",
  "craft": "Phi cơ đường băng cỏ",
  "kind": "prop",
  "ink": "#444c36",
  "trim": "#e7c58c",
  "wood": "#967551",
  "rig": [
   0.0773,
   0.9319,
   0.4091
  ]
 },
 {
  "id": "riviera",
  "boardingPoint": [0.43, 0.46],
  "name": "Hiên Địa Trung Hải",
  "detail": "Quầy gốm trắng xanh và đường viền cobalt",
  "outfit": "Tiếp viên phong cách hải quân",
  "craft": "Thủy phi cơ Riviera",
  "kind": "float",
  "ink": "#244d75",
  "trim": "#edc57e",
  "wood": "#927356",
  "rig": [
   0.0577,
   0.9499,
   0.4315
  ]
 },
 {
  "id": "deco",
  "boardingPoint": [0.386, 0.53],
  "name": "Đại sảnh Đại Tây Dương",
  "detail": "Quầy đồng hình quạt phong cách Art Deco",
  "outfit": "Tiếp viên thập niên 1930",
  "craft": "Máy bay bạc cánh quạt",
  "kind": "prop",
  "ink": "#313e50",
  "trim": "#ecc277",
  "wood": "#9c7151",
  "rig": [
   0.0928,
   0.9094,
   0.4157
  ]
 },
 {
  "id": "alpine",
  "boardingPoint": [0.275, 0.72],
  "name": "Trạm núi Alps",
  "detail": "Quầy gỗ sáng khắc hoa núi",
  "outfit": "Phi công vùng núi",
  "craft": "Tàu lượn tuyết",
  "kind": "glider",
  "ink": "#404f45",
  "trim": "#efcd97",
  "wood": "#896c52",
  "rig": [
   0.0971,
   0.8986,
   0.4597
  ]
 },
 {
  "id": "aurora",
  "boardingPoint": [0.45, 0.55],
  "name": "Đài cực quang",
  "detail": "Quầy kim loại bạc với đường nét hình học",
  "outfit": "Phi công áo giữ nhiệt",
  "craft": "Phi cơ trượt tuyết",
  "kind": "ski",
  "ink": "#29475d",
  "trim": "#c7dbc2",
  "wood": "#75868c",
  "rig": [
   0.0703,
   0.9251,
   0.4586
  ]
 },
 {
  "id": "andes",
  "boardingPoint": [0.51, 0.91],
  "name": "Trạm trên mây Andes",
  "detail": "Quầy đá đỏ xen những dải hoa văn dệt",
  "outfit": "Hướng dẫn viên áo dệt Andes",
  "craft": "Khí cầu mặt trời",
  "kind": "balloon",
  "ink": "#6d4242",
  "trim": "#ecc369",
  "wood": "#9b7156",
  "rig": [
   0.0564,
   0.9413,
   0.4825
  ]
 },
 {
  "id": "reef",
  "boardingPoint": [0.41, 0.49],
  "name": "Nhà bên rạn san hô",
  "detail": "Quầy gỗ khắc sóng và lá nhiệt đới",
  "outfit": "Tiếp viên đảo san hô",
  "craft": "Thủy phi cơ đảo xanh",
  "kind": "float",
  "ink": "#205c63",
  "trim": "#e1c794",
  "wood": "#9c7652",
  "rig": [
   0.0635,
   0.9488,
   0.395
  ]
 },
 {
  "id": "orbital",
  "boardingPoint": [0.38, 0.54],
  "name": "Trạm quỹ đạo",
  "detail": "Quầy bạc với đường viền xanh lam",
  "outfit": "Hoa tiêu không gian",
  "craft": "Tàu con thoi dân dụng",
  "kind": "shuttle",
  "ink": "#293b56",
  "trim": "#8ee2df",
  "wood": "#52627b",
  "rig": [
   0.1193,
   0.9118,
   0.4446
  ]
 }
];
 const destinations={
 "VN06": "mekong",
 "VN31": "mekong",
 "VN32": "mekong",
 "VN33": "mekong",
 "VN34": "mekong",
 "VN56": "mekong",
 "VN57": "mekong",
 "VN58": "mekong",
 "VN59": "mekong",
 "VN60": "mekong",
 "VN61": "mekong",
 "VN62": "mekong",
 "WVN": "mekong",
 "VN04": "lantern",
 "VN20": "lantern",
 "VN21": "lantern",
 "VN40": "lantern",
 "VN41": "lantern",
 "VN42": "lantern",
 "VN46": "lantern",
 "VN03": "imperial",
 "VN09": "imperial",
 "VN12": "imperial",
 "VN14": "imperial",
 "VN19": "imperial",
 "VN23": "imperial",
 "VN43": "imperial",
 "VN44": "imperial",
 "VN07": "terraces",
 "VN08": "terraces",
 "VN10": "terraces",
 "VN11": "terraces",
 "VN15": "terraces",
 "VN16": "terraces",
 "VN17": "terraces",
 "VN18": "terraces",
 "VN22": "terraces",
 "VN35": "terraces",
 "VN36": "terraces",
 "VN37": "terraces",
 "VN38": "terraces",
 "VN39": "terraces",
 "VN25": "basalt",
 "VN27": "basalt",
 "VN28": "basalt",
 "VN47": "basalt",
 "VN51": "basalt",
 "VN55": "basalt",
 "VN02": "bay",
 "VN13": "bay",
 "VN24": "bay",
 "VN26": "bay",
 "VN45": "bay",
 "VN48": "bay",
 "VN49": "bay",
 "VN50": "bay",
 "VN52": "bay",
 "VN54": "bay",
 "VN63": "bay",
 "WJP": "sakura",
 "WAF": "silkroad",
 "WCN": "silkroad",
 "WKZ": "silkroad",
 "WKG": "silkroad",
 "WMN": "silkroad",
 "WTJ": "silkroad",
 "WTM": "silkroad",
 "WUZ": "silkroad",
 "WAZ": "silkroad",
 "WAM": "silkroad",
 "WIR": "silkroad",
 "VN29": "botanic",
 "VN30": "botanic",
 "WBN": "botanic",
 "WKH": "botanic",
 "WID": "botanic",
 "WLA": "botanic",
 "WMY": "botanic",
 "WMM": "botanic",
 "WTH": "botanic",
 "SIN": "botanic",
 "WBD": "botanic",
 "WPH": "botanic",
 "WTL": "botanic",
 "WBR": "botanic",
 "WCR": "botanic",
 "WEC": "botanic",
 "WPA": "botanic",
 "WBZ": "botanic",
 "WHN": "botanic",
 "WNI": "botanic",
 "WGT": "botanic",
 "WCO": "botanic",
 "WVE": "botanic",
 "WGY": "botanic",
 "WSR": "botanic",
 "WGA": "botanic",
 "WCG": "botanic",
 "WCD": "botanic",
 "WGQ": "botanic",
 "WGN": "botanic",
 "WGW": "botanic",
 "WLR": "botanic",
 "WSL": "botanic",
 "WBI": "botanic",
 "WCM": "botanic",
 "WCF": "botanic",
 "WUG": "botanic",
 "WRW": "botanic",
 "WST": "botanic",
 "WGH": "botanic",
 "WCI": "botanic",
 "WTG": "botanic",
 "WBJ": "botanic",
 "WPY": "botanic",
 "WSV": "botanic",
 "WIN": "palace",
 "WPK": "palace",
 "WLK": "palace",
 "WTR": "cappadocia",
 "WGE": "cappadocia",
 "WMA": "medina",
 "WDZ": "medina",
 "WTN": "medina",
 "WLY": "medina",
 "WEG": "medina",
 "WBH": "medina",
 "WIQ": "medina",
 "WJO": "medina",
 "WKW": "medina",
 "WLB": "medina",
 "WOM": "medina",
 "WPS": "medina",
 "WQA": "medina",
 "WSA": "medina",
 "WYE": "medina",
 "WSY": "medina",
 "WSD": "medina",
 "WMR": "medina",
 "WAO": "savanna",
 "WBW": "savanna",
 "WBF": "savanna",
 "WTD": "savanna",
 "WDJ": "savanna",
 "WER": "savanna",
 "WSZ": "savanna",
 "WET": "savanna",
 "WGM": "savanna",
 "WKE": "savanna",
 "WLS": "savanna",
 "WMW": "savanna",
 "WML": "savanna",
 "WMZ": "savanna",
 "WNA": "savanna",
 "WNE": "savanna",
 "WNG": "savanna",
 "WSN": "savanna",
 "WSO": "savanna",
 "WZA": "savanna",
 "WSS": "savanna",
 "WTZ": "savanna",
 "WZM": "savanna",
 "WZW": "savanna",
 "WCY": "riviera",
 "WIL": "riviera",
 "WGR": "riviera",
 "WIT": "riviera",
 "WMT": "riviera",
 "WMC": "riviera",
 "WPT": "riviera",
 "WSM": "riviera",
 "WES": "riviera",
 "WVA": "riviera",
 "WHR": "riviera",
 "WAL": "riviera",
 "WME": "riviera",
 "WBA": "riviera",
 "WCV": "riviera",
 "VN01": "deco",
 "WFR": "deco",
 "WBE": "deco",
 "WCZ": "deco",
 "WDE": "deco",
 "WHU": "deco",
 "WIE": "deco",
 "WLU": "deco",
 "WNL": "deco",
 "WPL": "deco",
 "WGB": "deco",
 "WUS": "deco",
 "WCU": "deco",
 "WMX": "deco",
 "WAR": "deco",
 "WUY": "deco",
 "WMD": "deco",
 "WRO": "deco",
 "WRS": "deco",
 "WBY": "deco",
 "WUA": "deco",
 "WLT": "deco",
 "WLV": "deco",
 "WEE": "deco",
 "WDO": "deco",
 "WAT": "alpine",
 "WCH": "alpine",
 "WAD": "alpine",
 "WLI": "alpine",
 "WSI": "alpine",
 "WSK": "alpine",
 "WBG": "alpine",
 "WMK": "alpine",
 "WBT": "alpine",
 "WNP": "alpine",
 "WNZ": "alpine",
 "WCA": "aurora",
 "WDK": "aurora",
 "WFI": "aurora",
 "WIS": "aurora",
 "WNO": "aurora",
 "WSE": "aurora",
 "WRU": "aurora",
 "WPE": "andes",
 "WBO": "andes",
 "WCL": "andes",
 "WAG": "reef",
 "NAS": "reef",
 "WBB": "reef",
 "WDM": "reef",
 "WGD": "reef",
 "WHT": "reef",
 "WJM": "reef",
 "WKN": "reef",
 "WLC": "reef",
 "WVC": "reef",
 "WTT": "reef",
 "WMV": "reef",
 "WSC": "reef",
 "WMU": "reef",
 "WKM": "reef",
 "WMG": "reef",
 "WAU": "reef",
 "WFJ": "reef",
 "WKI": "reef",
 "WMH": "reef",
 "WFM": "reef",
 "WNR": "reef",
 "WPW": "reef",
 "WPG": "reef",
 "WWS": "reef",
 "WSB": "reef",
 "WTO": "reef",
 "WTV": "reef",
 "WVU": "reef",
 "VN05": "orbital",
 "VN53": "orbital",
 "WAE": "orbital",
 "WKR": "orbital",
 "WKP": "orbital",
 "HND": "sakura",
 "CDG": "deco",
 "DXB": "orbital",
 "VDO": "bay"
};
 kits.push(...[
 {
  "id": "marsforge",
  "family": "stars",
  "homeCode": "RM01",
  "name": "Xưởng Rạng Đông",
  "detail": "Thung lũng bụi đỏ và trạm lắp ráp robot",
  "outfit": "Robot cơ khí áo giáp đồng",
  "craft": "Tên lửa Rạng Đông",
  "craftEn": "Dawn Rocket",
  "kind": "rocket",
  "ink": "#313f46",
  "trim": "#ffc679",
  "wood": "#8b4e36",
  "rig": [
   0.1077,
   0.9054,
   0.4659
  ],
  "boardingPoint": [
   0.44,
   0.77
  ],
  "flightTerms": [
   "Đội kéo tên lửa",
   "Rocket tug convoy",
   "Lễ duyệt hạm Sao Hỏa",
   "Martian fleet salute",
   "Buồng chỉ huy",
   "Command bridge"
  ]
 },
 {
  "id": "titanmind",
  "family": "stars",
  "homeCode": "RM02",
  "name": "Đài Trí Tuệ Titan",
  "detail": "Đài quan trắc trên bờ hồ dưới màn sương hổ phách",
  "outfit": "Điều phối viên trí tuệ nhân tạo",
  "craft": "Phi thuyền Mạch Sáng",
  "craftEn": "Synapse Cruiser",
  "kind": "starship",
  "ink": "#153c4c",
  "trim": "#79ede5",
  "wood": "#535961",
  "rig": [
   0.0677,
   0.9323,
   0.4742
  ],
  "boardingPoint": [
   0.37,
   0.51
  ],
  "flightTerms": [
   "Biên đội vệ tinh",
   "Relay drone wing",
   "Giao hưởng quang tử",
   "Photon symphony",
   "Trạm chỉ huy",
   "Command node"
  ]
 },
 {
  "id": "xenoreef",
  "family": "stars",
  "homeCode": "RM03",
  "name": "Bến San Hô Tinh Vân",
  "detail": "Rừng nấm phát quang dưới hai mặt trăng",
  "outfit": "Sứ giả lưỡng cư ngoại tinh",
  "craft": "Đĩa bay Xà Cừ",
  "craftEn": "Nacre Saucer",
  "kind": "saucer",
  "ink": "#3d3159",
  "trim": "#b9eedb",
  "wood": "#776392",
  "rig": [
   0.1429,
   0.8476,
   0.4624
  ],
  "boardingPoint": [
   0.4,
   0.54
  ],
  "flightTerms": [
   "Đàn sứa tinh vân",
   "Nebula jelly flotilla",
   "Thủy triều song nguyệt",
   "Twin-moon tide",
   "Tâm vỏ ngọc",
   "Pearl sanctum"
  ]
 },
 {
  "id": "cryovault",
  "family": "stars",
  "homeCode": "RM04",
  "name": "Trạm Băng Europa",
  "detail": "Trạm khảo sát trên lớp băng nứt dưới Sao Mộc",
  "outfit": "Hoa tiêu trong bộ đồ thám hiểm băng",
  "craft": "Tàu khảo sát ion",
  "craftEn": "Ion Surveyor",
  "kind": "ion",
  "ink": "#24465b",
  "trim": "#b1edff",
  "wood": "#7294a4",
  "rig": [
   0.116,
   0.884,
   0.4183
  ],
  "boardingPoint": [
   0.33,
   0.53
  ],
  "flightTerms": [
   "Đội trượt ion",
   "Ion skimmer patrol",
   "Nghi lễ cực quang",
   "Aurora passage",
   "Đài hoa tiêu",
   "Pilot station"
  ]
 },
 {
  "id": "jadegate",
  "family": "immortals",
  "homeCode": "RM05",
  "name": "Đài Trận Ngọc",
  "detail": "Hồ gương và tàn tích ngọc giữa núi đá xanh",
  "outfit": "Trận sư áo ngọc",
  "craft": "Trận truyền tống Bát Môn",
  "craftEn": "Eightfold Jade Gate",
  "kind": "portal",
  "ink": "#25493e",
  "trim": "#ead397",
  "wood": "#759480",
  "rig": [
   0.1339,
   0.88,
   0.467
  ],
  "boardingPoint": [
   0.5,
   0.78
  ],
  "flightTerms": [
   "Đoàn pháp đài",
   "Jade disc procession",
   "Bát Môn Triều Hội",
   "Conclave of eight gates",
   "Trận nhãn",
   "Array heart"
  ]
 },
 {
  "id": "swordpeak",
  "family": "immortals",
  "homeCode": "RM06",
  "name": "Sơn Môn Kiếm Phong",
  "detail": "Sơn môn trên rặng núi đá nhọn giữa tầng mây",
  "outfit": "Kiếm tu áo lam bạc",
  "craft": "Phi kiếm Thanh Phong",
  "craftEn": "Gale Sword",
  "kind": "sword",
  "ink": "#293e56",
  "trim": "#dce9f7",
  "wood": "#6e8293",
  "rig": [
   0.0678,
   0.9144,
   0.4505
  ],
  "boardingPoint": [
   0.53,
   0.4
  ],
  "flightTerms": [
   "Kiếm xa hộ tống",
   "Sword chariot escort",
   "Vạn Kiếm Triều Tông",
   "Court of ten thousand swords",
   "Mũi kiếm",
   "Sword vanguard"
  ]
 },
 {
  "id": "cloudsea",
  "family": "immortals",
  "homeCode": "RM07",
  "name": "Vân Đài Tử Hà",
  "detail": "Đảo nổi và lầu son trên biển mây tím",
  "outfit": "Vân tiên tóc bạc",
  "craft": "Tường vân Như Ý",
  "craftEn": "Wish Cloud",
  "kind": "cloud",
  "ink": "#614255",
  "trim": "#ffd7ab",
  "wood": "#ad8295",
  "rig": [
   0.1243,
   0.927,
   0.4129
  ],
  "boardingPoint": [
   0.46,
   0.39
  ],
  "flightTerms": [
   "Nghi trượng tường vân",
   "Cloud court retinue",
   "Dạ yến Vân Liên",
   "Lotus cloud festival",
   "Đài sen",
   "Lotus dais"
  ]
 },
 {
  "id": "cranehaven",
  "family": "immortals",
  "homeCode": "RM08",
  "name": "Linh Thú Trúc Lâm",
  "detail": "Rừng trúc, thác treo và cầu son dưới trăng",
  "outfit": "Ngự linh sư áo trúc",
  "craft": "Linh hạc Đan Đỉnh",
  "craftEn": "Vermilion Crane",
  "kind": "crane",
  "ink": "#26483d",
  "trim": "#f4d5b1",
  "wood": "#71917c",
  "rig": [
   0.1495,
   0.8555,
   0.4265
  ],
  "boardingPoint": [
   0.55,
   0.38
  ],
  "flightTerms": [
   "Đội linh hạc",
   "Spirit crane flight",
   "Bách Hạc Nghinh Tân",
   "Court of the white cranes",
   "Yên ngọc",
   "Jade saddle"
  ]
 }
]);
 Object.assign(destinations,{TPE:'duodawn',JFK:'duometro',HKG:'duometro',CUN:'duolagoon',
 "RM01": "marsforge",
 "RM02": "titanmind",
 "RM03": "xenoreef",
 "RM04": "cryovault",
 "RM05": "jadegate",
 "RM06": "swordpeak",
 "RM07": "cloudsea",
 "RM08": "cranehaven",
 "RM09": "marsforge",
 "RM10": "titanmind",
 "RM11": "cryovault",
 "RM12": "marsforge",
 "RM13": "cryovault",
 "RM14": "titanmind",
 "RM15": "cryovault",
 "RM16": "marsforge",
 "RM17": "titanmind",
 "RM18": "xenoreef",
 "RM19": "cryovault",
 "RM20": "xenoreef",
 "RM21": "jadegate",
 "RM22": "jadegate",
 "RM23": "cranehaven",
 "RM24": "swordpeak",
 "RM25": "swordpeak",
 "RM26": "swordpeak",
 "RM27": "cloudsea",
 "RM28": "cloudsea",
 "RM29": "jadegate",
 "RM30": "cranehaven",
 "RM31": "cloudsea",
 "RM32": "cranehaven"
});
 kits.push(...[
 {
  "id": "duodawn",
  "name": "Nhà ga Ban Mai",
  "detail": "Hai nhân viên sau quầy chung nhìn ra sân đỗ",
  "outfit": "Áo cổ ve, mũ kê-pi",
  "craft": "Phản lực cánh thấp",
  "kind": "jet",
  "ink": "#193e48",
  "trim": "#f5ca79",
  "wood": "#5e9591",
  "duo": true
 },
 {
  "id": "duometro",
  "name": "Ga đêm Ánh Sao",
  "detail": "Quầy chung hai làn nhìn ra đường chân trời",
  "outfit": "Áo khoác hai hàng cúc và mũ phi công",
  "craft": "Phản lực đuôi chữ T",
  "kind": "jet",
  "ink": "#242c52",
  "trim": "#ffca83",
  "wood": "#7775b2",
  "duo": true
 },
 {
  "id": "duolagoon",
  "name": "Bến đảo San Hô",
  "detail": "Quầy gỗ sáng bên vịnh và hàng dừa",
  "outfit": "Đồng phục cổ mở, cà vạt và mũ phi công",
  "craft": "Thủy phi cơ hai phao",
  "kind": "jet",
  "ink": "#183f48",
  "trim": "#ffd18e",
  "wood": "#d4866d",
  "duo": true
 }
]);
 const bay=kits.find(k=>k.id==='bay');
  for(const [id,name,detail,outfit,craft,colors] of [
    ['duopine','Noel · Nhà ga Thông Đỏ','Thông treo quả châu, quầy gỗ viền đỏ','Áo xanh thông, mũ len và khăn đỏ','Phản lực đuôi cây thông',['#285a48','#a44243','#50766a','#f0c581']],
    ['duopolar','Noel · Ga Tuyết Bạc','Cây thông bạc và dây sao trên sảnh kính','Áo xanh đêm và áo đỏ mận, mũ nồi bạc','Phản lực ngôi sao bạc',['#354269','#794866','#52768a','#d7eaf2']],
    ['duopeach','Tết · Bến Đào Xuân','Cành đào hồng và đèn lồng hai bên sân đỗ','Áo dài đỏ son và xanh ngọc, khăn đóng','Phản lực cánh đào',['#a64144','#21665d','#ab5757','#f3c38f']],
    ['duomai','Tết · Bến Mai Vàng','Mai vàng, bánh tét và quầy đan mắt tre','Áo dài vàng mai, áo xanh có khăn rằn','Phản lực hoa mai',['#bd7929','#337975','#a5693c','#f3d36d']]
  ]){
    kits.push({id,name,detail,outfit,craft,kind:'jet',duo:true,seasonColors:colors,ink:colors[0],wood:colors[2],trim:colors[3]});
  }
 kits.push({...bay,id:'noel',name:'Bến Giáng sinh',detail:'Sàn bông tuyết, quầy vòng lá và thủy phi cơ lễ hội',craft:'Thủy phi cơ Giáng sinh'});
 function parts(k){
   if(k.duo)return ['leftBody','leftUpper','leftFore','rightBody','rightUpper','rightFore','stamp','counter','floor','craft','cabin','club','ticketSkin'];
   if(['classic','sample01'].includes(k.id))return ['ticketSkin'];
   return ['torso','upper','fore','stamp','counter','floor','craft','cabin',...(k.family?['deck','riders','escort','festival']:['club']),'ticketSkin'];
 }
 function asset(k,key){
   if(key==='club'&&k.id!=='noel')return 'assets/club-interior.webp';
   const source=k.id==='noel'&&['torso','upper','fore','stamp'].includes(key)?'bay':k.id;
   return 'assets/spaces/'+source+'/'+key+'.webp';
 }
 function partURL(k,key,overrides){
   const value=overrides?.[key];
   if(!value)return asset(k,key);
   return /^[a-f0-9]{64}$/.test(value)?'gate-art://images/'+value+'.png':value;
 }
 const byId=new Map(kits.map(k=>[k.id,k]));
 // Nicknames stay separate from comment text and from the currently displayed ticket.
 function speechName(value){
   const name=String(value??'').normalize('NFC').replace(/\p{Variation_Selector}/gu,'').replace(/[^\p{L}\p{M}\p{N}'’ -]+/gu,' ').replace(/\s+/gu,' ').trim();
   return /[\p{L}\p{N}]/u.test(name)?Array.from(name).slice(0,48).join('').trim():'';
 }
 const namedLines={
   economy:['Xin chào {name}. Chúc bạn một chuyến bay vui vẻ!','Welcome aboard, {name}. Enjoy your flight!'],
   return:['Mừng {name} trở lại. Vé của bạn đã sẵn sàng.','Welcome back, {name}. Your boarding pass is ready.'],
   business:['Mời {name} lên khoang thương gia.','{name}, your business class seat is ready.'],
   gold:['Một vé vàng dành cho {name}!','A golden boarding pass for {name}!'],
   balloons:['Bóng bay đã sẵn sàng để chào đón {name}!','These balloons are for you, {name}!'],
   motorcade:['Đoàn xe đã đến đón {name}. Xin mời lên xe!','Your motorcade is here, {name}. Please step aboard.'],
   jet:['Chuyên cơ đã sẵn sàng. Mời {name} lên máy bay.','Your private jet is ready, {name}. Welcome aboard.'],
   fireworks:['Màn pháo hoa này dành tặng {name}!','This fireworks display is for you, {name}!'],
   paper:['Phi đội máy bay giấy cất cánh mừng {name}!','The paper planes are taking off for you, {name}!'],
   star:['Một dải sao đang thắp sáng đường đi cho {name}!','A trail of stars is lighting the way for {name}!'],
   confetti:['Cảm ơn {name}! Pháo giấy chúc mừng bạn!','Thank you, {name}! Here comes your confetti!'],
   follow:['Cảm ơn {name} đã theo dõi!','Thanks for following, {name}!'],
   club:['Chào mừng {name} gia nhập câu lạc bộ!','Welcome to the club, {name}!']
 };
 function address(line,lang,words,name,custom){
   const vi=lang==='vi';
   if(words.includes('{name}'))return words.replaceAll('{name}',()=>name||(vi?'quý khách':'our guest'));
   if(!name)return words;
   const template=namedLines[line.key];
   if(template&&!custom&&(!line.realm||line.realm==='duo'))return template[vi?0:1].replace('{name}',()=>name);
   if(!custom&&vi&&line.realm){
     const title=/đạo hữu|công tử|tiền bối|đại nhân|phi hành viên|đồng đội|cộng sự/iu;
     if(title.test(words))return words.replace(title,v=>v+' '+name);
   }
   return vi?name+' ơi! '+words:name+'! '+words;
 }


 function phrase(line,lang,edits,route,name){
   let words=edits?.[lang]?.[line.id]||line[lang];
   if(line.arrival&&!line.realm&&route?.alternateView&&!edits?.[lang]?.[line.id]){
     words=lang==='vi'?'Chúng ta đã đến '+route.cityVi+'. Mời quý khách xuống máy bay. Bưu thiếp hôm nay giới thiệu '+route.viewLabel+'.'
       :'Welcome to '+route.city+'. Please make your way to the exit. Today’s postcard features '+route.viewLabelEn+'.';
   }
   if(line.home&&route){
     const actual=lang==='vi'?(route.cityVi||route.city):route.city;
     if(actual!==line.home[lang]){
       if(lang==='en'&&words.includes('the '+line.home.en))words=words.replace('the '+line.home.en,()=>actual);
       else words=words.replace(line.home[lang],()=>actual);
     }
   }
   if(route&&line.realm==='duo')words=words.replace(/\{(city|flight|gate)\}/g,(token,k)=>k==='city'?(lang==='vi'?route.cityVi||route.city:route.city):route[k]||token);
   return address(line,lang,words,name,edits?.[lang]?.[line.id]);
 }
 function arrivalLine(lines,route,kit){
   const selected=lines.find(line=>line.id===route.cue);
   if(!kit.family||selected?.realm===kit.id)return selected;
   return lines.find(line=>line.arrival&&line.key===kit.homeCode&&line.realm===kit.id)||selected;
 }
 return {kits,parts,asset,partURL,phrase,speechName,playerCue:key=>Object.hasOwn(namedLines,key),arrivalLine,valid:id=>id==='auto'||byId.has(id),get:(choice,code)=>byId.get(choice==='auto'||!choice?destinations[code]:choice)||kits[0]};
})();
if(typeof module!=='undefined')module.exports=GateSpaces;
