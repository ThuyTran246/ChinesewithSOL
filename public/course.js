// Nội dung khoá học Chinese with SOL: Level, phần, bài Nhập môn, Luyện đọc phiên âm.
// Chỉ chứa nội dung bài học, không có thông tin học viên.
const SOL = (() => {
const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const one = a => a[Math.floor(Math.random() * a.length)];
const take = (a, n) => sh(a).slice(0, n);

// ---------- tone helpers ----------
const TN = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' };
const FL = {}; for (const [b, s] of Object.entries(TN)) [...s].forEach((c, i) => FL[c] = [b, i]);
function toneVars(p, n) {
  const syl = p.split(' '), idx = syl.map((s, i) => [...s].some(c => FL[c]) ? i : -1).filter(i => i >= 0), out = new Set();
  for (let k = 0; k < 60 && out.size < n; k++) {
    const a = syl.slice(), i = idx[Math.floor(Math.random() * idx.length)]; if (i === undefined) break;
    a[i] = [...a[i]].map(c => { if (!FL[c]) return c; const [b, t] = FL[c]; let nt; do nt = Math.floor(Math.random() * 4); while (nt === t); return TN[b][nt]; }).join('');
    if (Math.random() < .35 && idx.length > 1) { const j = idx.find(x => x !== i); a[j] = [...a[j]].map(c => { if (!FL[c]) return c; const [b, t] = FL[c]; return TN[b][(t + 1 + Math.floor(Math.random() * 3)) % 4]; }).join(''); }
    const v = a.join(' '); if (v !== p) out.add(v);
  }
  return [...out];
}
// pinyin as typed on a keyboard: no tones, ü -> v
const plain = p => p.toLowerCase().replace(/[üǖǘǚǜ]/g, 'v').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, '');

// ---------- item builders ----------
// pick: hear audio, choose the written pinyin
function groupPick(groups, q) {
  const g = one(groups), ans = one(g);
  const opts = sh(g.map(x => x[0]));
  return { k: 'pick', q, say: ans[1], opts, a: opts.indexOf(ans[0]), info: ans[1] + ' · ' + ans[0] + (ans[2] ? ' · ' + ans[2] : '') };
}
// mc from bank row [question, [correct, ...wrong], info, say, show]
function mcRow(r, extra) {
  const [q, o, info, say, show] = r;
  const opts = sh(o);
  return Object.assign({ k: 'mc', q, opts, a: opts.indexOf(o[0]), info: info || '', say: (AUDIO && say) || null, show: show || null }, extra || {});
}
const mcFrom = (bank, n, extra) => take(bank, n).map(r => mcRow(r, extra));
// hear a word, choose its pinyin among tone variants
function tonePick(w, q) {
  const vars = toneVars(w[1], 3);
  const opts = sh([w[1], ...vars]);
  return { k: 'pick', q: q || 'Nghe và chọn phiên âm đúng thanh điệu', say: w[0], show: w[0], opts, a: opts.indexOf(w[1]), info: w[0] + ' · ' + w[1] + (w[2] ? ' · ' + w[2] : '') };
}
const readItem = w => ({ k: 'read', h: w[0], p: w[1], v: w[2] || '' });
const writeItem = w => ({ k: 'write', h: w[0], p: w[1] || '', v: w[2] || '' });
// type: segments [hanzi, pinyin with spaces]
function typeItem(w) {
  const segs = (w.segs || [[w[0], w[1]]]).map(([h, p]) => ({ h, p, key: plain(p).replace(/ /g, ''), ini: plain(p).split(' ').filter(Boolean).map(s => s[0]).join('') }));
  return { k: 'type', segs, v: w[2] || w.v || '', full: w.full || null };
}

// ---------- sound banks (each group: same tone, differs in one part) ----------
const TM_G = [
  [['bā', '八', 'số 8'], ['pā', '趴', 'nằm sấp'], ['mā', '妈', 'mẹ']],
  [['dà', '大', 'to'], ['tà', '踏', 'giẫm'], ['là', '辣', 'cay']],
  [['nǐ', '你', 'bạn'], ['lǐ', '里', 'bên trong'], ['mǐ', '米', 'gạo']],
  [['gē', '哥', 'anh trai'], ['kē', '科', 'khoa'], ['hē', '喝', 'uống']],
  [['jī', '鸡', 'con gà'], ['qī', '七', 'số 7'], ['xī', '西', 'phía tây']],
  [['zhī', '知', 'biết'], ['chī', '吃', 'ăn'], ['shī', '师', 'thầy']],
  [['zì', '字', 'chữ'], ['cì', '次', 'lần'], ['sì', '四', 'số 4']],
  [['zhū', '猪', 'con lợn'], ['zū', '租', 'thuê'], ['chū', '出', 'ra']],
  [['zǎo', '早', 'sớm'], ['cǎo', '草', 'cỏ'], ['sǎo', '扫', 'quét']],
  [['sān', '三', 'số 3'], ['shān', '山', 'núi']],
  [['zǐ', '子', 'con'], ['zhǐ', '纸', 'giấy']],
  [['cā', '擦', 'lau'], ['chā', '插', 'cắm']],
  [['nán', '男', 'nam'], ['lán', '蓝', 'xanh lam']],
  [['nǎo', '脑', 'não'], ['lǎo', '老', 'già']],
  [['bǎo', '宝', 'báu'], ['pǎo', '跑', 'chạy']],
  [['dōng', '东', 'phía đông'], ['tōng', '通', 'thông']],
  [['gǒu', '狗', 'con chó'], ['kǒu', '口', 'miệng'], ['hǒu', '吼', 'gầm']],
  [['fēi', '飞', 'bay'], ['hēi', '黑', 'đen']],
  [['ròu', '肉', 'thịt'], ['lòu', '漏', 'rò rỉ']],
  [['jiā', '家', 'nhà'], ['qiā', '掐', 'véo'], ['xiā', '虾', 'tôm']],
  [['zhōng', '中', 'giữa'], ['chōng', '冲', 'xông'], ['zōng', '宗', 'tông']],
];
const VM_G = [
  [['fān', '帆', 'cánh buồm'], ['fāng', '方', 'vuông']],
  [['fēn', '分', 'phút, chia'], ['fēng', '风', 'gió']],
  [['xīn', '心', 'tim'], ['xīng', '星', 'sao']],
  [['xiān', '先', 'trước'], ['xiāng', '香', 'thơm']],
  [['zhuān', '专', 'chuyên'], ['zhuāng', '装', 'lắp']],
  [['xiē', '些', 'một ít'], ['xuē', '靴', 'ủng']],
  [['duī', '堆', 'đống'], ['diū', '丢', 'mất']],
  [['mài', '卖', 'bán'], ['mèi', '妹', 'em gái']],
  [['zǎo', '早', 'sớm'], ['zǒu', '走', 'đi']],
  [['lù', '路', 'đường'], ['lǜ', '绿', 'xanh lá']],
  [['shān', '山', 'núi'], ['shāng', '商', 'buôn bán'], ['shēn', '深', 'sâu']],
  [['qián', '钱', 'tiền'], ['qiáng', '墙', 'tường'], ['qíng', '晴', 'nắng']],
  [['yú', '鱼', 'cá'], ['yóu', '油', 'dầu'], ['yí', '姨', 'dì']],
  [['táo', '桃', 'đào'], ['tóu', '头', 'đầu'], ['tú', '图', 'tranh']],
  [['nǚ', '女', 'nữ'], ['nǔ', '努', 'cố gắng']],
  [['mén', '门', 'cửa'], ['mín', '民', 'dân'], ['mián', '棉', 'bông']],
  [['chuán', '船', 'thuyền'], ['chuáng', '床', 'giường']],
  [['yuè', '月', 'trăng'], ['yè', '夜', 'đêm']],
  [['bāo', '包', 'túi'], ['bēi', '杯', 'cốc'], ['bān', '班', 'lớp']],
];
const TD_G = [
  [['mā', '妈', 'mẹ'], ['má', '麻', 'tê'], ['mǎ', '马', 'ngựa'], ['mà', '骂', 'mắng']],
  [['bā', '八', 'số 8'], ['bá', '拔', 'nhổ'], ['bǎ', '把', 'cầm'], ['bà', '爸', 'bố']],
  [['fān', '帆', 'buồm'], ['fán', '烦', 'phiền'], ['fǎn', '反', 'ngược'], ['fàn', '饭', 'cơm']],
  [['wū', '屋', 'nhà'], ['wú', '无', 'không'], ['wǔ', '五', 'số 5'], ['wù', '雾', 'sương mù']],
  [['yī', '衣', 'áo'], ['yí', '姨', 'dì'], ['yǐ', '椅', 'ghế'], ['yì', '亿', 'trăm triệu']],
  [['tāng', '汤', 'canh'], ['táng', '糖', 'đường'], ['tǎng', '躺', 'nằm'], ['tàng', '烫', 'bỏng']],
  [['shī', '诗', 'thơ'], ['shí', '十', 'số 10'], ['shǐ', '史', 'sử'], ['shì', '是', 'là']],
  [['tōng', '通', 'thông'], ['tóng', '同', 'cùng'], ['tǒng', '桶', 'thùng'], ['tòng', '痛', 'đau']],
  [['qī', '七', 'số 7'], ['qí', '骑', 'cưỡi'], ['qǐ', '起', 'dậy'], ['qì', '气', 'khí']],
  [['jī', '鸡', 'gà'], ['jí', '急', 'gấp'], ['jǐ', '挤', 'chen'], ['jì', '记', 'nhớ']],
];
const TD_W = [
  ['中国', 'zhōng guó', 'Trung Quốc'], ['学校', 'xué xiào', 'trường học'], ['电脑', 'diàn nǎo', 'máy tính'],
  ['手机', 'shǒu jī', 'điện thoại'], ['米饭', 'mǐ fàn', 'cơm'], ['明天', 'míng tiān', 'ngày mai'],
  ['工作', 'gōng zuò', 'công việc'], ['喝茶', 'hē chá', 'uống trà'], ['跑步', 'pǎo bù', 'chạy bộ'],
  ['银行', 'yín háng', 'ngân hàng'], ['医院', 'yī yuàn', 'bệnh viện'], ['回家', 'huí jiā', 'về nhà'],
  ['时间', 'shí jiān', 'thời gian'], ['汉语', 'hàn yǔ', 'tiếng Hán'], ['苹果', 'píng guǒ', 'quả táo'],
  ['睡觉', 'shuì jiào', 'ngủ'], ['看书', 'kàn shū', 'đọc sách'], ['老师', 'lǎo shī', 'thầy cô'],
  ['熊猫', 'xióng māo', 'gấu trúc'], ['水果', 'shuǐ guǒ', 'hoa quả'],
];
const WORDS2 = [
  ['爸爸', 'bà ba', 'bố'], ['妈妈', 'mā ma', 'mẹ'], ['朋友', 'péng you', 'bạn bè'], ['飞机', 'fēi jī', 'máy bay'],
  ['弟弟', 'dì di', 'em trai'], ['他们', 'tā men', 'họ'], ['哥哥', 'gē ge', 'anh trai'], ['喝水', 'hē shuǐ', 'uống nước'],
  ['鸡蛋', 'jī dàn', 'trứng gà'], ['谢谢', 'xiè xie', 'cảm ơn'], ['吃饭', 'chī fàn', 'ăn cơm'], ['再见', 'zài jiàn', 'tạm biệt'],
  ['老师', 'lǎo shī', 'thầy cô'], ['学生', 'xué sheng', 'học sinh'], ['孩子', 'hái zi', 'con, trẻ em'], ['名字', 'míng zi', 'tên'],
  ['喜欢', 'xǐ huan', 'thích'], ['苹果', 'píng guǒ', 'quả táo'], ['香蕉', 'xiāng jiāo', 'quả chuối'], ['西瓜', 'xī guā', 'dưa hấu'],
  ['熊猫', 'xióng māo', 'gấu trúc'], ['花园', 'huā yuán', 'vườn hoa'], ['月亮', 'yuè liang', 'mặt trăng'], ['女儿', 'nǚ ér', 'con gái'],
  ['红色', 'hóng sè', 'màu đỏ'], ['星星', 'xīng xing', 'ngôi sao'], ['天气', 'tiān qì', 'thời tiết'], ['水果', 'shuǐ guǒ', 'hoa quả'],
  ['学校', 'xué xiào', 'trường học'], ['手机', 'shǒu jī', 'điện thoại'], ['电脑', 'diàn nǎo', 'máy tính'], ['明天', 'míng tiān', 'ngày mai'],
  ['时间', 'shí jiān', 'thời gian'], ['工作', 'gōng zuò', 'công việc'], ['休息', 'xiū xi', 'nghỉ ngơi'], ['回家', 'huí jiā', 'về nhà'],
  ['医院', 'yī yuàn', 'bệnh viện'], ['银行', 'yín háng', 'ngân hàng'], ['跑步', 'pǎo bù', 'chạy bộ'], ['衣服', 'yī fu', 'quần áo'],
  ['看书', 'kàn shū', 'đọc sách'], ['睡觉', 'shuì jiào', 'ngủ'], ['汉语', 'hàn yǔ', 'tiếng Hán'], ['米饭', 'mǐ fàn', 'cơm'],
  ['葡萄', 'pú tao', 'nho'], ['铅笔', 'qiān bǐ', 'bút chì'], ['中国', 'zhōng guó', 'Trung Quốc'], ['词典', 'cí diǎn', 'từ điển'],
];
const SYL1 = [
  ['八', 'bā', 'số 8'], ['大', 'dà', 'to'], ['你', 'nǐ', 'bạn'], ['喝', 'hē', 'uống'], ['七', 'qī', 'số 7'], ['吃', 'chī', 'ăn'],
  ['四', 'sì', 'số 4'], ['猪', 'zhū', 'con lợn'], ['山', 'shān', 'núi'], ['风', 'fēng', 'gió'], ['钱', 'qián', 'tiền'], ['鱼', 'yú', 'cá'],
  ['头', 'tóu', 'đầu'], ['马', 'mǎ', 'ngựa'], ['书', 'shū', 'sách'], ['学', 'xué', 'học'], ['月', 'yuè', 'trăng'], ['水', 'shuǐ', 'nước'],
  ['九', 'jiǔ', 'số 9'], ['牛', 'niú', 'con bò'], ['去', 'qù', 'đi'], ['雨', 'yǔ', 'mưa'], ['人', 'rén', 'người'], ['三', 'sān', 'số 3'],
  ['飞', 'fēi', 'bay'], ['家', 'jiā', 'nhà'], ['花', 'huā', 'hoa'], ['猫', 'māo', 'mèo'], ['狗', 'gǒu', 'chó'], ['车', 'chē', 'xe'],
];

// ---------- Nhập môn: rule banks ----------
const TM_MC = [
  ['b, d, g trong pinyin đọc thế nào?', ['Không bật hơi và không rung dây thanh: gần p, t, c của tiếng Việt', 'Như b, đ, g tiếng Việt', 'Bật hơi mạnh', 'Đọc qua mũi'], 'Lỗi hay gặp của người Việt là đọc 爸 bà thành “bà” nặng tiếng. Đúng là gần “pà”, nhẹ và gọn.'],
  ['Tiếng Trung phân biệt b với p, d với t, g với k bằng gì?', ['Có bật luồng hơi hay không', 'Có rung dây thanh hay không', 'Độ cao của giọng', 'Độ dài của âm'], 'Cả 6 cặp b-p, d-t, g-k, j-q, zh-ch, z-c đều không rung dây thanh. Khác nhau chỉ ở luồng hơi.'],
  ['Cách tự kiểm tra âm bật hơi?', ['Để tờ giấy trước miệng: âm bật hơi làm giấy rung mạnh', 'Bịt mũi khi đọc', 'Đặt tay lên cổ họng xem có rung không', 'Đọc thật to'], 'Đọc bā rồi pā trước tờ giấy: chỉ pā làm giấy rung.'],
  ['k trong 可 kě đọc thế nào?', ['Như c tiếng Việt nhưng bật mạnh một luồng hơi', 'Như kh tiếng Việt', 'Như g tiếng Việt', 'Như h tiếng Việt'], 'kh tiếng Việt là âm xát (có tiếng khè). k pinyin là âm bật: tắc lại rồi bật hơi ra.'],
  ['h trong 好 hǎo đọc gần âm nào của tiếng Việt?', ['kh, nhưng nhẹ hơn', 'h', 'g', 'k'], 'h pinyin xát ở cuống lưỡi, gần kh tiếng Việt. Đọc như h tiếng Việt sẽ bị “hụt hơi”.'],
  ['z trong 早 zǎo đọc thế nào?', ['ts: đầu lưỡi chạm sau răng trên rồi bật ra, không bật hơi', 'Như d tiếng Việt', 'Như gi tiếng Việt', 'Như z tiếng Anh'], 'Tiếng Việt không có âm này. Đọc t và x thật liền: ts.'],
  ['c trong 菜 cài đọc thế nào?', ['ts bật hơi mạnh', 'Như c tiếng Việt', 'Như x tiếng Việt', 'Như ch tiếng Việt'], 'c là cặp bật hơi của z. Đừng đọc theo mặt chữ “c”.'],
  ['zh, ch, sh khác z, c, s ở đâu?', ['zh ch sh cong đầu lưỡi lên vòm; z c s để lưỡi phẳng sau răng trên', 'zh ch sh bật hơi, z c s không', 'Không khác, chỉ khác cách viết', 'zh ch sh đọc qua mũi'], 'Người miền Bắc quen không phân biệt tr/ch, s/x nên cần cố ý cong lưỡi.'],
  ['r trong 人 rén đọc thế nào?', ['Cong lưỡi như sh rồi cho dây thanh rung, lưỡi không rung', 'Như r rung lưỡi', 'Như d hoặc gi tiếng Việt', 'Như l'], 'r gần “sh có tiếng kêu”. Đọc thành “dân” hay “rần” rung lưỡi đều chưa đúng.'],
  ['x trong 小 xiǎo đọc thế nào?', ['Mặt lưỡi áp vòm cứng, đầu lưỡi tì răng dưới, mép miệng kéo ngang', 'Như s uốn lưỡi', 'Như x tiếng Anh (ks)', 'Như kh'], 'x gần x tiếng Việt nhưng mềm hơn, đầu lưỡi để thấp.'],
  ['j, q, x chỉ ghép với vần bắt đầu bằng chữ nào?', ['i hoặc ü', 'a hoặc o', 'e hoặc u', 'vần nào cũng được'], 'jiā 家, qù 去 (u ở đây là ü), xué 学.'],
  ['n và l khác nhau thế nào?', ['n có hơi ra mũi; l hơi đi hai bên lưỡi', 'n bật hơi, l không', 'Hai âm như nhau', 'l có hơi ra mũi'], 'Bịt mũi đọc thử: l vẫn rõ, n bị nghẹt. 男 nán khác 蓝 lán.'],
  ['Tiếng Trung có bao nhiêu thanh mẫu?', ['21', '18', '36', '26'], 'y và w chỉ là cách viết, không tính là thanh mẫu.'],
  ['f trong 飞 fēi đọc gần âm nào?', ['ph tiếng Việt', 'p bật hơi', 'h', 'b'], 'Răng trên chạm nhẹ môi dưới, như ph.'],
  ['t trong 他 tā đọc gần âm nào?', ['th tiếng Việt', 't tiếng Việt', 'đ tiếng Việt', 'd tiếng Việt'], 't pinyin bật hơi, giống th tiếng Việt. Còn d pinyin mới gần t tiếng Việt.'],
];
const VM_MC = [
  ['e trong 喝 hē, 饿 è đọc thế nào?', ['Lưỡi lùi về sau, môi không tròn: gần “ơ”, đọc chậm nghe như “ưa”', 'Như e tiếng Việt', 'Như ê tiếng Việt', 'Như a'], 'Không đọc như e tiếng Việt. Thử đọc “ơ” rồi kéo lưỡi lùi về sau.'],
  ['e trong 谢 xiè, 学 xué đọc gần âm nào?', ['ê', 'ơ', 'e', 'ưa'], 'Sau i và ü, chữ e đọc gần ê: xiè ≈ “xiê”.'],
  ['ian trong 天 tiān đọc gần âm nào?', ['iên', 'ian', 'in', 'ăn'], 'Trong ian, chữ a đọc gần ê. 天 tiān ≈ “thiên”, không phải “thian”.'],
  ['i trong 是 shì, 四 sì đọc thế nào?', ['Không đọc i: giữ nguyên lưỡi của phụ âm và kéo dài, nghe gần “ư”', 'Như i tiếng Việt', 'Như ê', 'Không phát ra tiếng gì'], 'Đây là “i đặc biệt” chỉ đi sau zh ch sh r z c s.'],
  ['ü đọc thế nào?', ['Lưỡi để như i, môi chu tròn như u, giữ nguyên suốt âm', 'Như “uy” tiếng Việt', 'Như u', 'Như i'], 'Lỗi hay gặp: đọc 女 nǚ thành “nủy”. Môi phải tròn ngay từ đầu, không trượt.'],
  ['u trong 去 qù, 学 xué thật ra là âm gì?', ['ü (hai chấm được bỏ khi viết)', 'u', 'i', 'o'], 'Sau j q x y, chữ u luôn là ü.'],
  ['en trong 很 hěn, eng trong 冷 lěng đọc gần?', ['ân và âng', 'en và eng', 'an và ang', 'ơn và ơng'], 'Chữ e trước n, ng đọc ngắn gần â.'],
  ['-n và -ng ở cuối khác nhau thế nào?', ['-n đầu lưỡi chạm lợi trên; -ng cuống lưỡi nâng lên, miệng mở', 'Giống nhau', '-n dài hơn', '-ng không phát âm'], 'Khi đọc -n xong, đầu lưỡi đang chạm sau răng trên; -ng thì lưỡi nằm dưới.'],
  ['ing trong 星 xīng đọc gần âm nào?', ['inh', 'in', 'ing kiểu tiếng Anh', 'iêng'], '星 xīng ≈ “xinh”, 心 xīn ≈ “xin”.'],
  ['ong trong 红 hóng đọc gần âm nào?', ['ung', 'ông', 'ong', 'ăng'], '红 hóng ≈ “húng”, môi tròn.'],
  ['ou trong 走 zǒu đọc gần âm nào?', ['âu', 'ao', 'u', 'ô'], '口 kǒu, 狗 gǒu, 走 zǒu.'],
  ['ei trong 累 lèi đọc gần âm nào?', ['ây', 'ai', 'ê', 'ơi'], '妹 mèi, 累 lèi, 飞 fēi.'],
  ['uo trong 说 shuō đọc gần âm nào?', ['uô', 'ua', 'ô', 'ao'], '说 shuō, 多 duō, 我 wǒ.'],
  ['üan trong 远 yuǎn đọc gần âm nào?', ['uyên', 'oan', 'uan', 'ăn'], 'yuǎn ≈ “uyển”, môi tròn ngay từ đầu.'],
  ['er (儿 ér) đọc thế nào?', ['Đọc ơ và cuộn lưỡi lên cùng lúc, chỉ một âm tiết', 'Đọc ơ rồi thêm “rơ”', 'Như e', 'Như ai'], '儿 ér, 二 èr, 耳 ěr.'],
  ['Tiếng Trung có bao nhiêu vận mẫu?', ['36', '21', '24', '40'], '6 vần đơn, 13 vần kép, 16 vần mũi và er.'],
];
const TD_MC = [
  ['Thanh 1 (ā) đọc thế nào?', ['Cao và ngang, giữ đều: 5 → 5', 'Từ giữa lên cao: 3 → 5', 'Thấp, xuống rồi lên: 2 → 1 → 4', 'Từ cao rơi xuống thấp: 5 → 1'], 'Cao hơn thanh ngang tiếng Việt. Người Việt hay đọc thấp quá.'],
  ['Thanh 2 (á) đọc thế nào?', ['Từ giữa lên cao: 3 → 5', 'Cao và ngang: 5 → 5', 'Thấp, xuống rồi lên: 2 → 1 → 4', 'Từ cao rơi xuống thấp: 5 → 1'], 'Như khi ngạc nhiên hỏi lại “Hả?”.'],
  ['Thanh 3 (ǎ) đọc đầy đủ thế nào?', ['Thấp, xuống rồi lên: 2 → 1 → 4', 'Từ giữa lên cao: 3 → 5', 'Cao và ngang: 5 → 5', 'Từ cao rơi xuống thấp: 5 → 1'], 'Đọc đủ khi đứng một mình hoặc cuối câu.'],
  ['Thanh 4 (à) đọc thế nào?', ['Từ cao rơi thẳng xuống thấp: 5 → 1', 'Thấp, xuống rồi lên: 2 → 1 → 4', 'Từ giữa lên cao: 3 → 5', 'Cao và ngang: 5 → 5'], 'Dứt khoát như khi ra lệnh “Đi!”.'],
  ['Thanh 3 trong 老师 lǎoshī, 很多 hěn duō thường đọc thế nào?', ['Chỉ đọc nửa đầu: thấp và trầm, không vòng lên', 'Đọc đủ xuống rồi lên', 'Đọc như thanh 1', 'Đọc như dấu hỏi tiếng Việt'], 'Gọi là “nửa thanh 3”. Trong câu, thanh 3 gần như luôn đọc kiểu này.'],
  ['Dấu ǎ trông giống dấu nào của tiếng Việt, và có nên đọc như dấu đó không?', ['Giống dấu hỏi, nhưng không đọc như dấu hỏi', 'Giống dấu hỏi, đọc y như dấu hỏi', 'Giống dấu ngã, đọc như dấu ngã', 'Giống dấu nặng'], 'Thanh 3 thấp hơn và trầm hơn dấu hỏi. Đọc theo thói quen dấu hỏi là lỗi rất hay gặp.'],
  ['Người Việt hay đọc thanh 4 sai thành gì?', ['Dấu nặng hoặc dấu huyền', 'Dấu sắc', 'Thanh ngang', 'Dấu ngã'], 'Thanh 4 bắt đầu rất cao rồi rơi xuống, không ngắn như dấu nặng, không thấp như dấu huyền.'],
  ['Thanh nhẹ là gì?', ['Âm đọc ngắn, nhẹ, không có dấu; độ cao tuỳ chữ đứng trước', 'Đọc to và dài', 'Luôn đọc như thanh 1', 'Luôn đọc lên giọng'], '妈妈 māma, 谢谢 xièxie, 吗 ma.'],
  ['Viết dấu thanh 3 cho “hao”', ['hǎo', 'haǒ', 'hǎó'], 'Có a thì dấu đặt trên a.'],
  ['Viết dấu thanh 4 cho “xie”', ['xiè', 'xìe'], 'Không có a thì đặt trên e hoặc o.'],
  ['Viết dấu thanh 4 cho “gui”', ['guì', 'gùi'], 'iu và ui: dấu đặt trên chữ thứ hai.'],
  ['Viết dấu thanh 2 cho “liu”', ['liú', 'líu'], 'iu và ui: dấu đặt trên chữ thứ hai.'],
  ['Viết dấu thanh 1 cho “duo”', ['duō', 'dūo'], 'Không có a thì đặt trên o.'],
  ['Dấu thanh đặt trên chữ i thì viết thế nào?', ['Bỏ dấu chấm của i, đặt dấu thanh vào chỗ đó: nǐ', 'Giữ cả dấu chấm và dấu thanh', 'Đặt dấu bên cạnh chữ i', 'Không bao giờ đặt dấu trên i'], '你 nǐ, 米 mǐ, 气 qì.'],
  ['Thứ tự ưu tiên đặt dấu thanh là?', ['a → o, e → i, u, ü', 'i → u → a', 'Luôn đặt trên chữ cuối', 'Luôn đặt trên chữ đầu'], 'Riêng iu, ui đặt trên chữ thứ hai.'],
];
const GV_MC = [
  ['j + ü viết thế nào?', ['ju', 'jü', 'ji'], 'Sau j, q, x, y thì ü bỏ hai chấm.'],
  ['x + üan (thanh 3) viết thế nào?', ['xuǎn', 'xüǎn', 'xiǎn'], '选 xuǎn.'],
  ['l + ü (thanh 4) viết thế nào?', ['lǜ', 'lù', 'lǘ'], 'Sau n, l vẫn giữ hai chấm: lǜ 绿 khác lù 路.'],
  ['n + ü (thanh 3) viết thế nào?', ['nǚ', 'nǔ', 'nüǐ'], '女 nǚ.'],
  ['i đứng một mình viết thế nào?', ['yi', 'i', 'yii'], '一 yī, 衣 yī.'],
  ['u đứng một mình viết thế nào?', ['wu', 'u', 'yu'], '五 wǔ.'],
  ['ü đứng một mình viết thế nào?', ['yu', 'ü', 'wu'], '鱼 yú, 雨 yǔ.'],
  ['ia đứng đầu (không có thanh mẫu) viết thế nào?', ['ya', 'ia', 'yia'], 'i đầu vần đổi thành y: ya, ye, yao, you, yan, yang, yong.'],
  ['in đứng một mình viết thế nào?', ['yin', 'in', 'yn'], 'in, ing thêm y: yin, ying.'],
  ['uo đứng đầu viết thế nào?', ['wo', 'uo', 'wuo'], 'u đầu vần đổi thành w: wa, wo, wai, wei, wan, wen, wang.'],
  ['üe đứng một mình viết thế nào?', ['yue', 'üe', 'ye'], '月 yuè.'],
  ['l + iou (thanh 2) viết gọn thế nào?', ['liú', 'lióu', 'líu'], 'iou viết gọn thành iu, dấu đặt trên u: 流 liú, 牛 niú.'],
  ['g + uei (thanh 4) viết gọn thế nào?', ['guì', 'guèi', 'gùi'], 'uei viết gọn thành ui, dấu đặt trên i: 贵 guì.'],
  ['h + uen (thanh 1) viết gọn thế nào?', ['hūn', 'huēn', 'hūen'], 'uen viết gọn thành un: 婚 hūn.'],
  ['iou đứng một mình viết thế nào?', ['you', 'iu', 'yu'], 'Đứng một mình thì viết đủ: 有 yǒu.'],
  ['uei đứng một mình viết thế nào?', ['wei', 'ui', 'wui'], 'Đứng một mình viết đủ: 胃 wèi.'],
  ['Âm tiết nào không có trong tiếng Trung?', ['ja', 'ji', 'jia', 'ju'], 'j, q, x chỉ đi với i hoặc ü.'],
  ['Âm tiết nào không có trong tiếng Trung?', ['gi', 'ga', 'ge', 'gu'], 'g, k, h không ghép với i.'],
  ['Âm tiết nào không có trong tiếng Trung?', ['fe', 'fa', 'fo', 'fu'], 'f không ghép với e.'],
  ['Âm tiết nào không có trong tiếng Trung?', ['zhü', 'zhu', 'zhi', 'zha'], 'zh, ch, sh, r, z, c, s không ghép với ü.'],
  ['ruǎn và xuǎn: chữ u nào thật ra là ü?', ['u trong xuǎn', 'u trong ruǎn', 'Cả hai', 'Không chữ nào'], 'Sau j, q, x, y thì u viết ra là ü.'],
  ['i trong zhi, chi, shi, ri, zi, ci, si đọc thế nào?', ['Không đọc như i, chỉ kéo dài phụ âm', 'Đọc như i tiếng Việt', 'Đọc như ư rất rõ', 'Không đọc gì'], 'Gọi là “i đặc biệt”: 吃 chī, 四 sì.'],
];
// [chữ, cách viết đúng, [sai], cấu tạo]
const GV_PK = [
  ['学', 'xué', ['xüé', 'xúe'], 'x + üe, thanh 2'], ['去', 'qù', ['qǜ', 'qiù'], 'q + ü, thanh 4'], ['雨', 'yǔ', ['yǚ', 'ǚ'], 'ü đứng một mình, thanh 3'], ['远', 'yuǎn', ['üǎn', 'yüǎn'], 'üan đứng một mình, thanh 3'],
  ['月', 'yuè', ['üè', 'yüè'], 'üe đứng một mình, thanh 4'], ['绿', 'lǜ', ['lù', 'lǘ'], 'l + ü, thanh 4'], ['女', 'nǚ', ['nǔ', 'nü'], 'n + ü, thanh 3'], ['九', 'jiǔ', ['jǐu', 'jiǒu'], 'j + iou, thanh 3'],
  ['牛', 'niú', ['níu', 'nióu'], 'n + iou, thanh 2'], ['贵', 'guì', ['gùi', 'guèi'], 'g + uei, thanh 4'], ['水', 'shuǐ', ['shǔi', 'shuěi'], 'sh + uei, thanh 3'], ['对', 'duì', ['dùi', 'duèi'], 'd + uei, thanh 4'],
  ['婚', 'hūn', ['huēn', 'hūen'], 'h + uen, thanh 1'], ['有', 'yǒu', ['iǒu', 'yǒ'], 'iou đứng một mình, thanh 3'], ['问', 'wèn', ['uèn', 'wùn'], 'uen đứng một mình, thanh 4'], ['胃', 'wèi', ['uèi', 'wì'], 'uei đứng một mình, thanh 4'],
  ['五', 'wǔ', ['ǔ', 'wǚ'], 'u đứng một mình, thanh 3'], ['鱼', 'yú', ['ǘ', 'yǘ'], 'ü đứng một mình, thanh 2'], ['居', 'jū', ['jǖ', 'jiū'], 'j + ü, thanh 1'], ['选', 'xuǎn', ['xüǎn', 'xǔan'], 'x + üan, thanh 3'],
];
const gvPick = () => { const r = one(GV_PK), opts = sh([r[1], ...r[2]]); return { k: 'mc', q: 'Ghép âm này và chọn cách viết pinyin đúng', show: r[0], sub: r[3], opts, a: opts.indexOf(r[1]), info: r[0] + ' · ' + r[1] + ' (' + r[3] + ')' }; };
const BA_MC = [
  ['你好 đọc thực tế là?', ['ní hǎo', 'nǐ hǎo', 'ní háo'], 'Hai thanh 3 đứng liền: chữ trước đọc thành thanh 2.', '你好', '你好'],
  ['可以 đọc thực tế là?', ['ké yǐ', 'kě yǐ', 'kě yí'], '3 + 3 → 2 + 3.', '可以', '可以'],
  ['很好 đọc thực tế là?', ['hén hǎo', 'hěn hǎo', 'hěn háo'], '3 + 3 → 2 + 3.', '很好', '很好'],
  ['洗手 đọc thực tế là?', ['xí shǒu', 'xǐ shǒu', 'xǐ shóu'], '3 + 3 → 2 + 3.', '洗手', '洗手'],
  ['小雨 đọc thực tế là?', ['xiáo yǔ', 'xiǎo yǔ', 'xiǎo yú'], '3 + 3 → 2 + 3.', '小雨', '小雨'],
  ['不是 đọc thực tế là?', ['bú shì', 'bù shì', 'bǔ shì'], '不 đứng trước thanh 4 đọc thành bú.', '不是', '不是'],
  ['不对 đọc thực tế là?', ['bú duì', 'bù duì', 'bū duì'], '不 + thanh 4 → bú.', '不对', '不对'],
  ['不去 đọc thực tế là?', ['bú qù', 'bù qù', 'bǔ qù'], '不 + thanh 4 → bú.', '不去', '不去'],
  ['不好 đọc thực tế là?', ['bù hǎo', 'bú hǎo', 'bū hǎo'], '不 trước thanh 1, 2, 3 vẫn đọc bù.', '不好', '不好'],
  ['不来 đọc thực tế là?', ['bù lái', 'bú lái', 'bǔ lái'], '不 trước thanh 2 vẫn đọc bù.', '不来', '不来'],
  ['一个 đọc thực tế là?', ['yí gè', 'yī gè', 'yì gè'], '一 trước thanh 4 đọc thành yí.', '一个', '一个'],
  ['一样 đọc thực tế là?', ['yí yàng', 'yī yàng', 'yì yàng'], '一 + thanh 4 → yí.', '一样', '一样'],
  ['一天 đọc thực tế là?', ['yì tiān', 'yī tiān', 'yí tiān'], '一 trước thanh 1, 2, 3 đọc thành yì.', '一天', '一天'],
  ['一年 đọc thực tế là?', ['yì nián', 'yī nián', 'yí nián'], '一 + thanh 2 → yì.', '一年', '一年'],
  ['一起 đọc thực tế là?', ['yì qǐ', 'yī qǐ', 'yí qǐ'], '一 + thanh 3 → yì.', '一起', '一起'],
  ['第一 đọc thực tế là?', ['dì yī', 'dì yí', 'dì yì'], '一 đứng cuối hoặc dùng để đếm vẫn đọc yī.', '第一', '第一'],
  ['东西 (đồ vật) đọc là?', ['dōng xi', 'dōng xī', 'dóng xi'], 'Chữ sau đọc thanh nhẹ. dōngxī là “đông và tây”.', '东西', '东西'],
  ['谢谢 đọc là?', ['xiè xie', 'xiè xiè', 'xié xie'], 'Chữ lặp lại phía sau thường đọc thanh nhẹ.', '谢谢', '谢谢'],
  ['我很好 thường đọc là?', ['wó hén hǎo', 'wǒ hěn hǎo', 'wǒ hén háo'], 'Ba thanh 3 liền: hai chữ đầu thường đọc thanh 2.', '我很好', '我很好'],
  ['一点儿 đọc là?', ['yì diǎnr', 'yī diǎn ér', 'yí diǎnr'], 'Âm cuốn lưỡi: thêm r vào cuối vần, đọc liền.', '一点儿', '一点儿'],
  ['哪儿 đọc là?', ['nǎr', 'nǎ ér', 'nà ér'], 'ér không đọc thành âm riêng, chỉ cong lưỡi ở cuối.', '哪儿', '哪儿'],
];
const BA_R = [['你好', 'ní hǎo', 'xin chào'], ['不是', 'bú shì', 'không phải'], ['一个', 'yí gè', 'một cái'], ['一起', 'yì qǐ', 'cùng nhau'], ['可以', 'ké yǐ', 'có thể'], ['不好', 'bù hǎo', 'không tốt'], ['一天', 'yì tiān', 'một ngày'], ['谢谢', 'xiè xie', 'cảm ơn'], ['一点儿', 'yì diǎnr', 'một chút']];

// chữ Hán
const RAD = [
  ['湖', '氵', ['冫', '木', '口'], 'hồ: bộ thuỷ (nước)'], ['烤', '火', ['土', '日', '木'], 'nướng: bộ hoả (lửa)'], ['桥', '木', ['禾', '扌', '米'], 'cầu: bộ mộc (cây, gỗ)'],
  ['踩', '⻊', ['扌', '木', '口'], 'giẫm: bộ túc (chân)'], ['铃', '钅', ['讠', '饣', '彳'], 'chuông: bộ kim (kim loại)'], ['饼', '饣', ['钅', '讠', '纟'], 'bánh: bộ thực (ăn)'],
  ['裙', '衤', ['礻', '扌', '口'], 'váy: bộ y (áo)'], ['狼', '犭', ['彳', '亻', '扌'], 'sói: bộ khuyển (thú)'], ['妈', '女', ['马', '口', '亻'], 'mẹ: bộ nữ'],
  ['吃', '口', ['乙', '亻', '日'], 'ăn: bộ khẩu (miệng)'], ['你', '亻', ['彳', '扌', '讠'], 'bạn: bộ nhân (người)'], ['说', '讠', ['钅', '饣', '口'], 'nói: bộ ngôn (lời nói)'],
  ['红', '纟', ['工', '钅', '扌'], 'đỏ: bộ mịch (sợi tơ)'], ['花', '艹', ['宀', '⺮', '亻'], 'hoa: bộ thảo (cỏ)'], ['家', '宀', ['冖', '穴', '艹'], 'nhà: bộ miên (mái nhà)'],
  ['冷', '冫', ['氵', '亻', '讠'], 'lạnh: bộ băng'], ['跑', '⻊', ['扌', '饣', '口'], 'chạy: bộ túc (chân)'], ['打', '扌', ['木', '亻', '讠'], 'đánh: bộ thủ (tay)'],
  ['忙', '忄', ['亻', '扌', '氵'], 'bận: bộ tâm (lòng)'], ['明', '日', ['月', '目', '口'], 'sáng: bộ nhật (mặt trời)'], ['看', '目', ['手', '日', '扌'], 'nhìn: bộ mục (mắt)'],
  ['礼', '礻', ['衤', '扌', '讠'], 'lễ: bộ thị (thần, lễ)'], ['河', '氵', ['冫', '口', '可'], 'sông: bộ thuỷ'], ['猫', '犭', ['艹', '田', '亻'], 'mèo: bộ khuyển'],
  ['饭', '饣', ['钅', '反', '讠'], 'cơm: bộ thực'], ['钱', '钅', ['饣', '讠', '戈'], 'tiền: bộ kim'], ['草', '艹', ['日', '十', '早'], 'cỏ: bộ thảo'],
];
const radMc = () => { const r = one(RAD), opts = sh([r[1], ...r[2]]); return { k: 'mc', q: 'Thám tử bộ thủ: chữ này thuộc bộ nào?', show: r[0], opts, a: opts.indexOf(r[1]), info: r[0] + ' · ' + r[3], optZh: true }; };
const STRUCTS = ['Độc thể', 'Trái – phải', 'Trên – dưới', 'Bao quanh', 'Nửa bao quanh', 'Trái – giữa – phải', 'Trên – giữa – dưới'];
const STR = [['人', 0], ['口', 0], ['中', 0], ['好', 1], ['妈', 1], ['你', 1], ['字', 2], ['男', 2], ['想', 2], ['国', 3], ['回', 3], ['问', 4], ['这', 4], ['同', 4], ['树', 5], ['谢', 5], ['意', 6], ['草', 2]];
const strMc = () => { const r = one(STR), right = STRUCTS[r[1]], opts = sh([right, ...take(STRUCTS.filter(x => x !== right), 3)]); return { k: 'mc', q: 'Chữ này có cấu trúc gì?', show: r[0], opts, a: opts.indexOf(right), info: r[0] + ' · ' + right }; };
const FORMS = ['Tượng hình', 'Chỉ sự', 'Hội ý', 'Hình thanh'];
const FRM = [['日', 0, 'vẽ mặt trời'], ['山', 0, 'vẽ ba ngọn núi'], ['木', 0, 'vẽ cái cây'], ['人', 0, 'vẽ người đứng'], ['上', 1, 'dấu chỉ phía trên'], ['下', 1, 'dấu chỉ phía dưới'], ['本', 1, 'dấu chỉ gốc cây'], ['休', 2, 'người dựa gốc cây: nghỉ'], ['林', 2, 'hai cây: rừng'], ['明', 2, 'mặt trời và mặt trăng: sáng'], ['好', 2, 'nữ và tử: tốt'], ['妈', 3, '女 chỉ nghĩa, 马 mǎ gợi âm'], ['饭', 3, '饣 chỉ nghĩa, 反 fǎn gợi âm'], ['跑', 3, '⻊ chỉ nghĩa, 包 bāo gợi âm'], ['吗', 3, '口 chỉ nghĩa, 马 mǎ gợi âm']];
const frmMc = () => { const r = one(FRM), opts = sh(FORMS.slice()); return { k: 'mc', q: 'Chữ này được tạo theo cách nào?', show: r[0], opts, a: opts.indexOf(FORMS[r[1]]), info: r[0] + ' · ' + FORMS[r[1]] + ': ' + r[2] }; };
const STK = [['口', 3], ['人', 2], ['大', 3], ['女', 3], ['木', 4], ['日', 4], ['月', 4], ['山', 3], ['中', 4], ['好', 6], ['你', 7], ['我', 7], ['十', 2], ['王', 4], ['小', 3], ['心', 4], ['水', 4], ['马', 3], ['子', 3], ['米', 6]];
const stkMc = () => { const r = one(STK), n = r[1], o = sh([n - 1, n + 1, n + 2, n - 2].filter(x => x > 0)).slice(0, 3); const opts = sh([n, ...o].map(String)); return { k: 'mc', q: 'Chữ này có mấy nét?', show: r[0], opts, a: opts.indexOf(String(n)), info: r[0] + ' có ' + n + ' nét.' }; };
const CT_MC = [
  ['Chữ 十 viết nét nào trước?', ['Nét ngang', 'Nét sổ'], 'Ngang trước, sổ sau.'],
  ['Chữ 八 viết nét nào trước?', ['Nét phẩy', 'Nét mác'], 'Phẩy trước, mác sau.'],
  ['Chữ 三 viết theo thứ tự nào?', ['Trên trước, dưới sau', 'Dưới trước, trên sau', 'Nét dài trước'], 'Trên trước, dưới sau.'],
  ['Chữ 妈 viết theo thứ tự nào?', ['Trái trước, phải sau', 'Phải trước, trái sau', 'Ở giữa trước'], 'Viết 女 trước rồi đến 马.'],
  ['Chữ 国 viết theo thứ tự nào?', ['Khung ngoài, phần trong, rồi đóng đáy', 'Phần trong trước rồi khung', 'Nét đáy trước tiên'], 'Vào nhà trước, đóng cửa sau.'],
  ['Chữ 小 viết nét nào trước?', ['Nét móc ở giữa', 'Chấm bên trái', 'Chấm bên phải'], 'Giữa trước, hai bên sau.'],
  ['Bộ 辶 trong chữ 这 viết khi nào?', ['Sau cùng', 'Đầu tiên', 'Ở giữa'], '辶 là ngoại lệ, viết sau cùng.'],
  ['Chữ 月 viết theo thứ tự nào?', ['Ngoài trước, trong sau', 'Trong trước, ngoài sau'], 'Khung ngoài trước rồi hai nét ngang bên trong.'],
  ['妈, 吗, 骂, 码 có chung phần gợi âm nào?', ['马', '女', '口', '石'], 'Đều đọc gần “ma”.'],
  ['清, 请, 晴, 情 có chung phần gợi âm nào?', ['青', '氵', '日', '月'], 'Đều đọc gần “qing”.'],
  ['饱, 跑, 抱, 泡 có chung phần gợi âm nào?', ['包', '饣', '⻊', '扌'], 'Đều đọc gần “bao”.'],
  ['房, 放, 访, 芳 có chung phần gợi âm nào?', ['方', '户', '攵', '艹'], 'Đều đọc gần “fang”.'],
  ['衤 và 礻 khác nhau thế nào?', ['衤 có 2 chấm, chỉ áo; 礻 có 1 chấm, chỉ thần, lễ', 'Hai bộ giống nhau', '衤 chỉ thần, 礻 chỉ áo'], 'Váy 裙 có 衤; lễ 礼 có 礻.'],
  ['氵 và 冫 khác nhau thế nào?', ['氵 ba chấm: nước; 冫 hai chấm: băng, lạnh', 'Giống nhau', '氵 là băng, 冫 là nước'], '河 sông, 冷 lạnh.'],
  ['Hơn bao nhiêu phần chữ Hán là chữ hình thanh?', ['Hơn 80%', 'Khoảng 10%', 'Khoảng 30%', '100%'], 'Vì vậy nhìn bộ thủ đoán được nghĩa, nhìn phần còn lại đoán được âm.'],
  ['人 đứng bên trái chữ viết thành?', ['亻', '入', '八', '彳'], '你, 他, 们, 休.'],
  ['水 đứng bên trái chữ viết thành?', ['氵', '冫', '水', '火'], '河, 海, 洗, 汤.'],
  ['言 (lời nói) đứng bên trái viết thành?', ['讠', '言', '冫', '亻'], '说, 话, 语, 请.'],
];
const TV_MC = [
  ['Ô tập viết 田字格 giúp gì?', ['Canh vị trí và tỉ lệ các nét', 'Để trang trí', 'Để đếm số chữ', 'Để viết nhanh hơn'], 'Đường kẻ giữa giúp chữ cân đối.'],
  ['Chữ trái – phải như 好, phần trái thường thế nào?', ['Hẹp hơn phần phải', 'Rộng hơn phần phải', 'Bằng đúng phần phải'], 'Bộ bên trái viết hẹp, nhường chỗ cho phần phải.'],
  ['女 đứng bên trái (好) thì nét ngang cuối đổi thành?', ['Nét hất', 'Nét chấm', 'Nét mác', 'Giữ nguyên'], 'Bên trái: ngang đổi thành hất: 好, 她.'],
  ['木 đứng bên trái (校) thì nét mác đổi thành?', ['Nét chấm', 'Nét hất', 'Nét ngang', 'Giữ nguyên'], 'Bên trái: mác đổi thành chấm: 校, 树.'],
  ['Học một chữ mới nên làm gì trước?', ['Đọc to theo phiên âm, xem nghĩa', 'Chép 50 lần ngay', 'Viết từ nét cuối', 'Bỏ qua thứ tự nét'], '5 bước: đọc to, hiểu nghĩa, nhìn bộ, xem thứ tự nét, viết 3–5 lần.'],
  ...CT_MC.slice(0, 8),
];
const DM_MC = [
  ['Gõ chữ ü bằng phím nào?', ['v', 'u', 'y', 'w'], '女 nǚ gõ nv, 绿色 gõ lvse.'],
  ['Gõ 女 (nǚ) thế nào?', ['nv', 'nu', 'nyu', 'nü'], 'ü gõ bằng v.'],
  ['Gõ 西安 (Xī’ān) để không ra 先 thế nào?', ["xi'an", 'xian', 'xi an'], "Dấu nháy ' tách âm tiết."],
  ['Khi gõ có cần gõ dấu thanh không?', ['Không, chỉ gõ chữ cái', 'Có, gõ số 1 đến 4', 'Có, gõ dấu như tiếng Việt'], 'Gõ pinyin không dấu rồi chọn chữ.'],
  ['Dấu chấm câu tiếng Trung là?', ['。', '.', '·', '°'], 'Dấu phẩy là ，, dấu hỏi là ？'],
  ['Gõ shi ra rất nhiều chữ (是 十 时 事). Cách nhanh nhất?', ['Gõ cả từ, ví dụ shijian ra 时间', 'Gõ lại nhiều lần', 'Gõ thêm số thanh', 'Gõ chữ in hoa'], 'Gõ cả từ thì máy đoán đúng hơn.'],
  ['Gõ tắt 你好 bằng chữ cái đầu là?', ['nh', 'nihao', 'nhao', 'ni'], 'Nhiều bàn phím hiểu chữ cái đầu: nh → 你好.'],
  ['Trên iPhone, bàn phím tiếng Trung tên là?', ['Tiếng Trung giản thể – Bính âm', 'Tiếng Việt Telex', 'Emoji', 'Tiếng Trung phồn thể – Chú âm'], 'Cài đặt → Cài đặt chung → Bàn phím → Thêm bàn phím mới.'],
];

// tập viết, đánh máy
const W30 = [
  ['妈妈', 'mā ma', 'mẹ'], ['你好', 'nǐ hǎo', 'xin chào'], ['谢谢', 'xiè xie', 'cảm ơn'], ['老师', 'lǎo shī', 'thầy cô'], ['学生', 'xué sheng', 'học sinh'],
  ['朋友', 'péng you', 'bạn bè'], ['孩子', 'hái zi', 'con, trẻ em'], ['名字', 'míng zi', 'tên'], ['汉语', 'hàn yǔ', 'tiếng Hán'], ['喜欢', 'xǐ huan', 'thích'],
  ['吃饭', 'chī fàn', 'ăn cơm'], ['喝水', 'hē shuǐ', 'uống nước'], ['喝茶', 'hē chá', 'uống trà'], ['苹果', 'píng guǒ', 'quả táo'], ['米饭', 'mǐ fàn', 'cơm'],
  ['明天', 'míng tiān', 'ngày mai'], ['时间', 'shí jiān', 'thời gian'], ['工作', 'gōng zuò', 'công việc'], ['休息', 'xiū xi', 'nghỉ ngơi'], ['回家', 'huí jiā', 'về nhà'],
  ['学校', 'xué xiào', 'trường học'], ['医院', 'yī yuàn', 'bệnh viện'], ['银行', 'yín háng', 'ngân hàng'], ['打车', 'dǎ chē', 'gọi taxi'], ['跑步', 'pǎo bù', 'chạy bộ'],
  ['手机', 'shǒu jī', 'điện thoại'], ['电脑', 'diàn nǎo', 'máy tính'], ['衣服', 'yī fu', 'quần áo'], ['看书', 'kàn shū', 'đọc sách'], ['睡觉', 'shuì jiào', 'ngủ'],
];
const CHAR_INFO = {};
for (const [h, p, v] of W30) { const ps = p.split(' '); [...h].forEach((c, i) => { if (!CHAR_INFO[c]) CHAR_INFO[c] = [c, ps[i], 'trong ' + h + ' (' + v + ')']; }); }
const CT_CH = [['人', 'rén', 'người'], ['大', 'dà', 'to'], ['木', 'mù', 'cây'], ['口', 'kǒu', 'miệng'], ['日', 'rì', 'mặt trời'], ['月', 'yuè', 'mặt trăng'], ['山', 'shān', 'núi'], ['好', 'hǎo', 'tốt'], ['休', 'xiū', 'nghỉ'], ['明', 'míng', 'sáng'], ['妈', 'mā', 'mẹ'], ['林', 'lín', 'rừng'], ['十', 'shí', 'số 10'], ['中', 'zhōng', 'giữa'], ['小', 'xiǎo', 'nhỏ'], ['国', 'guó', 'nước']];
const TV_CH = Object.values(CHAR_INFO);
const TYPE_W = [
  ...W30,
  ['女', 'nǚ', 'nữ'], ['绿色', 'lǜ sè', 'màu xanh lá'], ['旅游', 'lǚ yóu', 'du lịch'], ['十', 'shí', 'số 10'], ['是', 'shì', 'là'],
];
const TYPE_S = [
  { segs: [['我', 'wǒ'], ['喝茶', 'hē chá']], full: '我喝茶。', v: 'Tôi uống trà.' },
  { segs: [['你', 'nǐ'], ['好', 'hǎo'], ['吗', 'ma']], full: '你好吗？', v: 'Bạn khoẻ không?' },
  { segs: [['我', 'wǒ'], ['喜欢', 'xǐ huan'], ['看书', 'kàn shū']], full: '我喜欢看书。', v: 'Tôi thích đọc sách.' },
  { segs: [['明天', 'míng tiān'], ['你', 'nǐ'], ['有', 'yǒu'], ['时间', 'shí jiān'], ['吗', 'ma']], full: '明天你有时间吗？', v: 'Ngày mai bạn có thời gian không?' },
  { segs: [['我', 'wǒ'], ['每天', 'měi tiān'], ['送', 'sòng'], ['孩子', 'hái zi'], ['去', 'qù'], ['学校', 'xué xiào']], full: '我每天送孩子去学校。', v: 'Mỗi ngày tôi đưa con đến trường.' },
  { segs: [['妈妈', 'mā ma'], ['在', 'zài'], ['医院', 'yī yuàn'], ['工作', 'gōng zuò']], full: '妈妈在医院工作。', v: 'Mẹ làm việc ở bệnh viện.' },
];
// homophones shown as extra candidates in the typing game
const HOMO = { shi: '是十时事市室识实视试', ma: '吗妈马码骂麻', wo: '我握窝卧', ni: '你呢泥拟', hao: '好号毫豪', you: '有又右油友', qu: '去区取趣曲', zai: '在再载灾', song: '送宋松颂', nv: '女', yi: '一以意衣已医', ta: '他她它塔', de: '的得地德' };

// ---------- Luyện đọc phiên âm (from the class worksheets) ----------
const LD1 = [
  [['bā', 'pā', 'fā'], 0, '八', 'số 8'], [['dà', 'tà', 'nà'], 0, '大', 'to, lớn'], [['nǐ', 'lǐ', 'mǐ'], 0, '你', 'bạn'],
  [['gē', 'kē', 'hē'], 2, '喝', 'uống'], [['jī', 'qī', 'xī'], 1, '七', 'số 7'], [['zhī', 'chī', 'shī'], 1, '吃', 'ăn'],
  [['zì', 'cì', 'sì'], 2, '四', 'số 4'], [['zhū', 'zū', 'chū'], 0, '猪', 'con lợn'], [['shān', 'shāng', 'shēn'], 0, '山', 'núi'],
  [['fēn', 'fēng', 'fāng'], 1, '风', 'gió'], [['qián', 'qiáng', 'qíng'], 0, '钱', 'tiền'], [['yú', 'yóu', 'yí'], 0, '鱼', 'cá'],
  [['táo', 'tóu', 'tú'], 1, '头', 'đầu'], [['mā', 'má', 'mǎ'], 2, '马', 'con ngựa'], [['shū', 'shǔ', 'shù'], 0, '书', 'sách'],
];
const ld1Item = r => { const right = r[0][r[1]], opts = sh(r[0]); return { k: 'pick', q: 'Nghe và chọn âm tiết cô đọc', say: r[2], opts, a: opts.indexOf(right), info: r[2] + ' · ' + right + ' · ' + r[3] }; };
const LD2 = [
  ['☕', 'cái cốc', '_ēi', '杯', 'bēi', 'b', ['p', 'm']], ['🍾', 'cái chai', '_íng', '瓶', 'píng', 'p', ['b', 'm']], ['🐴', 'con ngựa', '_ǎ', '马', 'mǎ', 'm', ['n', 'f']],
  ['🍚', 'cơm', '_àn', '饭', 'fàn', 'f', ['h', 'p']], ['🐰', 'con thỏ', '_ù', '兔', 'tù', 't', ['d', 'l']], ['🐮', 'con bò', '_iú', '牛', 'niú', 'n', ['l', 'm']],
  ['🐶', 'con chó', '_ǒu', '狗', 'gǒu', 'g', ['k', 'h']], ['🌸', 'bông hoa', '_uā', '花', 'huā', 'h', ['f', 'k']], ['🐔', 'con gà', '_ī', '鸡', 'jī', 'j', ['q', 'x']],
  ['⚽', 'quả bóng', '_iú', '球', 'qiú', 'q', ['j', 'x']], ['🐻', 'con gấu', '_ióng', '熊', 'xióng', 'x', ['q', 'j']], ['🐷', 'con lợn', '_ū', '猪', 'zhū', 'zh', ['z', 'ch']],
  ['🚗', 'xe ô tô', '_ē', '车', 'chē', 'ch', ['c', 'sh']], ['📖', 'quyển sách', '_ū', '书', 'shū', 'sh', ['s', 'x']], ['☂️', 'cái ô', '_ǎn', '伞', 'sǎn', 's', ['sh', 'c']],
];
const LD3 = [
  ['🐱', 'con mèo', 'm_', '猫', 'māo', 'āo', ['ōu', 'ō']], ['🥚', 'quả trứng', 'd_', '蛋', 'dàn', 'àn', ['àng', 'ān']], ['💡', 'bóng đèn', 'd_', '灯', 'dēng', 'ēng', ['ēn', 'āng']],
  ['🍬', 'kẹo', 't_', '糖', 'táng', 'áng', ['án', 'óng']], ['🐉', 'con rồng', 'l_', '龙', 'lóng', 'óng', ['éng', 'ǒng']], ['🥢', 'đôi đũa', 'k_', '筷', 'kuài', 'uài', ['ài', 'uì']],
  ['🍊', 'quả quýt', 'j_', '橘', 'jú', 'ú', ['ǘ', 'ǔ']], ['❄️', 'tuyết', 'x_', '雪', 'xuě', 'uě', ['üě', 'iě']], ['⭐', 'ngôi sao', 'x_', '星', 'xīng', 'īng', ['īn', 'iāng']],
  ['🚢', 'con thuyền', 'ch_', '船', 'chuán', 'uán', ['uáng', 'án']], ['🛏️', 'cái giường', 'ch_', '床', 'chuáng', 'uáng', ['uán', 'áng']], ['💧', 'nước', 'sh_', '水', 'shuǐ', 'uǐ', ['ǔi', 'uěi']],
  ['☀️', 'mặt trời', 'r_', '日', 'rì', 'ì', ['ī', 'è']], ['🥬', 'rau', 'c_', '菜', 'cài', 'ài', ['èi', 'à']], ['👟', 'đôi giày', 'x_', '鞋', 'xié', 'ié', ['üé', 'iè']],
];
const LD_NOTE = { '橘': 'Sau j, q, x thì ü viết thành u (bỏ hai chấm).', '雪': 'Sau j, q, x thì ü viết thành u (bỏ hai chấm).', '水': 'uei viết gọn thành ui, dấu đặt trên i.', '牛': 'iou viết gọn thành iu, dấu đặt trên u.', '球': 'iou viết gọn thành iu, dấu đặt trên u.' };
const fillItem = (r, what) => {
  const opts = sh([r[5], ...r[6]]);
  return { k: 'mc', q: what === 'tm' ? 'Nghe và điền thanh mẫu còn thiếu' : 'Nghe và điền vận mẫu (có dấu thanh)', emoji: r[0], show: r[2].replace('_', '＿'), sub: r[1], say: r[3], autoSay: true, opts, a: opts.indexOf(r[5]), info: r[3] + ' · ' + r[4] + ' · ' + r[1] + (LD_NOTE[r[3]] ? '. ' + LD_NOTE[r[3]] : '') };
};
const POEMS = [
  { id: 'p1', zh: '静夜思', py: 'Jìng yè sī', hv: 'Tĩnh dạ tứ', vt: 'Nỗi nhớ trong đêm yên tĩnh', au: '李白 · Lý Bạch',
    l: [['床前明月光', 'chuáng qián míng yuè guāng'], ['疑是地上霜', 'yí shì dì shàng shuāng'], ['举头望明月', 'jǔ tóu wàng míng yuè'], ['低头思故乡', 'dī tóu sī gù xiāng']],
    hvl: ['Sàng tiền minh nguyệt quang,', 'Nghi thị địa thượng sương.', 'Cử đầu vọng minh nguyệt,', 'Đê đầu tư cố hương.'],
    vi: ['Trước giường ánh trăng sáng,', 'Ngỡ là sương phủ trên mặt đất.', 'Ngẩng đầu ngắm vầng trăng sáng,', 'Cúi đầu lòng nhớ quê nhà.'],
    note: 'Bài thơ thuộc lòng đầu tiên của hầu hết trẻ em Trung Quốc. Ghi nhớ: 明月 (trăng sáng), 故乡 (quê hương).' },
  { id: 'p2', zh: '春晓', py: 'Chūn xiǎo', hv: 'Xuân hiểu', vt: 'Buổi sớm mùa xuân', au: '孟浩然 · Mạnh Hạo Nhiên',
    l: [['春眠不觉晓', 'chūn mián bù jué xiǎo'], ['处处闻啼鸟', 'chù chù wén tí niǎo'], ['夜来风雨声', 'yè lái fēng yǔ shēng'], ['花落知多少', 'huā luò zhī duō shǎo']],
    hvl: ['Xuân miên bất giác hiểu,', 'Xứ xứ văn đề điểu.', 'Dạ lai phong vũ thanh,', 'Hoa lạc tri đa thiểu.'],
    vi: ['Giấc xuân say, chẳng hay trời đã sáng,', 'Khắp nơi vang tiếng chim hót.', 'Đêm qua nghe tiếng gió mưa,', 'Chẳng biết hoa rụng nhiều hay ít.'],
    note: 'Ghi nhớ: 处处 (khắp nơi), 多少 (bao nhiêu), từ dùng hằng ngày trong tiếng Trung hiện đại.' },
  { id: 'p3', zh: '登鹳雀楼', py: 'Dēng Guànquè lóu', hv: 'Đăng Quán Tước lâu', vt: 'Lên lầu Quán Tước', au: '王之涣 · Vương Chi Hoán',
    l: [['白日依山尽', 'bái rì yī shān jìn'], ['黄河入海流', 'huáng hé rù hǎi liú'], ['欲穷千里目', 'yù qióng qiān lǐ mù'], ['更上一层楼', 'gèng shàng yì céng lóu']],
    hvl: ['Bạch nhật y sơn tận,', 'Hoàng Hà nhập hải lưu.', 'Dục cùng thiên lý mục,', 'Cánh thướng nhất tằng lâu.'],
    vi: ['Mặt trời tựa núi khuất dần,', 'Sông Hoàng Hà chảy ra biển lớn.', 'Muốn phóng tầm mắt xa nghìn dặm,', 'Hãy bước lên thêm một tầng lầu.'],
    note: 'Câu 更上一层楼 nay thành thành ngữ “tiến thêm một bước”, hay dùng để chúc nhau tiến bộ.' },
  { id: 'p4', zh: '悯农', py: 'Mǐn nóng', hv: 'Mẫn nông', vt: 'Thương người nông dân', au: '李绅 · Lý Thân',
    l: [['锄禾日当午', 'chú hé rì dāng wǔ'], ['汗滴禾下土', 'hàn dī hé xià tǔ'], ['谁知盘中餐', 'shéi zhī pán zhōng cān'], ['粒粒皆辛苦', 'lì lì jiē xīn kǔ']],
    hvl: ['Sừ hoà nhật đương ngọ,', 'Hãn trích hoà hạ thổ.', 'Thuỳ tri bàn trung xan,', 'Lạp lạp giai tân khổ.'],
    vi: ['Giữa trưa nắng vẫn làm cỏ lúa,', 'Mồ hôi nhỏ xuống đất dưới gốc lúa.', 'Ai hay bữa cơm trong mâm,', 'Mỗi hạt đều thấm bao vất vả.'],
    note: 'Bố mẹ Trung Quốc hay dùng bài thơ này để dạy con quý trọng đồ ăn. Ghi nhớ: 辛苦 (vất vả).' },
  { id: 'p5', zh: '咏鹅', py: 'Yǒng é', hv: 'Vịnh nga', vt: 'Vịnh con ngỗng', au: '骆宾王 · Lạc Tân Vương',
    l: [['鹅鹅鹅', 'é é é'], ['曲项向天歌', 'qū xiàng xiàng tiān gē'], ['白毛浮绿水', 'bái máo fú lǜ shuǐ'], ['红掌拨清波', 'hóng zhǎng bō qīng bō']],
    hvl: ['Nga nga nga,', 'Khúc hạng hướng thiên ca.', 'Bạch mao phù lục thuỷ,', 'Hồng chưởng bát thanh ba.'],
    vi: ['Ngỗng, ngỗng, ngỗng,', 'Cong cổ hướng trời cất tiếng ca.', 'Lông trắng nổi trên làn nước biếc,', 'Chân hồng khua động sóng trong.'],
    note: 'Tương truyền tác giả viết bài này khi mới 7 tuổi. Ôn màu sắc: 白 (trắng), 绿 (xanh lá), 红 (đỏ).' },
];
const POEM_LINES = POEMS.flatMap(p => p.l.map((x, i) => [x[0], x[1], p.vi[i]]));
const EXTRA_S = [['我每天送孩子去学校。', 'wǒ měi tiān sòng hái zi qù xué xiào', 'Mỗi ngày tôi đưa con đến trường.'], ['明天你有时间吗？', 'míng tiān nǐ yǒu shí jiān ma', 'Ngày mai bạn có thời gian không?']];

// ---------- bài tập không cần nghe (phần đọc - nghe đang tạm tắt) ----------
const AUDIO = false;
const INITS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's'];
// tách âm tiết có dấu: {s, ini, fin, t (0 là thanh nhẹ)}
function syl(s) {
  let t = 0, base = '';
  for (const c of s) { if (FL[c]) { base += FL[c][0]; t = FL[c][1] + 1; } else base += c; }
  const ini = INITS.find(i => base.startsWith(i)) || '';
  return { s, base, ini, fin: base.slice(ini.length), t };
}
const SYLS = (() => {
  const m = new Map();
  const add = p => String(p).split(/\s+/).forEach(x => { if (/^[a-zü]*[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ][a-zü]*$/.test(x) && !m.has(x)) m.set(x, syl(x)); });
  [TM_G, VM_G, TD_G].forEach(gs => gs.forEach(g => g.forEach(x => add(x[0]))));
  [SYL1, WORDS2, TD_W].forEach(ws => ws.forEach(w => add(w[1])));
  return [...m.values()];
})();
const ASP = { b: 'p', d: 't', g: 'k', j: 'q', zh: 'ch', z: 'c' };
const UNASP = Object.fromEntries(Object.entries(ASP).map(([a, b]) => [b, a]));
const isUu = x => (['j', 'q', 'x'].includes(x.ini) || x.base.startsWith('yu')) && x.fin.replace(/^y/, '').startsWith('u');
// chọn 1 âm tiết đúng điều kiện + 3 âm tiết không đúng
function oddOne(q, good, bad, info) {
  const g = SYLS.filter(good), b = SYLS.filter(bad);
  const right = one(g), opts = sh([right.s, ...take(b, 3).map(x => x.s)]);
  return { k: 'mc', q, opts, a: opts.indexOf(right.s), info: info(right) };
}
const pickAsp = () => oddOne('Âm tiết nào có thanh mẫu bật hơi?', x => UNASP[x.ini], x => ASP[x.ini],
  x => `**${x.s}**: ${x.ini} là âm bật hơi, đi cặp với ${UNASP[x.ini]} (không bật hơi).`);
const pickUnasp = () => oddOne('Âm tiết nào có thanh mẫu KHÔNG bật hơi?', x => ASP[x.ini], x => UNASP[x.ini],
  x => `**${x.s}**: ${x.ini} không bật hơi, đọc nhẹ và gọn. Bản bật hơi của nó là ${ASP[x.ini]}.`);
const pickRetro = () => oddOne('Âm tiết nào phải cong lưỡi (uốn lưỡi) khi đọc?', x => ['zh', 'ch', 'sh', 'r'].includes(x.ini), x => ['z', 'c', 's', 'j', 'q', 'x'].includes(x.ini),
  x => `**${x.s}**: ${x.ini} thuộc nhóm uốn lưỡi zh ch sh r.`);
const pickFlat = () => oddOne('Âm tiết nào đọc với đầu lưỡi phẳng, tì sau răng cửa trên?', x => ['z', 'c', 's'].includes(x.ini), x => ['zh', 'ch', 'sh', 'j', 'q', 'x'].includes(x.ini),
  x => `**${x.s}**: ${x.ini} thuộc nhóm z c s, lưỡi phẳng, không cong.`);
const pickU = () => oddOne('Âm tiết nào có chữ u thật ra là ü (phải chu môi, lưỡi như i)?', isUu, x => /u/.test(x.fin) && !isUu(x) && !/ü/.test(x.fin),
  x => `**${x.s}**: sau ${x.ini || 'y'} thì ü được viết thành u.`);
const pickI = () => oddOne('Âm tiết nào có chữ i KHÔNG đọc là “i”?', x => x.fin === 'i' && ['zh', 'ch', 'sh', 'r', 'z', 'c', 's'].includes(x.ini), x => /^i/.test(x.fin) && !['zh', 'ch', 'sh', 'r', 'z', 'c', 's'].includes(x.ini),
  x => `**${x.s}**: sau ${x.ini} là “i đặc biệt”, giữ lưỡi và kéo dài, nghe gần “ư”.`);
const pickIe = () => oddOne('Âm tiết nào có chữ e đọc gần “ê”?', x => x.fin.endsWith('ie') || (x.fin.endsWith('ue') && isUu(x)), x => /^(e|en|eng)$/.test(x.fin),
  x => `**${x.s}**: sau i hoặc ü, chữ e đọc gần ê.`);
const pickIan = () => oddOne('Âm tiết nào có chữ a đọc gần “ê” (vần ian, üan)?', x => /ian$/.test(x.fin) || (/uan$/.test(x.fin) && isUu(x)), x => /^(an|ang|iang|ao|a)$/.test(x.fin),
  x => `**${x.s}**: ian đọc gần “iên”, üan đọc gần “uyên”.`);
const aspPair = () => {
  const [u, a] = one(Object.entries(ASP)), rev = Math.random() < .5;
  const right = rev ? u : a, ask = rev ? a : u;
  const pool = ['b', 'p', 'd', 't', 'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch', 'sh', 'z', 'c', 's', 'f'].filter(x => x !== right && x !== ask);
  const opts = sh([right, ...take(pool, 3)]);
  return { k: 'mc', q: rev ? `${ask} là âm bật hơi. Âm không bật hơi cùng cặp là?` : `${ask} không bật hơi. Âm bật hơi cùng cặp là?`, show: ask, opts, a: opts.indexOf(right), info: `Cặp **${u} – ${a}**: cùng chỗ đặt lưỡi, chỉ khác luồng hơi.` };
};
const PLACE = [
  [['b', 'p', 'm'], 'Hai môi'], [['f'], 'Răng trên chạm môi dưới'], [['d', 't', 'n', 'l'], 'Đầu lưỡi chạm lợi trên'],
  [['g', 'k', 'h'], 'Cuống lưỡi nâng lên'], [['j', 'q', 'x'], 'Mặt lưỡi áp vòm cứng, đầu lưỡi tì răng dưới'],
  [['zh', 'ch', 'sh', 'r'], 'Đầu lưỡi cong lên phía vòm'], [['z', 'c', 's'], 'Đầu lưỡi phẳng, tì sau răng cửa trên'],
];
const placeItem = () => {
  const [ins, right] = one(PLACE), i = one(ins), opts = sh([right, ...take(PLACE.filter(p => p[1] !== right).map(p => p[1]), 3)]);
  return { k: 'mc', q: `Khi đọc ${i}, đặt lưỡi hoặc môi ở đâu?`, show: i, opts, a: opts.indexOf(right), info: `Nhóm **${ins.join(' ')}**: ${right.toLowerCase()}.` };
};
const TNAME = ['thanh nhẹ', 'thanh 1', 'thanh 2', 'thanh 3', 'thanh 4'];
const twoSyl = () => [...TD_W, ...WORDS2].filter(w => w[1].split(' ').length === 2);
const toneOf = () => {
  const w = one(twoSyl()), ps = w[1].split(' '), i = Math.floor(Math.random() * 2), t = syl(ps[i]).t;
  const opts = TNAME.slice(1).concat(t === 0 ? ['thanh nhẹ'] : []).map(x => x[0].toUpperCase() + x.slice(1));
  const o = t === 0 ? sh(take(opts.slice(0, 4), 3).concat('Thanh nhẹ')) : opts.slice(0, 4);
  const right = TNAME[t][0].toUpperCase() + TNAME[t].slice(1);
  return { k: 'mc', q: `Trong ${w[0]} ${w[1]}, chữ ${[...w[0]][i]} mang thanh mấy?`, show: w[0], sub: w[1], opts: o, a: o.indexOf(right), info: `${[...w[0]][i]} ${ps[i]}: ${TNAME[t]}.` };
};
const comboStr = ts => ts.map(t => t ? String(t) : 'nhẹ').join(' + ');
const comboItem = () => {
  const w = one(twoSyl()), ts = w[1].split(' ').map(x => syl(x).t), right = comboStr(ts), out = new Set([right]);
  for (let k = 0; k < 40 && out.size < 4; k++) { const a = ts.slice(), i = Math.floor(Math.random() * 2); a[i] = 1 + Math.floor(Math.random() * 4); out.add(comboStr(a)); }
  const opts = sh([...out]);
  return { k: 'mc', q: 'Từ này có tổ hợp thanh nào?', show: w[0], sub: w[1] + ' · ' + w[2], opts, a: opts.indexOf(right), info: `${w[0]} ${w[1]}: ${right}.` };
};

// ---------- Luyện đọc phiên âm: clip đọc theo kiểu duet ----------
// mỗi dòng: [chữ Hán, phiên âm, nghĩa hoặc ghi chú, âm Hán Việt (thơ)]
const CLIPS = [
  { id: 'c1', name: 'Vần đơn và bốn thanh', zh: '单韵母', sum: 'a o e i u ü với 4 thanh', tip: 'Mỗi dòng là một vần đọc đủ 4 thanh. Vẽ đường thanh bằng tay khi đọc.',
    lines: [['', 'ā á ǎ à', 'a: mở miệng to'], ['', 'ō ó ǒ ò', 'o: tròn môi'], ['', 'ē é ě è', 'e: lưỡi lùi sau, môi không tròn'], ['', 'ī í ǐ ì', 'i: môi dẹt như cười'], ['', 'ū ú ǔ ù', 'u: chu môi tròn'], ['', 'ǖ ǘ ǚ ǜ', 'ü: lưỡi như i, môi như u']],
    ex: () => [pickU(), pickIe(), ...mcFrom(VM_MC.slice(0, 6), 3), ...mcFrom(TD_MC.slice(0, 4), 3)] },
  { id: 'c2', name: 'Thanh mẫu theo nhóm', zh: '声母', sum: '21 thanh mẫu, đọc theo hàng', tip: 'Đọc theo hàng như trẻ em Trung Quốc học. Chú ý cặp bật hơi và nhóm uốn lưỡi.',
    lines: [['', 'bō pō mō fō', 'Hai môi, môi răng'], ['', 'dē tē nē lē', 'Đầu lưỡi giữa'], ['', 'gē kē hē', 'Cuống lưỡi'], ['', 'jī qī xī', 'Mặt lưỡi, đầu lưỡi tì răng dưới'], ['', 'zhī chī shī rī', 'Uốn lưỡi'], ['', 'zī cī sī', 'Đầu lưỡi phẳng sau răng trên']],
    ex: () => [pickAsp(), pickUnasp(), aspPair(), pickRetro(), pickFlat(), placeItem(), placeItem(), ...mcFrom(TM_MC, 3)] },
  { id: 'c3', name: 'Bật hơi hay không', zh: '送气不送气', sum: '6 cặp b-p, d-t, g-k, j-q, zh-ch, z-c', tip: 'Cầm tờ giấy trước miệng. Chữ thứ hai mỗi dòng phải làm giấy rung.',
    lines: [['爸 · 怕', 'bà · pà', 'bố · sợ'], ['肚 · 兔', 'dù · tù', 'bụng · thỏ'], ['哥 · 科', 'gē · kē', 'anh trai · khoa'], ['鸡 · 七', 'jī · qī', 'con gà · số 7'], ['知 · 吃', 'zhī · chī', 'biết · ăn'], ['字 · 次', 'zì · cì', 'chữ · lần']] },
  { id: 'c4', name: 'Lưỡi phẳng, lưỡi cong', zh: '平舌翘舌', sum: 'z c s và zh ch sh r', tip: 'Chữ đầu mỗi dòng để lưỡi phẳng, chữ sau cong lưỡi lên.',
    lines: [['三 · 山', 'sān · shān', 'số 3 · núi'], ['早 · 找', 'zǎo · zhǎo', 'sớm · tìm'], ['擦 · 插', 'cā · chā', 'lau · cắm'], ['四 · 是', 'sì · shì', 'số 4 · là'], ['草 · 吵', 'cǎo · chǎo', 'cỏ · ồn'], ['日 · 热 · 人', 'rì · rè · rén', 'mặt trời · nóng · người']] },
  { id: 'c5', name: 'Vần -n hay -ng', zh: '前鼻音后鼻音', sum: 'an ang, en eng, in ing, ian iang', tip: 'Chữ đầu kết thúc bằng đầu lưỡi chạm lợi trên, chữ sau bằng cuống lưỡi.',
    lines: [['帆 · 方', 'fān · fāng', 'buồm · vuông'], ['分 · 风', 'fēn · fēng', 'phút · gió'], ['心 · 星', 'xīn · xīng', 'tim · sao'], ['先 · 香', 'xiān · xiāng', 'trước · thơm'], ['船 · 床', 'chuán · chuáng', 'thuyền · giường'], ['金 · 京', 'jīn · jīng', 'vàng · kinh đô']] },
  { id: 'c6', name: 'Bốn thanh', zh: '四声', sum: 'Một âm đọc đủ 4 thanh', tip: 'Thanh 1 giữ cao, thanh 2 đi lên, thanh 3 xuống thấp, thanh 4 rơi mạnh.',
    lines: [['妈 麻 马 骂', 'mā má mǎ mà', 'mẹ · tê · ngựa · mắng'], ['八 拔 把 爸', 'bā bá bǎ bà', 'số 8 · nhổ · cầm · bố'], ['汤 糖 躺 烫', 'tāng táng tǎng tàng', 'canh · đường · nằm · bỏng'], ['诗 十 史 是', 'shī shí shǐ shì', 'thơ · số 10 · sử · là'], ['衣 姨 椅 亿', 'yī yí yǐ yì', 'áo · dì · ghế · trăm triệu'], ['妈妈骑马，马慢，妈妈骂马。', 'māma qí mǎ, mǎ màn, māma mà mǎ', 'Mẹ cưỡi ngựa, ngựa chậm, mẹ mắng ngựa.']] },
  { id: 'c7', name: 'Từ hai âm tiết', zh: '双音节词', sum: 'Các cặp thanh hay gặp', tip: 'Đọc liền hai chữ như một từ. Dòng cuối có thanh nhẹ ở chữ sau.',
    lines: [['飞机 · 中国 · 喝水 · 天气', 'fēijī · zhōngguó · hē shuǐ · tiānqì', 'máy bay · Trung Quốc · uống nước · thời tiết'], ['明天 · 银行 · 苹果 · 学校', 'míngtiān · yínháng · píngguǒ · xuéxiào', 'ngày mai · ngân hàng · quả táo · trường học'], ['老师 · 女儿 · 米饭', 'lǎoshī · nǚ’ér · mǐfàn', 'thầy cô · con gái · cơm'], ['汽车 · 大学 · 电脑 · 睡觉', 'qìchē · dàxué · diànnǎo · shuìjiào', 'ô tô · đại học · máy tính · ngủ'], ['妈妈 · 朋友 · 喜欢 · 谢谢', 'māma · péngyou · xǐhuan · xièxie', 'mẹ · bạn bè · thích · cảm ơn']] },
  { id: 'c8', name: 'Biến âm', zh: '变调', sum: 'Phiên âm ghi theo cách đọc thực tế', tip: 'Phiên âm trong clip này ghi đúng như khi đọc, đã đổi thanh.',
    lines: [['你好 · 可以 · 很好', 'ní hǎo · ké yǐ · hén hǎo', '3 + 3: chữ trước đọc thanh 2'], ['我很好', 'wó hén hǎo', 'Tôi rất khoẻ.'], ['不是 · 不去 · 不对', 'bú shì · bú qù · bú duì', '不 trước thanh 4 đọc bú'], ['不吃 · 不来 · 不好', 'bù chī · bù lái · bù hǎo', '不 trước thanh 1, 2, 3 đọc bù'], ['一个 · 一样', 'yí gè · yí yàng', '一 trước thanh 4 đọc yí'], ['一天 · 一年 · 一起', 'yì tiān · yì nián · yì qǐ', '一 trước thanh 1, 2, 3 đọc yì'], ['一点儿 · 哪儿 · 这儿', 'yì diǎnr · nǎr · zhèr', 'Âm cuốn lưỡi']],
    ex: () => mcFrom(BA_MC, 10) },
  { id: 'c9', name: 'Câu chào hỏi', zh: '日常用语', sum: 'Những câu dùng hằng ngày', tip: 'Đọc cả câu liền mạch, nhớ biến âm ở 你好 và 不客气.',
    lines: [['你好！', 'nǐ hǎo', 'Xin chào!'], ['你叫什么名字？', 'nǐ jiào shénme míngzi', 'Bạn tên là gì?'], ['我是越南人。', 'wǒ shì Yuènán rén', 'Tôi là người Việt Nam.'], ['谢谢你！', 'xièxie nǐ', 'Cảm ơn bạn!'], ['不客气。', 'bú kèqi', 'Không có gì.'], ['明天见！', 'míngtiān jiàn', 'Mai gặp lại!'], ['我每天送孩子去学校。', 'wǒ měi tiān sòng háizi qù xuéxiào', 'Mỗi ngày tôi đưa con đến trường.']] },
  ...POEMS.map((p, i) => ({ id: 'c' + (10 + i), name: p.hv, zh: p.zh, sum: p.vt + ' · ' + p.au.split(' · ')[1], tip: p.note, poem: p,
    lines: p.l.map((x, k) => [x[0], x[1], p.vi[k], p.hvl[k]]) })),
];
// bài kiểm tra mặc định: chọn phiên âm đúng của từng dòng
function clipEx(c) {
  if (c.ex) return c.ex();
  const ls = c.lines.filter(l => l[0] && [...l[1]].some(ch => FL[ch]));
  const items = sh(ls).slice(0, 8).map(l => {
    const vars = toneVars(l[1], 3), opts = sh([l[1], ...vars]);
    return { k: 'mc', q: 'Chọn phiên âm đúng', show: l[0], sub: l[2], opts, a: opts.indexOf(l[1]), info: l[0] + ' · ' + l[1] };
  });
  const tl = ls.map(lineTone).filter(Boolean);
  while (items.length < 8 && tl.length) items.push(lineTone(one(ls)) || comboItem());
  return items.length >= 6 ? items : items.concat(Array.from({ length: 8 - items.length }, comboItem));
}
// hỏi thanh điệu của một chữ trong dòng (khi số chữ khớp số âm tiết)
function lineTone(l) {
  const hz = [...l[0]].filter(c => /[㐀-鿿]/.test(c)), py = l[1].replace(/[,.!?，。]/g, ' ').split(/\s+/).filter(x => x && x !== '·');
  if (!hz.length || hz.length !== py.length) return null;
  const i = Math.floor(Math.random() * hz.length), t = syl(py[i]).t;
  const names = ['Thanh nhẹ', 'Thanh 1', 'Thanh 2', 'Thanh 3', 'Thanh 4'], opts = t ? names.slice(1) : sh(take(names.slice(1), 3).concat(names[0]));
  return { k: 'mc', q: `Trong dòng này, chữ ${hz[i]} mang thanh mấy?`, show: l[0], sub: l[1], opts, a: opts.indexOf(names[t]), info: `${hz[i]} ${py[i]}: ${names[t].toLowerCase()}.` };
}

// ---------- theory slides ----------
// slide: {t: title, l: [lines, **bold**], g: [[pinyin, hanzi, note]] tap to hear}
const UNITS = {
  tm: { name: 'Thanh mẫu', zh: '声母', sum: '21 phụ âm đầu, bật hơi và không bật hơi', speed: true,
    th: [
      { t: 'Một âm tiết có 3 phần', l: ['Âm tiết = **thanh mẫu** (phụ âm đầu) + **vận mẫu** (vần) + **thanh điệu**.', 'Ví dụ: 妈 mā = m + a + thanh 1.', 'Tiếng Trung có **21 thanh mẫu**. y và w chỉ là cách viết, không tính.', 'Pinyin dùng chữ cái Latinh nhưng **không đọc theo tiếng Việt**: b, d, g, z, c, x, q, r, h đều đọc khác. Học lại từng chữ như học một bảng ký hiệu mới.'], g: [['mā', '妈', 'm + a'], ['hǎo', '好', 'h + ao'], ['zhōng', '中', 'zh + ong']] },
      { t: 'Chìa khoá: bật hơi hay không', l: ['Tiếng Việt phân biệt b/p, đ/t bằng **rung dây thanh**. Tiếng Trung phân biệt bằng **luồng hơi**.', '6 cặp: **b–p, d–t, g–k, j–q, zh–ch, z–c**. Âm đứng trước không bật hơi, âm sau bật hơi mạnh.', 'Cả 12 âm này đều **không rung dây thanh**. Vì vậy b, d, g không đọc nặng như b, đ, g tiếng Việt.', 'Tự kiểm tra: để tờ giấy cách miệng 3 cm. Đọc pā thì giấy rung mạnh, bā thì gần như không rung.'], g: [['bā', '八', 'không bật'], ['pā', '趴', 'bật hơi'], ['dà', '大', 'không bật'], ['tā', '他', 'bật hơi']] },
      { t: 'Âm môi: b p m f', l: ['**b**: hai môi khép rồi mở nhẹ, gần **p** trong “pin” tiếng Việt. Không đọc thành “b” nặng.', '**p**: như b nhưng bật một luồng hơi mạnh. Tiếng Việt không có âm này.', '**m**: như m tiếng Việt.', '**f**: răng trên chạm nhẹ môi dưới, như **ph** tiếng Việt.'], g: [['bà', '爸', 'bố'], ['pǎo', '跑', 'chạy'], ['mā', '妈', 'mẹ'], ['fēi', '飞', 'bay']] },
      { t: 'Đầu lưỡi giữa: d t n l', l: ['**d**: đầu lưỡi chạm lợi trên, không bật hơi, gần **t** tiếng Việt (“tôi”).', '**t**: bật hơi, giống **th** tiếng Việt (“thơ”).', '**n**, **l**: như tiếng Việt. n có hơi ra mũi; l hơi đi hai bên lưỡi.', 'Ai quen lẫn n/l khi nói tiếng Việt thì luyện kỹ cặp 男 nán – 蓝 lán.'], g: [['dà', '大', 'to'], ['tā', '他', 'anh ấy'], ['nǐ', '你', 'bạn'], ['lái', '来', 'đến']] },
      { t: 'Cuống lưỡi: g k h', l: ['**g**: cuống lưỡi chạm vòm mềm, không bật hơi, gần **c** trong “cá”.', '**k**: như g nhưng bật hơi mạnh. **Không phải kh** tiếng Việt: kh là âm xát, k là âm bật.', '**h**: hơi xát ở cuống lưỡi, gần **kh** tiếng Việt nhưng nhẹ hơn. Đọc như h tiếng Việt sẽ bị yếu.'], g: [['gē', '哥', 'anh trai'], ['kě', '可', 'có thể'], ['hǎo', '好', 'tốt'], ['hē', '喝', 'uống']] },
      { t: 'Mặt lưỡi: j q x', l: ['Đầu lưỡi tì **răng cửa dưới**, mặt lưỡi áp lên vòm cứng, mép miệng kéo ngang như đang cười.', '**j**: gần **ch** trong “chi”, không bật hơi.', '**q**: như j nhưng bật hơi mạnh.', '**x**: gần x tiếng Việt nhưng mềm hơn, đầu lưỡi để thấp.', 'j q x chỉ đi với vần bắt đầu bằng **i** hoặc **ü**.'], g: [['jiā', '家', 'nhà'], ['qī', '七', 'số 7'], ['xiè', '谢', 'cảm ơn'], ['qù', '去', 'đi']] },
      { t: 'Đầu lưỡi trước: z c s', l: ['Đầu lưỡi **phẳng**, tì sau răng cửa trên.', '**z**: đọc **t và x thật liền** (ts). Tiếng Việt không có. Không đọc thành d hay gi.', '**c**: như z nhưng bật hơi mạnh (ts + hơi). Không đọc thành “c” hay “x”.', '**s**: như x tiếng Việt.'], g: [['zǎo', '早', 'sớm'], ['cài', '菜', 'rau'], ['sān', '三', 'số 3'], ['zì', '字', 'chữ']] },
      { t: 'Uốn lưỡi: zh ch sh r', l: ['Đầu lưỡi **cong lên**, hướng về phần vòm phía sau lợi trên.', '**zh**: gần **tr** có cong lưỡi, không bật hơi. **ch**: như zh, bật hơi mạnh.', '**sh**: gần **s** của người miền Trung, miền Nam (s cong lưỡi).', '**r**: giữ lưỡi như sh rồi cho **dây thanh rung**. Lưỡi không rung, không đọc thành d hay gi.'], g: [['zhōng', '中', 'giữa'], ['chī', '吃', 'ăn'], ['shū', '书', 'sách'], ['rén', '人', 'người']] },
      { t: 'Lỗi người Việt hay mắc', l: ['Đọc **b, d, g** nặng như tiếng Việt. Sửa: đọc nhẹ, gần p, t, c.', 'Đọc **k** thành kh, **h** thành h nhẹ. Sửa: k bật hơi, h xát gần kh.', 'Đọc **z** thành d, **c** thành c hay x. Sửa: z = ts, c = ts bật hơi.', '**zh ch sh** không cong lưỡi, **r** đọc thành d hoặc r rung.', '**x** đọc thành s cong lưỡi. Sửa: đầu lưỡi tì răng dưới.'] },
      { t: 'Tự luyện mỗi ngày 5 phút', l: ['1. Đứng trước gương, nhìn môi và lưỡi.', '2. Cầm tờ giấy trước miệng, đọc từng cặp: bā – pā, dà – tà, gē – kē, jī – qī, zhī – chī, zì – cì.', '3. Đọc theo hàng: bo po mo fo, de te ne le, ge ke he, ji qi xi, zhi chi shi ri, zi ci si.', '4. Mở clip **Thanh mẫu** ở phần Luyện đọc phiên âm và đọc to theo.'] },
    ],
    ex: () => [pickAsp(), pickUnasp(), aspPair(), aspPair(), pickRetro(), pickFlat(), placeItem(), placeItem(), ...mcFrom(TM_MC, 4)],
    quick: () => one([pickAsp, pickUnasp, aspPair, pickRetro, pickFlat, placeItem])() },
  vm: { name: 'Vận mẫu', zh: '韵母', sum: '36 vần, chữ e, i, ü và -n / -ng', speed: true,
    th: [
      { t: 'Vận mẫu gồm những gì?', l: ['Vần có tối đa 3 phần: **âm đệm** (i, u, ü) + **nguyên âm chính** + **âm cuối** (i, u/o, n, ng).', 'Ví dụ: xiǎng = x + i + a + ng.', '36 vận mẫu: 6 vần đơn, 13 vần kép, 16 vần mũi và er.', 'Quan trọng nhất: một số chữ cái **đổi cách đọc theo vị trí**, nhất là e, i, a.'], g: [['ài', '爱', 'yêu'], ['xiǎng', '想', 'nhớ, nghĩ'], ['è', '饿', 'đói']] },
      { t: '6 vần đơn: a o e i u ü', l: ['**a**: mở miệng to, như a. **o**: tròn môi, gần “ô”; bo po mo fo đọc gần “bua, pua, mua, phua”.', '**e**: môi dẹt, lưỡi lùi về sau, gần **ơ**; đọc chậm nghe như “ưa”. Không đọc như e tiếng Việt.', '**i**: môi dẹt như cười. **u**: chu môi tròn.', '**ü**: giữ lưỡi như i, chu môi như u, **giữ nguyên** suốt âm. Không đọc thành “uy”.'], g: [['mā', '妈', 'mẹ'], ['pō', '坡', 'dốc'], ['hē', '喝', 'uống'], ['mǐ', '米', 'gạo'], ['shū', '书', 'sách'], ['nǚ', '女', 'nữ']] },
      { t: 'Chữ e có 4 cách đọc', l: ['**e đứng riêng** (喝 hē, 饿 è): gần ơ lùi sau.', '**ie, üe** (谢 xiè, 学 xué): gần **ê**.', '**ei** (累 lèi): gần **ây**.', '**en, eng** (很 hěn, 冷 lěng): gần **ân, âng**.'], g: [['hē', '喝', 'ơ'], ['xiè', '谢', 'ê'], ['lèi', '累', 'ây'], ['hěn', '很', 'ân'], ['lěng', '冷', 'âng']] },
      { t: 'Chữ i có 3 cách đọc', l: ['**i thường**: 你 nǐ, 七 qī, 米 mǐ, như i tiếng Việt.', 'Sau **z c s**: 字 zì, 次 cì, 四 sì: không đọc i, giữ lưỡi phẳng và kéo dài, nghe gần “ư”.', 'Sau **zh ch sh r**: 知 zhī, 吃 chī, 是 shì, 日 rì: giữ lưỡi cong và kéo dài, nghe gần “ư” cong lưỡi.', 'Đọc 是 shì thành “si” là lỗi rất hay gặp.'], g: [['nǐ', '你', 'i thường'], ['sì', '四', 'lưỡi phẳng'], ['shì', '是', 'lưỡi cong'], ['chī', '吃', 'lưỡi cong']] },
      { t: 'Vần kép', l: ['**ai** như ai · **ei** gần ây · **ao** như ao · **ou** gần âu.', '**ia** gần i-a · **ie** gần iê · **ua** gần oa · **uo** gần uô · **üe** gần uê, tròn môi.', '**iao** đọc liền i + ao · **iou** (iu) gần iêu · **uai** gần oai · **uei** (ui) gần uây.'], g: [['lèi', '累', 'ây'], ['zǒu', '走', 'âu'], ['jiě', '姐', 'iê'], ['huā', '花', 'oa'], ['shuō', '说', 'uô'], ['liù', '六', 'iêu'], ['kuài', '快', 'oai'], ['shuǐ', '水', 'uây']] },
      { t: 'Vần mũi -n và -ng', l: ['**-n**: kết thúc bằng đầu lưỡi chạm lợi trên. **-ng**: cuống lưỡi nâng lên, miệng vẫn mở.', '**an** như an · **ang** như ang · **en** gần ân · **eng** gần âng.', '**in** như in · **ing** gần inh · **ong** gần ung, tròn môi.', '**ian** gần **iên** (天 tiān), **üan** gần **uyên** (远 yuǎn), **ün** gần uyn (云 yún), **uen** (un) gần uân.'], g: [['kàn', '看', 'nhìn'], ['máng', '忙', 'bận'], ['xīn', '心', 'tim'], ['xīng', '星', 'sao'], ['tiān', '天', 'trời'], ['yuǎn', '远', 'xa'], ['hóng', '红', 'đỏ'], ['chūn', '春', 'xuân']] },
      { t: 'er và âm cuốn lưỡi', l: ['**er**: đọc ơ và cuộn đầu lưỡi lên **cùng lúc**, chỉ một âm tiết, không đọc “ơ-rơ”.', 'er luôn đứng một mình: 儿 ér, 二 èr, 耳 ěr.', 'Khi đứng sau vần khác, 儿 chỉ còn là động tác cuộn lưỡi ở cuối: 哪儿 nǎr (học ở bài Biến âm).'], g: [['ér', '儿', 'con'], ['èr', '二', 'số 2'], ['ěr', '耳', 'tai']] },
      { t: 'Cặp vần dễ nhầm', l: ['**an / ang, en / eng, in / ing, ian / iang, uan / uang**: chú ý đầu lưỡi lúc kết thúc.', '**u / ü**: 路 lù (đường) khác 绿 lǜ (xanh lá).', '**ie / üe**: 谢 xiè khác 学 xué. **ui / iu**: 贵 guì khác 九 jiǔ.', 'Mẹo: viết pinyin ra giấy rồi tự đọc chậm từng phần trước khi đọc nhanh.'], g: [['fān', '帆', 'buồm'], ['fāng', '方', 'vuông'], ['xīn', '心', 'tim'], ['xīng', '星', 'sao'], ['lù', '路', 'đường'], ['lǜ', '绿', 'xanh lá']] },
    ],
    ex: () => [pickI(), pickU(), pickIe(), pickIan(), ...mcFrom(VM_MC, 8)],
    quick: () => Math.random() < .5 ? one([pickI, pickU, pickIe, pickIan])() : mcRow(one(VM_MC)) },
  td: { name: 'Thanh điệu', zh: '声调', sum: '4 thanh, nửa thanh 3, thanh nhẹ, đặt dấu', speed: true,
    th: [
      { t: 'Thang 5 bậc', chart: 'tone', l: ['Chia giọng mình từ thấp nhất (1) đến cao nhất (5).', '**Thanh 1** ā: 5 → 5, cao và ngang.', '**Thanh 2** á: 3 → 5, từ giữa lên cao.', '**Thanh 3** ǎ: 2 → 1 → 4, xuống thấp rồi lên.', '**Thanh 4** à: 5 → 1, từ cao rơi xuống.'], g: [['mā', '妈', 'mẹ'], ['má', '麻', 'tê'], ['mǎ', '马', 'ngựa'], ['mà', '骂', 'mắng']] },
      { t: 'So với thanh tiếng Việt', l: ['**Thanh 1** cao hơn thanh ngang tiếng Việt. Giữ giọng cao như đang hát một nốt dài.', '**Thanh 2** gần dấu sắc nhưng bắt đầu thấp hơn và lên từ từ, như hỏi lại “Hả?”.', '**Thanh 3** trông giống dấu hỏi nhưng **thấp và trầm hơn nhiều**. Đừng đọc theo thói quen dấu hỏi.', '**Thanh 4** bắt đầu rất cao rồi rơi xuống dứt khoát. Không ngắn như dấu nặng, không thấp như dấu huyền.'] },
      { t: 'Nửa thanh 3', l: ['Thanh 3 đọc **đủ** (xuống rồi lên) chỉ khi đứng một mình hoặc ở cuối câu.', 'Đứng trước thanh 1, 2, 4 hoặc thanh nhẹ, thanh 3 chỉ đọc **nửa đầu**: thấp, trầm, không vòng lên.', '老师 lǎoshī, 很多 hěn duō, 好看 hǎokàn, 你们 nǐmen.', 'Trong câu nói, phần lớn thanh 3 là nửa thanh 3.'], g: [['lǎoshī', '老师', 'thầy cô'], ['hěn duō', '很多', 'rất nhiều'], ['hǎokàn', '好看', 'đẹp']] },
      { t: 'Thanh nhẹ', l: ['Không có dấu, đọc **ngắn và nhẹ**, như lướt qua.', 'Độ cao tuỳ chữ đứng trước: sau thanh 1, 2, 4 thì thấp; sau thanh 3 thì hơi cao.', 'Hay gặp ở chữ lặp lại (妈妈 māma, 谢谢 xièxie), trợ từ (吗 ma, 呢 ne, 的 de) và hậu tố (桌子 zhuōzi).'], g: [['māma', '妈妈', 'mẹ'], ['xièxie', '谢谢', 'cảm ơn'], ['nǐ ne', '你呢', 'còn bạn?']] },
      { t: 'Luyện theo cặp thanh', l: ['Người bản xứ nghe thanh theo **cả từ**, không theo từng chữ. Luyện theo cặp sẽ nhanh tự nhiên hơn.', '1 + 1 飞机 · 1 + 2 中国 · 1 + 3 喝水 · 1 + 4 天气', '2 + 1 明天 · 2 + 2 银行 · 2 + 3 苹果 · 2 + 4 学校', '3 + 1 老师 · 3 + 4 米饭 · 4 + 3 电脑 · 4 + 4 睡觉'], g: [['fēijī', '飞机', '1 + 1'], ['zhōngguó', '中国', '1 + 2'], ['píngguǒ', '苹果', '2 + 3'], ['shuìjiào', '睡觉', '4 + 4']] },
      { t: 'Đánh dấu thanh ở đâu?', l: ['Có **a** thì đặt trên a: hǎo, xiǎo.', 'Không có a thì đặt trên **o** hoặc **e**: duō, xiè, lěng.', 'Gặp **iu**, **ui** thì đặt trên chữ thứ hai: liú, guì.', 'Dấu đặt trên i thì bỏ dấu chấm: nǐ, qì.'] },
      { t: 'Câu luyện thanh', l: ['妈妈骑马，马慢，妈妈骂马。', 'māma qí mǎ, mǎ màn, māma mà mǎ.', 'Mẹ cưỡi ngựa, ngựa chậm, mẹ mắng ngựa.', 'Đọc thật chậm, vẽ đường thanh bằng tay trong không khí khi đọc. Sau đó đọc theo clip **Bốn thanh** ở phần Luyện đọc.'] },
    ],
    ex: () => [toneOf(), toneOf(), comboItem(), comboItem(), comboItem(), ...mcFrom(TD_MC.slice(0, 8), 4), ...mcFrom(TD_MC.slice(8), 3)],
    quick: () => one([toneOf, comboItem, comboItem, () => mcRow(one(TD_MC))])() },
  gv: { name: 'Quy tắc ghép vần', zh: '拼写规则', sum: 'ü, y, w, viết gọn iu ui un, dấu cách âm', speed: true,
    th: [
      { t: 'Vì sao có quy tắc viết?', l: ['Pinyin được viết gọn để dễ đọc và để thấy rõ ranh giới giữa các âm tiết.', 'Vì vậy **cách viết** và **cách đọc** đôi khi không giống nhau: xué viết u nhưng đọc ü; guì viết ui nhưng đọc gần “uây”.', 'Bài này giúp nhìn pinyin là đọc đúng ngay.'] },
      { t: 'Âm nào đi với vần nào', l: ['**j q x** chỉ đi với vần bắt đầu bằng i hoặc ü.', '**g k h** không đi với i và ü. **f** không đi với i, ü và e.', '**zh ch sh r z c s** không đi với ü; đi với “i đặc biệt” (zhi chi shi ri zi ci si).', '**n, l** đi được với cả u và ü: 路 lù, 绿 lǜ.'] },
      { t: 'ü bỏ hai chấm khi nào?', l: ['Sau **j q x y**, ü viết thành u: jū, qù, xué, yuè. Đọc vẫn là ü, vẫn chu môi.', 'Sau **n, l** phải giữ hai chấm: nǚ, lǜ, vì nu, lu cũng có.', 'Trên bàn phím, ü gõ bằng **v**.'], g: [['jū', '居', 'ở'], ['qù', '去', 'đi'], ['xué', '学', 'học'], ['yuè', '月', 'trăng'], ['nǚ', '女', 'nữ'], ['lǜ', '绿', 'xanh lá']] },
      { t: 'y và w khi không có thanh mẫu', l: ['**i** đứng một mình → yi; i đứng đầu vần → y: ya ye yao you yan yang yong; in ing → yin ying.', '**u** đứng một mình → wu; u đứng đầu vần → w: wa wo wai wei wan wen wang weng.', '**ü** → yu; üe üan ün → yue yuan yun.', 'y, w gần như không đọc thành tiếng riêng: yī đọc như ī, wǔ đọc như ǔ.'], g: [['yī', '衣', 'áo'], ['yǒu', '有', 'có'], ['wǔ', '五', 'số 5'], ['wǒ', '我', 'tôi'], ['yú', '鱼', 'cá'], ['yuǎn', '远', 'xa']] },
      { t: 'Viết gọn iou, uei, uen', l: ['Có thanh mẫu đứng trước thì viết gọn: **iou → iu**, **uei → ui**, **uen → un**.', 'Khi đọc vẫn có âm bị ẩn: liú gần “liêu”, guì gần “quây”, lùn gần “luân”.', 'Đứng một mình thì viết đủ: 有 yǒu, 胃 wèi, 问 wèn.'], g: [['liú', '流', 'chảy'], ['jiǔ', '九', 'số 9'], ['guì', '贵', 'đắt'], ['shuǐ', '水', 'nước'], ['lùn', '论', 'bàn'], ['hūn', '婚', 'cưới']] },
      { t: 'Dấu cách âm và viết hoa', l: ['Âm tiết bắt đầu bằng **a, o, e** đứng sau âm tiết khác thì thêm dấu nháy: 西安 Xī’ān (khác 先 xiān), 天安门 Tiān’ānmén.', 'Tên riêng viết hoa chữ đầu: Běijīng, Wáng Fāng.', 'Một từ viết liền: péngyou, xuéxiào.'] },
    ],
    ex: () => [gvPick(), gvPick(), gvPick(), gvPick(), ...mcFrom(GV_MC, 8)],
    quick: () => Math.random() < .5 ? gvPick() : mcRow(one(GV_MC)) },
  ba: { name: 'Biến âm', zh: '变调', sum: 'Thanh 3, 不, 一, thanh nhẹ, âm cuốn lưỡi',
    th: [
      { t: 'Biến âm là gì?', l: ['Khi đứng cạnh nhau, một số chữ **đổi thanh lúc đọc** để nói cho thuận miệng.', 'Phần lớn sách vẫn ghi dấu gốc, nên người học phải tự biết mà đọc đổi.', 'Có 5 điều cần nhớ: hai thanh 3, 不, 一, thanh nhẹ và âm cuốn lưỡi.'] },
      { t: 'Hai thanh 3 đứng liền', l: ['Thanh 3 + thanh 3 → chữ trước đọc thành **thanh 2**.', 'Viết vẫn giữ dấu thanh 3, chỉ đổi khi đọc.', '你好 nǐ hǎo đọc **ní hǎo** · 可以 **ké yǐ** · 很好 **hén hǎo** · 小雨 **xiáo yǔ**.'], g: [['ní hǎo', '你好', 'xin chào'], ['ké yǐ', '可以', 'có thể'], ['hén hǎo', '很好', 'rất tốt'], ['xiáo yǔ', '小雨', 'mưa nhỏ']] },
      { t: 'Ba thanh 3 trở lên', l: ['Chia câu theo nhóm nghĩa, mỗi nhóm áp dụng quy tắc 3 + 3.', '我很好 wǒ hěn hǎo thường đọc **wó hén hǎo**.', 'Chữ cuối cùng giữ thanh 3, các chữ trước nó trong cùng nhóm đọc thành thanh 2.'], g: [['wó hén hǎo', '我很好', 'tôi rất khoẻ'], ['zhǎnlǎnguǎn', '展览馆', 'nhà triển lãm']] },
      { t: 'Biến âm của 不 bù', l: ['不 đứng trước **thanh 4** đọc thành **bú**: 不是 bú shì, 不去 bú qù, 不对 bú duì.', 'Trước thanh 1, 2, 3 vẫn đọc **bù**: 不吃 bù chī, 不来 bù lái, 不好 bù hǎo.', 'Đứng giữa câu hỏi dạng A不A thì đọc nhẹ: 是不是 shì bu shì.'], g: [['bú shì', '不是', 'không phải'], ['bú qù', '不去', 'không đi'], ['bù chī', '不吃', 'không ăn'], ['bù hǎo', '不好', 'không tốt']] },
      { t: 'Biến âm của 一 yī', l: ['Đứng một mình, dùng để đếm, chỉ thứ tự hoặc đứng cuối: đọc **yī** (一, 第一, 十一).', 'Trước **thanh 4** (và thanh nhẹ gốc thanh 4) đọc **yí**: 一个 yí ge, 一样 yíyàng.', 'Trước thanh 1, 2, 3 đọc **yì**: 一天 yì tiān, 一年 yì nián, 一起 yìqǐ.'], g: [['dì yī', '第一', 'thứ nhất'], ['yí gè', '一个', 'một cái'], ['yì tiān', '一天', 'một ngày'], ['yìqǐ', '一起', 'cùng nhau']] },
      { t: 'Thanh nhẹ đổi nghĩa', l: ['Chữ sau đọc thanh nhẹ: 包子 bāozi, 谢谢 xièxie, 便宜 piányi.', 'Có khi thanh nhẹ làm đổi nghĩa: 东西 dōngxī là “đông và tây”, 东西 dōngxi là “đồ vật”.', 'Gặp từ mới, xem kỹ chữ sau có dấu hay không.'], g: [['bāozi', '包子', 'bánh bao'], ['piányi', '便宜', 'rẻ'], ['dōngxi', '东西', 'đồ vật']] },
      { t: 'Âm cuốn lưỡi 儿化', l: ['Thêm **r** vào cuối vần và cuộn lưỡi ngay khi kết thúc, không đọc thành âm tiết riêng.', 'Vần có -n thì n rụng: 玩儿 wánr đọc gần “wár”, 一点儿 yìdiǎnr gần “yì diǎr”.', '哪儿 nǎr, 这儿 zhèr, 那儿 nàr. Miền Bắc Trung Quốc dùng nhiều, miền Nam ít hơn.'], g: [['yìdiǎnr', '一点儿', 'một chút'], ['nǎr', '哪儿', 'ở đâu'], ['zhèr', '这儿', 'ở đây'], ['wánr', '玩儿', 'chơi']] },
    ],
    ex: () => mcFrom(BA_MC, 12) },
  ct: { name: 'Cấu tạo chữ Hán', zh: '汉字结构', sum: 'Nét, thứ tự nét, bộ thủ, cấu trúc', speed: true, extras: true, wset: CT_CH,
    th: [
      { t: 'Chữ Hán có gì đặc biệt?', l: ['Mỗi chữ đọc thành **một âm tiết** và thường có nghĩa riêng.', 'Chữ được ghép từ nét và bộ phận, không ghép từ chữ cái.', 'Trung Quốc đại lục dùng **chữ giản thể**; Đài Loan, Hồng Kông dùng chữ phồn thể.', 'Biết khoảng 2500 chữ thường dùng là đọc được phần lớn sách báo.'] },
      { t: '4 cách tạo chữ', l: ['**Tượng hình**: vẽ lại sự vật: 日 月 山 人 木 口.', '**Chỉ sự**: thêm dấu chỉ ý: 上 下 本 一 二 三.', '**Hội ý**: ghép nghĩa: 休 (người dựa cây = nghỉ), 好, 明, 林, 森, 看.', '**Hình thanh**: một phần chỉ nghĩa, một phần gợi âm: 妈 吗 饭 跑. Hơn 80% chữ Hán là chữ hình thanh.'], g: [['rì', '日', 'mặt trời'], ['shàng', '上', 'trên'], ['xiū', '休', 'nghỉ'], ['mā', '妈', 'mẹ']] },
      { t: '8 nét cơ bản', l: ['**Ngang** 一, **sổ** 丨, **chấm** 丶, **hất** ㇀, **phẩy** 丿, **mác** ㇏, **móc** 亅, **gập** 𠃍.', 'Ví dụ: 十 (ngang, sổ), 人 (phẩy, mác), 小 (móc, chấm), 口 (gập).'], g: [['shí', '十', 'số 10'], ['rén', '人', 'người'], ['xiǎo', '小', 'nhỏ'], ['kǒu', '口', 'miệng']] },
      { t: 'Nét ghép thường gặp', l: ['ngang gập: 口 · ngang gập móc: 月 · phẩy chấm: 女 · ngang phẩy: 又', 'ngang móc: 你 · sổ cong móc: 电 · móc nghiêng: 我 · móc nằm: 心', 'ngang gập cong móc: 九'], g: [['nǚ', '女', 'nữ'], ['diàn', '电', 'điện'], ['wǒ', '我', 'tôi'], ['xīn', '心', 'tim'], ['jiǔ', '九', 'số 9']] },
      { t: '7 quy tắc thứ tự nét', l: ['1. Ngang trước, sổ sau: 十', '2. Phẩy trước, mác sau: 八', '3. Trên trước, dưới sau: 三', '4. Trái trước, phải sau: 妈', '5. Ngoài trước, trong sau: 月', '6. Vào nhà trước, đóng cửa sau: 国', '7. Giữa trước, hai bên sau: 小', 'Ngoại lệ: bộ 辶 (这, 远) viết sau cùng.'] },
      { t: 'Cấu trúc chữ', l: ['**Độc thể**: 人 口 中 · **Trái – phải**: 好 妈 你', '**Trên – dưới**: 字 男 想 · **Bao quanh**: 国 回', '**Nửa bao quanh**: 问 这 同 · **Trái – giữa – phải**: 树 谢', '**Trên – giữa – dưới**: 意'] },
      { t: 'Bộ thủ', l: ['Bộ thủ là bộ phận dùng để xếp chữ trong từ điển, thường **gợi nghĩa** của chữ.', 'Từ điển cổ có 214 bộ, từ điển giản thể dùng 201 bộ.', 'Khi đứng bên trái, nhiều bộ viết gọn lại:', '人→亻 水→氵 手→扌 心→忄 言→讠 食→饣 金→钅 火→灬 刀→刂', '衣→衤 示→礻 犬→犭 足→⻊ 艸→艹 竹→⺮ 糸→纟 玉→王 肉→月'] },
      { t: 'Bộ thủ hay gặp', l: ['亻 người: 你 他 们 休 · 女 nữ: 妈 好 姐 她 · 口 miệng: 吃 喝 叫 吗', '氵 nước: 河 海 洗 汤 · 木 cây: 林 树 桌 椅 · 日 mặt trời: 明 早 晚 时', '忄 lòng: 忙 快 情 慢 · 扌 tay: 打 找 拿 拍 · 宀 mái nhà: 家 字 安 室', '讠 lời nói: 说 话 语 请 · 饣 ăn: 饭 饿 饺 饱 · 钅 kim loại: 钱 银 铁 钟', '纟 sợi tơ: 红 绿 线 纸 · 艹 cỏ: 花 草 菜 茶 · ⻊ chân: 跑 跳 路 踢', '辶 đi lại: 这 远 近 道 · 目 mắt: 看 眼 睡 · 犭 thú: 狗 猫 猪'] },
      { t: 'Bộ dễ nhầm và chữ cùng họ', l: ['**衤** (2 chấm) chỉ áo: 裙 裤 · **礻** (1 chấm) chỉ thần, lễ: 礼 福.', '**氵** (3 chấm) nước: 河 · **冫** (2 chấm) băng, lạnh: 冷 冰.', '**阝** bên trái (gò đất): 院 阳 · bên phải (thành ấp): 都 那.', '**月** có thể là trăng (明) hoặc thịt (脸 腿).', 'Chữ cùng phần gợi âm: 马 → 妈 吗 骂 码 · 青 → 清 请 晴 情 · 包 → 饱 跑 抱 泡 · 方 → 房 放 访 芳.'] },
    ],
    ex: () => [radMc(), radMc(), radMc(), radMc(), strMc(), strMc(), frmMc(), frmMc(), stkMc(), ...mcFrom(CT_MC, 3)],
    quick: () => one([radMc, radMc, strMc, frmMc, stkMc])() },
  tv: { name: 'Tập viết chữ Hán', zh: '写汉字', sum: 'Ô tập viết, tỉ lệ, viết theo nét', extras: true, wset: TV_CH,
    th: [
      { t: 'Chuẩn bị', l: ['Ngồi thẳng, mắt cách vở khoảng một gang tay.', 'Cầm bút cách đầu ngòi khoảng 2–3 cm.', 'Trên điện thoại: dùng ngón tay vẽ từng nét vào khung trong tab **Tập viết**.'] },
      { t: 'Ô 田字格 và 米字格', l: ['**田字格**: ô vuông có hai đường kẻ giữa ngang và dọc.', '**米字格**: thêm hai đường chéo, giúp viết nét phẩy, mác cho cân.', 'Đường kẻ giữa giúp canh tâm chữ và tỉ lệ các phần.'] },
      { t: 'Tỉ lệ các phần', l: ['Chữ trái – phải: phần trái thường hẹp hơn: 好 你 妈.', 'Chữ trên – dưới: phần trên thường thấp hơn: 字 男.', 'Bộ đứng bên trái đổi nét: 女 好, 土 地, 王 玩, 车 轮, 子 孩 (ngang → hất); 木 校, 火 灯, 米 粉 (mác → chấm).'], g: [['hǎo', '好', 'tốt'], ['xiào', '校', 'trường'], ['dì', '地', 'đất']] },
      { t: '5 bước học một chữ', l: ['1. Nhìn phiên âm, đọc to chữ đó.', '2. Hiểu nghĩa, đặt vào một từ quen.', '3. Nhìn bộ thủ, đoán nghĩa và âm.', '4. Xem thứ tự nét (bấm **Xem cách viết**).', '5. Tự viết 3–5 lần (bấm **Tự viết**), máy sẽ báo nét sai.'] },
    ],
    ex: () => [...take(TV_CH, 5).map(writeItem), ...mcFrom(TV_MC, 5)] },
  dm: { name: 'Tập đánh máy chữ Hán', zh: '打字', sum: 'Cài bàn phím, gõ pinyin, chọn chữ', extras: true, wset: TV_CH,
    th: [
      { t: 'Cài bàn phím tiếng Trung', l: ['**iPhone**: Cài đặt → Cài đặt chung → Bàn phím → Bàn phím → Thêm bàn phím mới → Tiếng Trung giản thể → Bính âm – QWERTY.', '**Android (Gboard)**: Cài đặt Gboard → Ngôn ngữ → Thêm bàn phím → Tiếng Trung (giản thể) → Bính âm.', '**Windows**: Settings → Time & Language → Language & region → Add a language → 中文(简体) → Microsoft Pinyin. Bấm Windows + Space để đổi.', '**Mac**: System Settings → Keyboard → Input Sources → Edit → + → Chinese, Simplified → Pinyin – Simplified.'] },
      { t: 'Cách gõ', l: ['Gõ pinyin **không dấu**, rồi chọn chữ: nihao → 你好.', 'Chữ **ü gõ bằng v**: nv 女, lvse 绿色, lvyou 旅游.', 'Gõ **cả từ** để ít phải chọn: shi có 是 十 时 事 市; gõ shijian ra 时间 ngay.', 'Gõ tắt bằng chữ cái đầu: nh → 你好, zj → 再见.', "Dùng dấu nháy để tách âm: xi'an 西安 (khác xian 先).", 'Dấu câu tiếng Trung: 。，？！、“”'] },
      { t: 'Cách khác và lỗi hay gặp', l: ['Viết tay, chụp ảnh, nói: bàn phím điện thoại đều có.', 'Lỗi hay gặp: chưa chuyển sang bàn phím tiếng Trung; gõ cả dấu thanh; quên v thay ü; chọn nhầm chữ đồng âm; dùng dấu . thay cho 。', 'Tra từ: Pleco, MDBG, Zdic.'] },
    ],
    ex: () => [...take(TYPE_W, 6).map(typeItem), ...take(TYPE_S, 1).map(typeItem), ...mcFrom(DM_MC, 3)] },

  ...Object.fromEntries(CLIPS.map(c => [c.id, { name: c.name, zh: c.zh, sum: c.sum, clip: c, ex: () => clipEx(c) }])),
};

const COURSES = [
  { id: 'L1', name: 'Level 1', sub: 'Tương đương lớp 1.1 – 1.4', parts: [
    { id: 'nm', name: 'Nhập môn', desc: 'Pinyin và chữ Hán từ con số 0', units: ['tm', 'vm', 'td', 'gv', 'ba', 'ct', 'tv', 'dm'] },
    { id: 'ld', name: 'Luyện đọc phiên âm', desc: 'Clip đọc theo cô, kiểu duet', units: CLIPS.map(c => c.id) },
    { id: 'bk', name: 'Bài khoá', desc: '10 bài khoá của lớp', lessons: [1, 2, 3, 4, 5, 6, 7, 8], soon: [9, 10] },
  ] },
  { id: 'L2', name: 'Level 2', sub: 'Đang soạn, mở cùng lớp 2.1', soon: true },
  { id: 'L3', name: 'Level 3', sub: 'Sắp có', locked: true },
  { id: 'L4', name: 'Level 4', sub: 'Sắp có', locked: true },
  { id: 'L5', name: 'Level 5', sub: 'Sắp có', locked: true },
];
for (const [id, u] of Object.entries(UNITS)) u.id = id;
const UNIT_NAMES = Object.fromEntries(Object.entries(UNITS).map(([k, u]) => [k, u.name]));
const writeSet = u => (u.wset || CT_CH).map(writeItem);
const typeDrill = () => [...take(TYPE_W, 8).map(typeItem), ...take(TYPE_S, 2).map(typeItem)];
const writeDrill = u => take(u.wset || CT_CH, 5).map(writeItem);


// ---- danh sách cô thu âm: mỗi mục một câu chữ, app phát đúng câu chữ đó ----
const HZ = /[\u3400-\u9fff]/;
const recKey = {
  grid: (g) => (HZ.test(g[1] || '') ? g[1] : g[0]),
  clip: (l) => l[0] || l[1],
};
function recGroups(LESSONS) {
  const out = [];
  const nm = COURSES[0].parts.find(p => p.id === 'nm'), ld = COURSES[0].parts.find(p => p.id === 'ld');
  for (const id of nm.units) {
    const u = UNITS[id], items = [];
    for (const sl of (u.th || [])) {
      if (sl.g) for (const g of sl.g) { const k = recKey.grid(g); if (k && !/^[a-zü]{1,4}$/i.test(k)) items.push({ k, zh: HZ.test(g[1] || '') ? g[1] : '', py: g[0], vi: g[2] || '' }); }
      if (sl.poem) for (const [z, y] of sl.poem.l) items.push({ k: z, zh: z, py: y, vi: '' });
    }
    if (items.length) out.push({ id, part: 'Nhập môn', name: u.name, items });
  }
  for (const id of ld.units) {
    const c = UNITS[id].clip;
    out.push({ id, part: 'Luyện đọc', name: c.name, items: c.lines.map(l => ({ k: recKey.clip(l), zh: l[0], py: l[1], vi: l[2] || '' })) });
  }
  for (const L of LESSONS) {
    if (!L.w) continue;
    const items = L.w.map(x => { const a = x.split('|'); return { k: a[3] || a[0].replace('…', ''), zh: a[0], py: a[1], vi: a[2] }; })
      .concat((L.s || []).map(a => ({ k: a[0], zh: a[0], py: a[1], vi: a[2] })));
    out.push({ id: 'b' + L.id, part: 'Bài khoá', name: 'Bài ' + L.id + ' · ' + L.zh, items });
  }
  for (const g of out) { const seen = new Set(); g.items = g.items.filter(i => i.k && !seen.has(i.k) && seen.add(i.k)); }
  return out;
}

return { AUDIO, recKey, recGroups, CLIPS, COURSES, UNITS, UNIT_NAMES, POEMS, HOMO, TYPE_W, plain, writeSet, typeDrill, writeDrill, toneVars, _banks: { TM_G, VM_G, TD_G, LD1, LD2, LD3, GV_PK, BA_MC, RAD } };
})();
if (typeof module !== 'undefined') module.exports = SOL;
