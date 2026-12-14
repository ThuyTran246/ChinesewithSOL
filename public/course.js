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
  return Object.assign({ k: 'mc', q, opts, a: opts.indexOf(o[0]), info: info || '', say: say || null, show: show || null }, extra || {});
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
  ['Nhóm nào gồm toàn âm bật hơi?', ['p t k q ch c', 'b d g j zh z', 'm n l r', 'f h x sh s'], 'Âm bật hơi: để tờ giấy trước miệng, đọc thấy giấy rung mạnh.'],
  ['j, q, x chỉ ghép với vần bắt đầu bằng chữ nào?', ['i hoặc ü', 'a hoặc o', 'e hoặc u', 'vần nào cũng được'], 'Ví dụ: jiā 家, qù 去, xué 学 (u ở đây là ü).'],
  ['Khi đọc zh, ch, sh, r thì lưỡi làm gì?', ['Cong lên gần vòm miệng', 'Đặt phẳng sau răng trên', 'Thè ra giữa hai răng', 'Để yên không động'], 'Nhóm uốn lưỡi: 中 zhōng, 吃 chī, 是 shì, 人 rén.'],
  ['n khác l thế nào?', ['n có hơi ra mũi, l không ra mũi', 'n bật hơi, l không bật hơi', 'Hai âm đọc như nhau', 'l có hơi ra mũi, n không'], 'Bịt mũi đọc thử: đọc l vẫn rõ, đọc n bị nghẹt.'],
  ['Âm nào đọc gần “ph” tiếng Việt?', ['f', 'p', 'b', 'h'], 'f như ph: 飞 fēi.'],
  ['Âm nào đọc gần “th” tiếng Việt?', ['t', 'd', 'zh', 's'], 't bật hơi như th: 他 tā.'],
  ['b đọc gần âm nào tiếng Việt?', ['p (không bật hơi)', 'b', 'ph', 'm'], 'b không bật hơi, gần p tiếng Việt: 爸 bà.'],
  ['z khác zh thế nào?', ['z lưỡi phẳng sau răng, zh lưỡi cong lên', 'z cong lưỡi, zh lưỡi phẳng', 'Giống nhau', 'z bật hơi, zh không'], '再 zài và 这 zhè.'],
  ['c giống z nhưng khác ở điểm nào?', ['c bật hơi mạnh', 'c cong lưỡi', 'c đọc qua mũi', 'Không khác'], '从 cóng bật hơi, 再 zài không bật hơi.'],
  ['Tiếng Trung có bao nhiêu thanh mẫu?', ['21', '36', '4', '26'], 'y và w chỉ dùng để viết, không tính là thanh mẫu.'],
  ['k đọc gần âm nào tiếng Việt?', ['kh', 'c', 'g', 'h'], 'k bật hơi, nghe gần kh: 可 kě.'],
];
const VM_MC = [
  ['Vần -ng khác -n thế nào?', ['-ng đọc như “ng”, -n đọc như “n” tiếng Việt', 'Hai vần đọc như nhau', '-n dài hơn -ng', '-ng không phát âm'], 'fān 帆 / fāng 方.'],
  ['ü đọc thế nào?', ['Tròn môi như u, lưỡi để như i', 'Như u tiếng Việt', 'Như i tiếng Việt', 'Như ư tiếng Việt'], '女 nǚ, 绿 lǜ.'],
  ['e trong 河 hé đọc gần âm nào?', ['ưa', 'e', 'ê', 'a'], 'e đứng một mình đọc gần “ưa”.'],
  ['ou trong 走 zǒu đọc gần âm nào?', ['âu', 'ao', 'u', 'ô'], '走 zǒu đọc gần “chẩu”.'],
  ['ei trong 累 lèi đọc gần âm nào?', ['ây', 'ai', 'ê', 'ơi'], '妹 mèi, 累 lèi.'],
  ['ian trong 天 tiān đọc gần âm nào?', ['iên', 'ian', 'in', 'ăn'], 'ian đọc như “iên”: 天 tiān, 先 xiān.'],
  ['Tiếng Trung có bao nhiêu vận mẫu?', ['36', '21', '24', '40'], 'Gồm 6 vần đơn, vần đôi, vần mũi, vần có âm đệm i, u, ü và er.'],
  ['uo trong 说 shuō đọc gần âm nào?', ['ua (u + ô)', 'u', 'ô', 'ao'], '说 shuō, 多 duō.'],
  ['er (儿) đọc thế nào?', ['Đọc ơ rồi cong lưỡi lên', 'Như e', 'Như ơ, không cong lưỡi', 'Như ai'], '儿 ér, 二 èr.'],
  ['ie trong 姐 jiě đọc gần âm nào?', ['iê', 'i', 'e', 'ia'], '姐 jiě, 谢 xiè.'],
];
const TD_MC = [
  ['Thanh 1 (ā) đọc thế nào?', ['Cao, ngang, kéo dài đều', 'Đi lên như đang hỏi lại', 'Hạ thấp rồi nhích lên', 'Đi xuống nhanh, dứt khoát'], '妈 mā.'],
  ['Thanh 2 (á) đọc thế nào?', ['Đi lên như đang hỏi lại', 'Cao, ngang, kéo dài đều', 'Hạ thấp rồi nhích lên', 'Đi xuống nhanh, dứt khoát'], '麻 má.'],
  ['Thanh 3 (ǎ) đọc thế nào?', ['Hạ thấp rồi nhích lên nhẹ', 'Đi lên như đang hỏi lại', 'Cao, ngang, kéo dài đều', 'Đi xuống nhanh, dứt khoát'], '马 mǎ.'],
  ['Thanh 4 (à) đọc thế nào?', ['Đi xuống nhanh, dứt khoát', 'Hạ thấp rồi nhích lên', 'Đi lên như đang hỏi lại', 'Cao, ngang, kéo dài đều'], '骂 mà.'],
  ['Thanh nhẹ là gì?', ['Đọc nhẹ, ngắn, không có dấu', 'Đọc to và dài', 'Đọc giống thanh 1', 'Đọc lên giọng'], '妈妈 māma: chữ ma sau đọc nhẹ.'],
  ['Viết dấu thanh 3 cho “hao”', ['hǎo', 'haǒ', 'hǎó'], 'Có a thì dấu đặt trên a.'],
  ['Viết dấu thanh 4 cho “xie”', ['xiè', 'xìe'], 'Không có a thì đặt trên e hoặc o.'],
  ['Viết dấu thanh 4 cho “gui”', ['guì', 'gùi'], 'Với iu và ui, dấu đặt trên chữ thứ hai.'],
  ['Viết dấu thanh 2 cho “liu”', ['liú', 'líu'], 'Với iu và ui, dấu đặt trên chữ thứ hai.'],
  ['Viết dấu thanh 1 cho “duo”', ['duō', 'dūo'], 'Không có a thì đặt trên o.'],
  ['Viết dấu thanh 3 cho “shui”', ['shuǐ', 'shǔi'], 'ui: dấu đặt trên i.'],
  ['Viết dấu thanh 1 cho “jia”', ['jiā', 'jīa'], 'Có a thì dấu đặt trên a.'],
  ['Viết dấu thanh 4 cho “mei”', ['mèi', 'meì'], 'Đặt trên e.'],
  ['Thứ tự ưu tiên đặt dấu thanh là?', ['a → o, e → i, u, ü', 'i → u → a', 'Luôn đặt trên chữ cuối', 'Luôn đặt trên chữ đầu'], 'Gặp iu, ui thì đặt trên chữ thứ hai.'],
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
const GV_PK = [
  ['学', 'xué', ['xüé', 'xúe']], ['去', 'qù', ['qǜ', 'qiù']], ['雨', 'yǔ', ['yǚ', 'ǚ']], ['远', 'yuǎn', ['üǎn', 'yüǎn']],
  ['月', 'yuè', ['üè', 'yüè']], ['绿', 'lǜ', ['lù', 'lǘ']], ['女', 'nǚ', ['nǔ', 'nü']], ['九', 'jiǔ', ['jǐu', 'jiǒu']],
  ['牛', 'niú', ['níu', 'nióu']], ['贵', 'guì', ['gùi', 'guèi']], ['水', 'shuǐ', ['shǔi', 'shuěi']], ['对', 'duì', ['dùi', 'duèi']],
  ['婚', 'hūn', ['huēn', 'hūen']], ['有', 'yǒu', ['iǒu', 'yǒ']], ['问', 'wèn', ['uèn', 'wùn']], ['胃', 'wèi', ['uèi', 'wì']],
  ['五', 'wǔ', ['ǔ', 'wǚ']], ['鱼', 'yú', ['ǘ', 'yǘ']], ['居', 'jū', ['jǖ', 'jiū']], ['选', 'xuǎn', ['xüǎn', 'xǔan']],
];
const gvPick = () => { const r = one(GV_PK), opts = sh([r[1], ...r[2]]); return { k: 'pick', q: 'Nghe và chọn cách viết đúng', say: r[0], opts, a: opts.indexOf(r[1]), info: r[0] + ' · ' + r[1] }; };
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
  ['Học một chữ mới nên làm gì trước?', ['Nghe và đọc to, xem nghĩa', 'Chép 50 lần ngay', 'Viết từ nét cuối', 'Bỏ qua thứ tự nét'], '5 bước: nghe đọc, hiểu nghĩa, nhìn bộ, xem thứ tự nét, viết 3–5 lần.'],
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

// ---------- theory slides ----------
// slide: {t: title, l: [lines, **bold**], g: [[pinyin, hanzi, note]] tap to hear}
const UNITS = {
  tm: { name: 'Thanh mẫu', zh: '声母', sum: '21 phụ âm đầu, 6 nhóm', speed: true,
    th: [
      { t: 'Pinyin là gì?', l: ['Pinyin (phiên âm) là cách ghi cách đọc chữ Hán bằng chữ cái Latinh.', 'Một âm tiết gồm 3 phần: **thanh mẫu** (phụ âm đầu) + **vận mẫu** (vần) + **thanh điệu** (dấu).', 'Ví dụ: mā = m + a + thanh 1.', 'Tiếng Trung có 21 thanh mẫu, 36 vận mẫu, 4 thanh điệu và thanh nhẹ.'], g: [['mā', '妈', 'mẹ']] },
      { t: 'Nhóm âm môi: b p m f', l: ['**b** gần “p” tiếng Việt, không bật hơi.', '**p** như b nhưng bật hơi mạnh.', '**m** như “m”. **f** như “ph”.'], g: [['bà', '爸', 'bố'], ['píng', '苹', 'táo'], ['mā', '妈', 'mẹ'], ['fēi', '飞', 'bay']] },
      { t: 'Nhóm đầu lưỡi: d t n l', l: ['**d** gần “t” tiếng Việt, không bật hơi.', '**t** như “th”, bật hơi.', '**n**, **l** như tiếng Việt.'], g: [['dà', '大', 'to'], ['tā', '他', 'anh ấy'], ['nǐ', '你', 'bạn'], ['lái', '来', 'đến']] },
      { t: 'Nhóm cuống lưỡi: g k h', l: ['**g** gần “c, k” tiếng Việt, không bật hơi.', '**k** như g nhưng bật hơi mạnh, nghe gần “kh”.', '**h** gần “h” nhưng xát mạnh ở cổ họng.'], g: [['gē', '哥', 'anh trai'], ['kě', '可', 'có thể'], ['hǎo', '好', 'tốt']] },
      { t: 'Nhóm mặt lưỡi: j q x', l: ['**j** gần “ch” (như trong “chi”).', '**q** như j nhưng bật hơi mạnh.', '**x** gần “x” tiếng Việt, mặt lưỡi áp lên vòm.', 'j, q, x chỉ ghép với vần bắt đầu bằng **i** hoặc **ü**.'], g: [['jiā', '家', 'nhà'], ['qī', '七', 'số 7'], ['xiè', '谢', 'cảm ơn']] },
      { t: 'Nhóm uốn lưỡi: zh ch sh r', l: ['Cong đầu lưỡi lên gần vòm miệng.', '**zh** gần “tr”, không bật hơi. **ch** như zh nhưng bật hơi.', '**sh** gần “s” uốn lưỡi. **r** gần “r” nhẹ, uốn lưỡi.'], g: [['zhōng', '中', 'giữa'], ['chī', '吃', 'ăn'], ['shì', '是', 'là'], ['rén', '人', 'người']] },
      { t: 'Nhóm đầu lưỡi trước: z c s', l: ['Đầu lưỡi đặt phẳng sau răng cửa trên.', '**z** gần “ch” nhưng lưỡi phẳng, không bật hơi.', '**c** như z nhưng bật hơi mạnh. **s** gần “x” tiếng Việt.'], g: [['zài', '再', 'lại'], ['cóng', '从', 'từ'], ['sān', '三', 'số 3']] },
      { t: 'Các cặp dễ nhầm', l: ['**n / l**: n có hơi ra mũi; l đầu lưỡi buông hai bên, không ra mũi.', '**z / zh**: z lưỡi phẳng chạm răng trên; zh cong lưỡi lên vòm.', '**c / ch**: c là z bật hơi; ch là zh bật hơi.', '**s / sh**: s lưỡi phẳng, xì qua răng; sh cong lưỡi, xì qua vòm.', 'Sáu âm bật hơi: **p t k q ch c**. Để tờ giấy trước miệng, đọc thấy giấy rung.'], g: [['nán', '男', 'nam'], ['lán', '蓝', 'xanh lam'], ['sān', '三', 'số 3'], ['shān', '山', 'núi']] },
      { t: 'Mẹo nhỏ', l: ['**y** và **w** không phải thanh mẫu thật. Chúng dùng để viết khi i, u, ü đứng đầu âm tiết (học ở bài Quy tắc ghép vần).', 'Luyện mỗi ngày 5 phút: nghe mẫu, đọc to theo, rồi tự ghi âm nghe lại.'] },
    ],
    ex: () => [...Array.from({ length: 7 }, () => groupPick(TM_G, 'Nghe và chọn thanh mẫu đúng')), ...mcFrom(TM_MC, 3), ...take(WORDS2.slice(0, 16), 2).map(readItem)],
    quick: () => groupPick(TM_G, 'Nghe và chọn') },
  vm: { name: 'Vận mẫu', zh: '韵母', sum: '36 vần, cặp vần dễ nhầm', speed: true,
    th: [
      { t: 'Vận mẫu là gì?', l: ['Vận mẫu là phần vần đứng sau thanh mẫu.', 'Tiếng Trung có 36 vận mẫu, chia thành 6 nhóm.', 'Một số vần đứng một mình được, ví dụ 爱 ài, 饿 è.'] },
      { t: 'Vần đơn: a o e i u ü', l: ['**a** như “a”. **o** gần “ua” (môi tròn). **e** gần “ưa”.', '**i** như “i”. **u** như “u”. **ü**: tròn môi như u, lưỡi để như i.'], g: [['mā', '妈', 'mẹ'], ['bō', '波', 'sóng'], ['hé', '河', 'sông'], ['mǐ', '米', 'gạo'], ['shū', '书', 'sách'], ['nǚ', '女', 'nữ']] },
      { t: 'Vần đôi: ai ei ao ou', l: ['**ai** như “ai”. **ei** gần “ây”.', '**ao** như “ao”. **ou** gần “âu”.'], g: [['ài', '爱', 'yêu'], ['lèi', '累', 'mệt'], ['māo', '猫', 'mèo'], ['zǒu', '走', 'đi']] },
      { t: 'Vần mũi: an en ang eng ong', l: ['**-n** đọc như “n” cuối tiếng Việt, **-ng** như “ng”.', '**en** gần “ân”, **eng** gần “âng”, **ong** gần “ung”.'], g: [['kàn', '看', 'nhìn'], ['hěn', '很', 'rất'], ['máng', '忙', 'bận'], ['lěng', '冷', 'lạnh'], ['hóng', '红', 'đỏ']] },
      { t: 'Vần có âm đệm i', l: ['ia ie iao iu ian in iang ing iong', '**ie** gần “iê”, **ian** gần “iên”, **iu** gần “iêu”.'], g: [['jiā', '家', 'nhà'], ['jiě', '姐', 'chị'], ['xiǎo', '小', 'nhỏ'], ['liù', '六', 'số 6'], ['tiān', '天', 'trời'], ['xīn', '心', 'tim'], ['xiǎng', '想', 'nghĩ'], ['míng', '名', 'tên'], ['xióng', '熊', 'gấu']] },
      { t: 'Vần có âm đệm u', l: ['ua uo uai ui uan un uang ueng', '**uo** gần “ua” (u + ô), **ui** gần “uây”, **un** gần “uân”.'], g: [['huā', '花', 'hoa'], ['shuō', '说', 'nói'], ['kuài', '快', 'nhanh'], ['shuǐ', '水', 'nước'], ['wán', '玩', 'chơi'], ['chūn', '春', 'xuân'], ['chuáng', '床', 'giường']] },
      { t: 'Vần có âm đệm ü và er', l: ['üe üan ün: tròn môi khi bắt đầu.', '**er** đọc “ơ” rồi cong lưỡi lên.'], g: [['yuè', '月', 'trăng'], ['yuǎn', '远', 'xa'], ['yún', '云', 'mây'], ['ér', '儿', 'con']] },
      { t: 'Các cặp vần dễ nhầm', l: ['**an / ang**, **en / eng**, **in / ing**, **ian / iang**, **uan / uang**: -n đóng ở đầu lưỡi, -ng đóng ở cuống lưỡi.', '**ie / üe**, **ui / iu**, **ai / ei**, **ao / ou**, **u / ü**.'], g: [['fān', '帆', 'buồm'], ['fāng', '方', 'vuông'], ['xīn', '心', 'tim'], ['xīng', '星', 'sao'], ['lù', '路', 'đường'], ['lǜ', '绿', 'xanh lá']] },
    ],
    ex: () => [...Array.from({ length: 7 }, () => groupPick(VM_G, 'Nghe và chọn vần đúng')), ...mcFrom(VM_MC, 3), ...take(WORDS2.slice(16, 32), 2).map(readItem)],
    quick: () => groupPick(VM_G, 'Nghe và chọn') },
  td: { name: 'Thanh điệu', zh: '声调', sum: '4 thanh, thanh nhẹ, cách đánh dấu', speed: true,
    th: [
      { t: 'Bốn thanh điệu', l: ['Cùng một âm, đổi thanh là đổi nghĩa.', '**Thanh 1 (ā)**: cao, ngang, kéo dài đều.', '**Thanh 2 (á)**: đi lên, như đang hỏi lại “hả?”.', '**Thanh 3 (ǎ)**: hạ thấp rồi nhích lên nhẹ.', '**Thanh 4 (à)**: đi xuống nhanh, dứt khoát.'], g: [['mā', '妈', 'mẹ'], ['má', '麻', 'tê'], ['mǎ', '马', 'ngựa'], ['mà', '骂', 'mắng']] },
      { t: 'Câu luyện: 妈妈骑马', l: ['妈妈骑马，马慢，妈妈骂马。', 'māma qí mǎ, mǎ màn, māma mà mǎ.', 'Mẹ cưỡi ngựa, ngựa chậm, mẹ mắng ngựa.'], g: [['māma qí mǎ, mǎ màn, māma mà mǎ', '妈妈骑马，马慢，妈妈骂马', 'nghe cả câu']] },
      { t: 'Thanh nhẹ', l: ['Đọc nhẹ, ngắn, không có dấu.', 'Hay gặp ở chữ lặp lại và trợ từ: 妈妈 māma, 谢谢 xièxie, 吗 ma, 呢 ne.'], g: [['māma', '妈妈', 'mẹ'], ['xièxie', '谢谢', 'cảm ơn'], ['dìdi', '弟弟', 'em trai']] },
      { t: 'Một âm, bốn thanh', l: ['Nghe và đọc theo từng hàng.'], g: [['bā', '八', 'số 8'], ['bá', '拔', 'nhổ'], ['bǎ', '把', 'cầm'], ['bà', '爸', 'bố'], ['fān', '帆', 'buồm'], ['fán', '烦', 'phiền'], ['fǎn', '反', 'ngược'], ['fàn', '饭', 'cơm'], ['wū', '屋', 'nhà'], ['wú', '无', 'không'], ['wǔ', '五', 'số 5'], ['wù', '雾', 'sương mù']] },
      { t: 'Đánh dấu thanh ở đâu?', l: ['Có **a** thì đặt trên a: hǎo.', 'Không có a thì đặt trên **o** hoặc **e**: duō, xiè.', 'Gặp **iu**, **ui** thì đặt trên chữ thứ hai: liú, guì.', 'Dấu đặt trên i thì bỏ chấm của i: nǐ.'] },
    ],
    ex: () => [...Array.from({ length: 4 }, () => groupPick(TD_G, 'Nghe và chọn thanh điệu đúng')), ...take(TD_W, 4).map(w => tonePick(w)), ...mcFrom(TD_MC, 3), ...take(TD_W, 1).map(readItem)],
    quick: () => Math.random() < .5 ? groupPick(TD_G, 'Nghe và chọn') : tonePick(one(TD_W)) },
  gv: { name: 'Quy tắc ghép vần', zh: '拼写规则', sum: 'ü, y, w, viết gọn iu ui un', speed: true,
    th: [
      { t: 'Bảng ghép: âm nào đi với vần nào', l: ['**j q x** chỉ đi với vần bắt đầu bằng i hoặc ü.', '**g k h** và **f** không đi với i.', '**f** không đi với e.', '**zh ch sh r z c s** không đi với ü; đi với “i đặc biệt” (zhi, chi, shi, ri, zi, ci, si).', '**n, l** đi được với cả u và ü: lù 路, lǜ 绿.', '**er** luôn đứng một mình.'] },
      { t: 'ü bỏ hai chấm khi nào?', l: ['Sau **j q x y**, ü viết thành u: jū, qù, xué, yuè.', 'Sau **n, l** vẫn giữ hai chấm: nǚ, lǜ.', 'Vì vậy: ruǎn là u thật, còn xuǎn là ü.'], g: [['jū', '居', 'ở'], ['qù', '去', 'đi'], ['xué', '学', 'học'], ['yuè', '月', 'trăng'], ['nǚ', '女', 'nữ'], ['lǜ', '绿', 'xanh lá']] },
      { t: 'y và w khi vần đứng đầu', l: ['**i** đứng một mình → yi; ia ie iao iou ian iang iong → ya ye yao you yan yang yong; in ing → yin ying.', '**u** đứng một mình → wu; ua uo uai uei uan uen uang ueng → wa wo wai wei wan wen wang weng.', '**ü** → yu; üe üan ün → yue yuan yun.'], g: [['yī', '衣', 'áo'], ['yǒu', '有', 'có'], ['wǔ', '五', 'số 5'], ['wǒ', '我', 'tôi'], ['yú', '鱼', 'cá'], ['yuǎn', '远', 'xa']] },
      { t: 'Viết gọn iou, uei, uen', l: ['Có thanh mẫu phía trước thì viết gọn: **iou → iu**, **uei → ui**, **uen → un**.', 'liú 流, niú 牛, guì 贵, duì 对, lùn 论, hūn 婚.', 'Đứng một mình thì viết đủ: yǒu 有, wèi 胃, wèn 问.'], g: [['liú', '流', 'chảy'], ['jiǔ', '九', 'số 9'], ['guì', '贵', 'đắt'], ['shuǐ', '水', 'nước'], ['lùn', '论', 'luận'], ['hūn', '婚', 'hôn']] },
      { t: 'Luyện đọc âm khó', l: ['Đọc to, chú ý ü và cách viết gọn.'], g: [['jū', '居', ''], ['qù', '去', ''], ['xū', '需', ''], ['yǔ', '雨', ''], ['juǎn', '卷', ''], ['quán', '全', ''], ['xuǎn', '选', ''], ['yuǎn', '远', ''], ['jué', '决', ''], ['quē', '缺', ''], ['xué', '学', ''], ['yuè', '月', ''], ['liú', '流', ''], ['jiǔ', '九', ''], ['niú', '牛', ''], ['guì', '贵', ''], ['huì', '会', ''], ['duì', '对', ''], ['shuǐ', '水', ''], ['zuì', '最', ''], ['tuǐ', '腿', ''], ['lùn', '论', ''], ['hūn', '婚', ''], ['zūn', '尊', '']] },
    ],
    ex: () => [...Array.from({ length: 5 }, gvPick), ...mcFrom(GV_MC, 6), ...take(SYL1.slice(15, 22), 1).map(readItem)],
    quick: () => Math.random() < .5 ? gvPick() : mcRow(one(GV_MC)) },
  ba: { name: 'Biến âm', zh: '变调', sum: 'Thanh 3, 不, 一, thanh nhẹ, âm cuốn lưỡi',
    th: [
      { t: 'Hai thanh 3 đứng liền', l: ['Thanh 3 + thanh 3 → chữ trước đọc thành **thanh 2**.', 'Khi viết vẫn giữ dấu thanh 3, chỉ đổi lúc đọc.', '你好 nǐ hǎo đọc ní hǎo; 可以 ké yǐ; 很好 hén hǎo; 小雨 xiáo yǔ; 哪里 ná lǐ.'], g: [['ní hǎo', '你好', 'xin chào'], ['ké yǐ', '可以', 'có thể'], ['hén hǎo', '很好', 'rất tốt'], ['xiáo yǔ', '小雨', 'mưa nhỏ']] },
      { t: 'Ba thanh 3 liền nhau', l: ['Thường đọc hai chữ đầu thành thanh 2: 我很好 wó hén hǎo.', 'Thanh 3 đứng trước thanh 1, 2, 4 hay thanh nhẹ: chỉ đọc nửa đầu (xuống thấp, không nhích lên): 很多, 老师, 好看.'], g: [['wǒ hěn hǎo', '我很好', 'tôi rất khoẻ'], ['lǎoshī', '老师', 'thầy cô'], ['hǎokàn', '好看', 'đẹp']] },
      { t: 'Biến âm của 不 bù', l: ['不 đứng trước **thanh 4** đọc thành **bú**: 不是 bú shì, 不去 bú qù, 不对 bú duì.', 'Trước thanh 1, 2, 3 vẫn đọc **bù**: 不吃 bù chī, 不来 bù lái, 不好 bù hǎo.'], g: [['bú shì', '不是', 'không phải'], ['bú qù', '不去', 'không đi'], ['bù chī', '不吃', 'không ăn'], ['bù hǎo', '不好', 'không tốt']] },
      { t: 'Biến âm của 一 yī', l: ['Đứng một mình, dùng để đếm, đứng cuối từ: đọc **yī** (一, 第一, 十一).', 'Trước **thanh 4** đọc **yí**: 一个 yí gè, 一样 yíyàng, 一定 yídìng.', 'Trước thanh 1, 2, 3 đọc **yì**: 一天 yì tiān, 一年 yì nián, 一起 yìqǐ.'], g: [['dì yī', '第一', 'thứ nhất'], ['yí gè', '一个', 'một cái'], ['yì tiān', '一天', 'một ngày'], ['yìqǐ', '一起', 'cùng nhau']] },
      { t: 'Thanh nhẹ đổi nghĩa', l: ['Chữ sau đọc thanh nhẹ: 包子 bāozi, 谢谢 xièxie, 便宜 piányi, 弟弟 dìdi.', '东西 dōngxī là “đông và tây”, còn 东西 dōngxi là “đồ vật”.'], g: [['bāozi', '包子', 'bánh bao'], ['piányi', '便宜', 'rẻ'], ['dōngxi', '东西', 'đồ vật']] },
      { t: 'Âm cuốn lưỡi 儿化', l: ['Thêm **r** vào cuối vần và cong lưỡi khi đọc, không đọc thành âm riêng.', '一点儿 yìdiǎnr, 哪儿 nǎr, 这儿 zhèr, 玩儿 wánr.', 'Người miền Bắc Trung Quốc dùng nhiều; miền Nam ít dùng hơn.'], g: [['yìdiǎnr', '一点儿', 'một chút'], ['nǎr', '哪儿', 'ở đâu'], ['zhèr', '这儿', 'ở đây']] },
    ],
    ex: () => [...mcFrom(BA_MC, 9, { autoSay: true }), ...take(BA_R, 3).map(readItem)] },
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
      { t: '5 bước học một chữ', l: ['1. Nghe và đọc to chữ đó.', '2. Hiểu nghĩa, đặt vào một từ quen.', '3. Nhìn bộ thủ, đoán nghĩa và âm.', '4. Xem thứ tự nét (bấm **Xem cách viết**).', '5. Tự viết 3–5 lần (bấm **Tự viết**), máy sẽ báo nét sai.'] },
    ],
    ex: () => [...take(TV_CH, 5).map(writeItem), ...mcFrom(TV_MC, 5)] },
  dm: { name: 'Tập đánh máy chữ Hán', zh: '打字', sum: 'Cài bàn phím, gõ pinyin, chọn chữ', extras: true, wset: TV_CH,
    th: [
      { t: 'Cài bàn phím tiếng Trung', l: ['**iPhone**: Cài đặt → Cài đặt chung → Bàn phím → Bàn phím → Thêm bàn phím mới → Tiếng Trung giản thể → Bính âm – QWERTY.', '**Android (Gboard)**: Cài đặt Gboard → Ngôn ngữ → Thêm bàn phím → Tiếng Trung (giản thể) → Bính âm.', '**Windows**: Settings → Time & Language → Language & region → Add a language → 中文(简体) → Microsoft Pinyin. Bấm Windows + Space để đổi.', '**Mac**: System Settings → Keyboard → Input Sources → Edit → + → Chinese, Simplified → Pinyin – Simplified.'] },
      { t: 'Cách gõ', l: ['Gõ pinyin **không dấu**, rồi chọn chữ: nihao → 你好.', 'Chữ **ü gõ bằng v**: nv 女, lvse 绿色, lvyou 旅游.', 'Gõ **cả từ** để ít phải chọn: shi có 是 十 时 事 市; gõ shijian ra 时间 ngay.', 'Gõ tắt bằng chữ cái đầu: nh → 你好, zj → 再见.', "Dùng dấu nháy để tách âm: xi'an 西安 (khác xian 先).", 'Dấu câu tiếng Trung: 。，？！、“”'] },
      { t: 'Cách khác và lỗi hay gặp', l: ['Viết tay, chụp ảnh, nói: bàn phím điện thoại đều có.', 'Lỗi hay gặp: chưa chuyển sang bàn phím tiếng Trung; gõ cả dấu thanh; quên v thay ü; chọn nhầm chữ đồng âm; dùng dấu . thay cho 。', 'Tra từ: Pleco, MDBG, Zdic.'] },
    ],
    ex: () => [...take(TYPE_W, 6).map(typeItem), ...take(TYPE_S, 1).map(typeItem), ...mcFrom(DM_MC, 3)] },

  ld1: { name: 'Nghe và chọn', zh: '听音选择', sum: '15 câu theo phiếu bài tập Buổi 1–3', speed: true,
    th: [{ t: 'Cách luyện', l: ['Đeo tai nghe, nghe mỗi câu 2 lần rồi mới chọn.', 'Chú ý 3 điều: âm **bật hơi** hay không, vần **-n** hay **-ng**, và **thanh điệu**.', 'Sai câu nào thì bấm loa nghe lại và đọc theo 3 lần.'] }],
    ex: () => sh(LD1).map(ld1Item), quick: () => ld1Item(one(LD1)) },
  ld2: { name: 'Điền thanh mẫu', zh: '填声母', sum: 'Nhìn hình, nghe, điền phụ âm đầu',
    th: [{ t: 'Cách luyện', l: ['Nhìn hình đoán từ, bấm loa nghe cô đọc.', 'Chọn **thanh mẫu** (phụ âm đầu) còn thiếu.', 'Ví dụ: ＿ā (mẹ) → mā.'] }],
    ex: () => sh(LD2).map(r => fillItem(r, 'tm')) },
  ld3: { name: 'Điền vận mẫu', zh: '填韵母', sum: 'Nhìn hình, nghe, điền vần có dấu',
    th: [{ t: 'Cách luyện', l: ['Nghe cô đọc, chọn **vần kèm dấu thanh** đúng.', 'Nhớ: sau j, q, x thì ü viết thành u (橘 jú, 雪 xuě).', 'iou viết gọn thành iu (牛 niú), uei viết gọn thành ui (水 shuǐ).'] }],
    ex: () => sh(LD3).map(r => fillItem(r, 'vm')) },
  ld4: { name: 'Đọc âm tiết', zh: '读音节', sum: 'Đọc to từng âm, máy nghe và chấm',
    th: [{ t: 'Đọc to cho máy nghe', l: ['Bấm **nút micro**, đọc to rõ chữ trên màn hình.', 'Máy sẽ nghe và báo đúng hay chưa. Lần đầu máy sẽ xin quyền dùng micro, chị/anh bấm **Cho phép**.', 'Nếu máy chưa nghe được (một số trình duyệt chưa hỗ trợ), bấm loa nghe mẫu, đọc theo rồi tự chấm.', 'Mẹo: đọc ở nơi yên tĩnh, đọc rõ thanh điệu.'] }],
    ex: () => [...take(SYL1, 8).map(readItem), ...take(SYL1, 4).map(w => tonePick(w))] },
  ld5: { name: 'Đọc từ', zh: '读词语', sum: 'Từ hai âm tiết hay dùng',
    th: [{ t: 'Đọc từ hai âm tiết', l: ['Đọc liền hai chữ như một từ, đừng ngắt quãng.', 'Chú ý thanh nhẹ ở chữ sau: 妈妈, 朋友, 衣服.', 'Bấm micro đọc to, hoặc bấm loa nghe mẫu trước.'] }],
    ex: () => [...take(WORDS2, 7).map(readItem), ...take(TD_W, 5).map(w => tonePick(w))] },
  ld6: { name: 'Đọc câu', zh: '读句子', sum: 'Mẫu câu trong các bài khoá',
    th: [{ t: 'Đọc câu', l: ['Nhìn phiên âm, đọc cả câu với tốc độ vừa phải.', 'Đọc xong bấm loa nghe mẫu và so sánh.', 'Câu lấy từ các bài khoá chị/anh đang học.'] }],
    ex: ctx => { const S = [...(ctx && ctx.sents || []), ...EXTRA_S]; return [...take(S, 7).map(readItem), ...take(S.filter(s => s[1].split(' ').length <= 8), 4).map(s => tonePick(s, 'Nghe và chọn phiên âm đúng của câu'))]; } },
  ld7: { name: 'Thơ Đường', zh: '唐诗', sum: '5 bài thơ: đọc theo, ngâm to', poems: true,
    th: POEMS.map(p => ({ poem: p })),
    ex: () => [...take(POEM_LINES, 6).map(readItem), ...take(POEM_LINES, 4).map(s => tonePick(s, 'Nghe và chọn phiên âm đúng của câu thơ'))] },
};

const COURSES = [
  { id: 'L1', name: 'Level 1', sub: 'Tương đương lớp 1.1 – 1.4', parts: [
    { id: 'nm', name: 'Nhập môn', desc: 'Pinyin và chữ Hán từ con số 0', units: ['tm', 'vm', 'td', 'gv', 'ba', 'ct', 'tv', 'dm'] },
    { id: 'ld', name: 'Luyện đọc phiên âm', desc: 'Nghe, chọn, điền và đọc to', units: ['ld1', 'ld2', 'ld3', 'ld4', 'ld5', 'ld6', 'ld7'] },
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

return { COURSES, UNITS, UNIT_NAMES, POEMS, HOMO, TYPE_W, plain, writeSet, typeDrill, writeDrill, toneVars, _banks: { TM_G, VM_G, TD_G, LD1, LD2, LD3, GV_PK, BA_MC, RAD } };
})();
if (typeof module !== 'undefined') module.exports = SOL;
